import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CompetitionsService {
    constructor(private readonly prisma: PrismaService) { }

    async findAll() {
        return this.prisma.competition.findMany({
            include: {
                _count: { select: { matches: true } },
            },
            orderBy: { startDate: 'desc' },
        });
    }

    async findOne(id: string) {
        return this.prisma.competition.findUniqueOrThrow({
            where: { id },
            include: {
                matches: {
                    include: { goalsConceded: true },
                    orderBy: { date: 'desc' },
                },
                classificationImages: { orderBy: { createdAt: 'desc' } },
            },
        });
    }

    async create(data: any) {
        return this.prisma.competition.create({
            data: {
                ...data,
                startDate: new Date(data.startDate),
                endDate: data.endDate ? new Date(data.endDate) : undefined,
            },
        });
    }

    async update(id: string, data: any) {
        return this.prisma.competition.update({
            where: { id },
            data: {
                ...data,
                ...(data.startDate ? { startDate: new Date(data.startDate) } : {}),
                ...(data.endDate ? { endDate: new Date(data.endDate) } : {}),
            },
        });
    }

    async remove(id: string) {
        return this.prisma.competition.delete({ where: { id } });
    }

    async getMatches(competitionId: string) {
        return this.prisma.match.findMany({
            where: { competitionId },
            include: { goalsConceded: true },
            orderBy: { date: 'desc' },
        });
    }

    async createMatch(competitionId: string, data: any) {
        return this.prisma.match.create({
            data: {
                ...data,
                competitionId,
                date: new Date(data.date),
            },
        });
    }

    async updateMatch(matchId: string, data: any) {
        return this.prisma.match.update({
            where: { id: matchId },
            data: {
                ...data,
                ...(data.date ? { date: new Date(data.date) } : {}),
            },
        });
    }

    async addGoalConceded(matchId: string, data: any) {
        return this.prisma.goalConceded.create({
            data: { ...data, matchId },
        });
    }

    async getMatchStats(matchId: string) {
        const match = await this.prisma.match.findUniqueOrThrow({
            where: { id: matchId },
            include: { goalsConceded: true },
        });

        const byType = match.goalsConceded.reduce((acc, g) => {
            acc[g.goalType] = (acc[g.goalType] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const byPosition = match.goalsConceded.reduce((acc, g) => {
            if (g.scorerPosition) {
                acc[g.scorerPosition] = (acc[g.scorerPosition] || 0) + 1;
            }
            return acc;
        }, {} as Record<string, number>);

        return { match, byType, byPosition };
    }
}

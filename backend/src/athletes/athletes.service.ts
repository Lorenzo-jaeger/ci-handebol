import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAthleteDto, UpdateAthleteDto } from './athletes.dto';

@Injectable()
export class AthletesService {
    constructor(private readonly prisma: PrismaService) { }

    async findAll(position?: string, status?: string) {
        return this.prisma.athlete.findMany({
            where: {
                ...(position ? { position: position as any } : {}),
                ...(status ? { status: status as any } : {}),
            },
            include: {
                evaluations: {
                    orderBy: { date: 'desc' },
                    take: 1,
                },
                injuryHistory: {
                    where: { returnStatus: false },
                    orderBy: { startDate: 'desc' },
                    take: 1,
                },
            },
            orderBy: { jerseyNumber: 'asc' },
        });
    }

    async findOne(id: string) {
        const athlete = await this.prisma.athlete.findUnique({
            where: { id },
            include: {
                evaluations: { orderBy: { date: 'desc' } },
                injuryHistory: { orderBy: { startDate: 'desc' } },
            },
        });
        if (!athlete) throw new NotFoundException(`Atleta ${id} não encontrado`);
        return athlete;
    }

    async create(dto: CreateAthleteDto) {
        return this.prisma.athlete.create({
            data: {
                ...dto,
                birthDate: new Date(dto.birthDate),
                dominantHand: dto.dominantHand || 'RIGHT',
                nationality: dto.nationality || 'Brasileiro',
            } as any,
        });
    }

    async update(id: string, dto: UpdateAthleteDto) {
        await this.findOne(id);
        return this.prisma.athlete.update({
            where: { id },
            data: {
                ...dto,
                ...(dto.birthDate ? { birthDate: new Date(dto.birthDate) } : {}),
            } as any,
        });
    }

    async remove(id: string) {
        await this.findOne(id);
        return this.prisma.athlete.delete({ where: { id } });
    }

    async addEvaluation(athleteId: string, data: any) {
        await this.findOne(athleteId);
        return this.prisma.physicalEvaluation.create({
            data: { ...data, athleteId, date: new Date(data.date) },
        });
    }

    async getEvaluations(athleteId: string) {
        await this.findOne(athleteId);
        return this.prisma.physicalEvaluation.findMany({
            where: { athleteId },
            orderBy: { date: 'desc' },
        });
    }

    async getTeamAverages() {
        const athletes = await this.prisma.athlete.findMany({
            where: { status: 'ATIVO' },
            include: { evaluations: { orderBy: { date: 'desc' }, take: 1 } },
        });

        const withEvals = athletes
            .filter((a) => a.evaluations.length > 0)
            .map((a) => a.evaluations[0]);

        if (withEvals.length === 0) return null;

        const avg = (field: string) =>
            withEvals
                .filter((e) => e[field] !== null)
                .reduce((acc, e) => acc + (e[field] || 0), 0) /
            (withEvals.filter((e) => e[field] !== null).length || 1);

        return {
            weight: avg('weight'),
            height: avg('height'),
            bodyFat: avg('bodyFat'),
            verticalJump: avg('verticalJump'),
            sprintTime: avg('sprintTime'),
            vo2Max: avg('vo2Max'),
            gripStrength: avg('gripStrength'),
            agility: avg('agility'),
        };
    }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
    constructor(private readonly prisma: PrismaService) { }

    async getScoutDashboard() {
        const matches = await this.prisma.match.findMany({
            include: { goalsConceded: true },
            orderBy: { date: 'desc' },
        });

        const totalGoalsConceded = matches.reduce((acc, m) => acc + m.goalsAgainst, 0);
        const totalMatches = matches.length;

        // Gols sofridos por tipo
        const allGoals = matches.flatMap((m) => m.goalsConceded);
        const byType: Record<string, number> = {};
        const byPosition: Record<string, number> = {};
        const byMinute: Record<string, number> = {};

        allGoals.forEach((g) => {
            byType[g.goalType] = (byType[g.goalType] || 0) + 1;
            if (g.scorerPosition) {
                byPosition[g.scorerPosition] = (byPosition[g.scorerPosition] || 0) + 1;
            }
            const period = g.minute <= 30 ? '1T (0-30min)' : g.minute <= 60 ? '2T (31-60min)' : 'Extra (60+)';
            byMinute[period] = (byMinute[period] || 0) + 1;
        });

        // Eficiência de 7 metros
        const sevenMeters = allGoals.filter((g) => g.goalType === 'SETE_METROS');
        const sevenMetersPercent = totalGoalsConceded > 0
            ? Math.round((sevenMeters.length / totalGoalsConceded) * 100)
            : 0;

        // Maior vulnerabilidade
        const sortedPositions = Object.entries(byPosition)
            .sort(([, a], [, b]) => b - a);
        const biggestVulnerability = sortedPositions[0]?.[0] || 'N/A';

        // Desempenho por partida (últimas 10)
        const matchTrend = matches.slice(0, 10).map((m) => ({
            opponent: m.opponent,
            date: m.date,
            goalsFor: m.goalsFor,
            goalsAgainst: m.goalsAgainst,
            result: m.goalsFor > m.goalsAgainst ? 'V' : m.goalsFor === m.goalsAgainst ? 'E' : 'D',
        }));

        // Contra-ataque %
        const counterGoals = allGoals.filter((g) => g.goalType === 'CONTRA_ATAQUE');
        const counterPercent = totalGoalsConceded > 0
            ? Math.round((counterGoals.length / totalGoalsConceded) * 100)
            : 0;

        return {
            summary: {
                totalMatches,
                totalGoalsConceded,
                avgGoalsConceded: totalMatches > 0 ? (totalGoalsConceded / totalMatches).toFixed(1) : '0',
                sevenMetersPercent,
                counterPercent,
                biggestVulnerability,
            },
            byType: Object.entries(byType).map(([type, count]) => ({ type, count })),
            byPosition: Object.entries(byPosition).map(([position, count]) => ({ position, count })),
            byMinute: Object.entries(byMinute).map(([period, count]) => ({ period, count })),
            matchTrend,
        };
    }

    async getTeamSummary() {
        const [totalAthletes, activeAthletes, injuredAthletes, nextMatch] = await Promise.all([
            this.prisma.athlete.count(),
            this.prisma.athlete.count({ where: { status: 'ATIVO' } }),
            this.prisma.athlete.count({ where: { status: { in: ['LESIONADO', 'RECUPERACAO'] } } }),
            this.prisma.match.findFirst({
                where: { date: { gte: new Date() } },
                orderBy: { date: 'asc' },
                include: { competition: true },
            }),
        ]);

        const recentMatches = await this.prisma.match.findMany({
            where: { date: { lte: new Date() } },
            orderBy: { date: 'desc' },
            take: 5,
        });

        const wins = recentMatches.filter((m) => m.goalsFor > m.goalsAgainst).length;
        const draws = recentMatches.filter((m) => m.goalsFor === m.goalsAgainst).length;
        const losses = recentMatches.filter((m) => m.goalsFor < m.goalsAgainst).length;

        return {
            athletes: { total: totalAthletes, active: activeAthletes, injured: injuredAthletes },
            recentForm: { wins, draws, losses, matches: recentMatches },
            nextMatch,
        };
    }
}

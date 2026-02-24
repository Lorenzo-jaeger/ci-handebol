import { PrismaClient, AthletePosition, AthleteStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding HandAction database...');

    // Clear existing data
    await prisma.goalConceded.deleteMany();
    await prisma.physicalEvaluation.deleteMany();
    await prisma.injuryRecord.deleteMany();
    await prisma.match.deleteMany();
    await prisma.competition.deleteMany();
    await prisma.athlete.deleteMany();

    // Create athletes
    const athletes = await Promise.all([
        prisma.athlete.create({
            data: {
                name: 'Carlos Eduardo Santos',
                jerseyNumber: 1,
                position: AthletePosition.GOLEIRO,
                status: AthleteStatus.ATIVO,
                birthDate: new Date('1998-03-15'),
                weight: 90,
                height: 195,
                dominantHand: 'RIGHT',
                nationality: 'Brasileiro',
            },
        }),
        prisma.athlete.create({
            data: {
                name: 'Rafael Moreira Lima',
                jerseyNumber: 7,
                position: AthletePosition.PONTA_ESQUERDA,
                status: AthleteStatus.ATIVO,
                birthDate: new Date('2001-07-22'),
                weight: 82,
                height: 188,
                dominantHand: 'LEFT',
                nationality: 'Brasileiro',
            },
        }),
        prisma.athlete.create({
            data: {
                name: 'Lucas Ferreira Costa',
                jerseyNumber: 10,
                position: AthletePosition.ARMADOR_CENTRAL,
                status: AthleteStatus.ATIVO,
                birthDate: new Date('1999-11-08'),
                weight: 95,
                height: 200,
                dominantHand: 'RIGHT',
                nationality: 'Brasileiro',
            },
        }),
        prisma.athlete.create({
            data: {
                name: 'Matheus Oliveira',
                jerseyNumber: 4,
                position: AthletePosition.ARMADOR_DIREITO,
                status: AthleteStatus.LESIONADO,
                birthDate: new Date('2000-05-30'),
                weight: 88,
                height: 193,
                dominantHand: 'RIGHT',
                nationality: 'Brasileiro',
                notes: 'Lesão no joelho direito',
            },
        }),
        prisma.athlete.create({
            data: {
                name: 'Diego Henrique Alves',
                jerseyNumber: 14,
                position: AthletePosition.PIVO,
                status: AthleteStatus.ATIVO,
                birthDate: new Date('1997-09-12'),
                weight: 105,
                height: 202,
                dominantHand: 'RIGHT',
                nationality: 'Brasileiro',
            },
        }),
        prisma.athlete.create({
            data: {
                name: 'Pedro Nascimento',
                jerseyNumber: 21,
                position: AthletePosition.PONTA_DIREITA,
                status: AthleteStatus.RECUPERACAO,
                birthDate: new Date('2002-01-18'),
                weight: 78,
                height: 184,
                dominantHand: 'RIGHT',
                nationality: 'Brasileiro',
            },
        }),
    ]);

    console.log(`✅ ${athletes.length} atletas criados`);

    // Add evaluations
    await prisma.physicalEvaluation.create({
        data: {
            athleteId: athletes[2].id, // Lucas (Armador Central)
            date: new Date('2025-01-15'),
            weight: 95.2,
            height: 200,
            bodyFat: 11.5,
            verticalJump: 72,
            sprintTime: 3.98,
            vo2Max: 62.4,
            gripStrength: 62,
            agility: 9.4,
            evaluator: 'Dr. Paulo Mendes',
            notes: 'Excelente condição física. Manter protocolo.',
        },
    });

    await prisma.physicalEvaluation.create({
        data: {
            athleteId: athletes[2].id,
            date: new Date('2024-09-10'),
            weight: 97.0,
            height: 200,
            bodyFat: 13.2,
            verticalJump: 69,
            sprintTime: 4.15,
            vo2Max: 59.8,
            gripStrength: 60,
            agility: 9.7,
            evaluator: 'Dr. Paulo Mendes',
        },
    });

    await prisma.physicalEvaluation.create({
        data: {
            athleteId: athletes[0].id, // Carlos (Goleiro)
            date: new Date('2025-01-15'),
            weight: 90.5,
            height: 195,
            bodyFat: 14.0,
            verticalJump: 65,
            sprintTime: 4.35,
            vo2Max: 54.2,
            gripStrength: 71,
            agility: 10.1,
            evaluator: 'Dr. Paulo Mendes',
        },
    });

    // Lesão
    await prisma.injuryRecord.create({
        data: {
            athleteId: athletes[3].id, // Matheus
            injuryType: 'Entorse Ligamentar',
            bodyPart: 'Joelho Direito',
            startDate: new Date('2025-02-01'),
            severity: 3,
            treatment: 'Fisioterapia diária + crioterapia',
            returnStatus: false,
        },
    });

    console.log('✅ Avaliações e lesões criadas');

    // Competition
    const comp = await prisma.competition.create({
        data: {
            name: 'Liga Nacional de Handebol',
            season: '2025',
            type: 'CAMPEONATO',
            startDate: new Date('2025-01-05'),
            isActive: true,
        },
    });

    // Matches
    const matchData = [
        { opponent: 'Esporte Clube Porto', round: 1, goalsFor: 32, goalsAgainst: 28, daysAgo: 30, isHome: true },
        { opponent: 'Handball Society', round: 2, goalsFor: 25, goalsAgainst: 29, daysAgo: 23, isHome: false },
        { opponent: 'Atlético Handebol', round: 3, goalsFor: 35, goalsAgainst: 30, daysAgo: 16, isHome: true },
        { opponent: 'Clube Desportivo Alfa', round: 4, goalsFor: 28, goalsAgainst: 31, daysAgo: 9, isHome: false },
        { opponent: 'Handebol FC', round: 5, goalsFor: 33, goalsAgainst: 25, daysAgo: 2, isHome: true },
    ];

    const createdMatches = await Promise.all(
        matchData.map((m) => {
            const date = new Date();
            date.setDate(date.getDate() - m.daysAgo);
            return prisma.match.create({
                data: {
                    competitionId: comp.id,
                    round: m.round,
                    opponent: m.opponent,
                    isHome: m.isHome,
                    date,
                    goalsFor: m.goalsFor,
                    goalsAgainst: m.goalsAgainst,
                },
            });
        }),
    );

    // Goals conceded (scout data)
    const goalTypes = ['CAMPO', 'SETE_METROS', 'CONTRA_ATAQUE', 'PASSE_ERRADO'];
    const positions = [
        'PONTA_DIREITA', 'PONTA_ESQUERDA', 'ARMADOR_CENTRAL',
        'ARMADOR_DIREITO', 'PIVO', 'ARMADOR_ESQUERDO',
    ];

    for (const match of createdMatches) {
        for (let i = 0; i < match.goalsAgainst; i++) {
            await prisma.goalConceded.create({
                data: {
                    matchId: match.id,
                    minute: Math.floor(Math.random() * 60) + 1,
                    goalType: goalTypes[Math.floor(Math.random() * goalTypes.length)] as any,
                    scorerPosition: positions[Math.floor(Math.random() * positions.length)] as any,
                },
            });
        }
    }

    console.log(`✅ ${createdMatches.length} partidas e gols sofridos criados`);
    console.log('🏐 HandAction seed concluído com sucesso!');
}

main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());

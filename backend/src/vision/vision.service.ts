import { Injectable } from '@nestjs/common';
import { createWorker } from 'tesseract.js';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VisionService {
    constructor(private readonly prisma: PrismaService) { }

    async processClassificationTable(
        competitionId: string,
        imageUrl: string,
        filePath: string,
    ) {
        const record = await this.prisma.classificationImage.create({
            data: { competitionId, imageUrl, status: 'PROCESSING' },
        });

        // Process OCR asynchronously
        this.runOcr(record.id, filePath).catch(console.error);

        return { id: record.id, status: 'PROCESSING', imageUrl };
    }

    private async runOcr(recordId: string, filePath: string) {
        try {
            const worker = await createWorker('por+eng');
            const { data: { text } } = await worker.recognize(filePath);
            await worker.terminate();

            const extractedData = this.parseClassificationTable(text);

            await this.prisma.classificationImage.update({
                where: { id: recordId },
                data: {
                    extractedData,
                    status: 'DONE',
                    processedAt: new Date(),
                },
            });
        } catch (error) {
            await this.prisma.classificationImage.update({
                where: { id: recordId },
                data: { status: 'ERROR' },
            });
        }
    }

    private parseClassificationTable(text: string) {
        const lines = text.split('\n').filter((l) => l.trim().length > 0);
        const teams: Array<{
            position: number;
            team: string;
            points: number;
            goalsFor: number;
            goalsAgainst: number;
            goalDifference: number;
        }> = [];

        let position = 1;
        for (const line of lines) {
            // Pattern: Number | Team Name | P | GP | GC | ...
            const match = line.match(/(\d+)[.\s]+([A-Za-zÀ-ÿ\s]+?)\s+(\d+)\s+(\d+)\s+(\d+)/);
            if (match) {
                const pts = parseInt(match[3]);
                const gf = parseInt(match[4]);
                const gc = parseInt(match[5]);
                teams.push({
                    position,
                    team: match[2].trim(),
                    points: pts,
                    goalsFor: gf,
                    goalsAgainst: gc,
                    goalDifference: gf - gc,
                });
                position++;
            }
        }

        return {
            rawText: text,
            teams,
            extractedAt: new Date().toISOString(),
            totalTeams: teams.length,
        };
    }

    async getImageStatus(id: string) {
        return this.prisma.classificationImage.findUnique({ where: { id } });
    }
}

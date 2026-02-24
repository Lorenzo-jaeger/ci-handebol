import {
    Controller, Get, Post, Put, Delete, Body, Param, ParseUUIDPipe,
    UseInterceptors, UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { CompetitionsService } from './competitions.service';
import { VisionService } from '../vision/vision.service';

@Controller('competitions')
export class CompetitionsController {
    constructor(
        private readonly competitionsService: CompetitionsService,
        private readonly visionService: VisionService,
    ) { }

    @Get()
    findAll() {
        return this.competitionsService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.competitionsService.findOne(id);
    }

    @Post()
    create(@Body() dto: any) {
        return this.competitionsService.create(dto);
    }

    @Put(':id')
    update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: any) {
        return this.competitionsService.update(id, dto);
    }

    @Delete(':id')
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.competitionsService.remove(id);
    }

    @Get(':id/matches')
    getMatches(@Param('id', ParseUUIDPipe) id: string) {
        return this.competitionsService.getMatches(id);
    }

    @Post(':id/matches')
    createMatch(@Param('id', ParseUUIDPipe) id: string, @Body() dto: any) {
        return this.competitionsService.createMatch(id, dto);
    }

    @Put('matches/:matchId')
    updateMatch(@Param('matchId', ParseUUIDPipe) matchId: string, @Body() dto: any) {
        return this.competitionsService.updateMatch(matchId, dto);
    }

    @Get('matches/:matchId/stats')
    getMatchStats(@Param('matchId', ParseUUIDPipe) matchId: string) {
        return this.competitionsService.getMatchStats(matchId);
    }

    @Post('matches/:matchId/goals')
    addGoalConceded(@Param('matchId', ParseUUIDPipe) matchId: string, @Body() dto: any) {
        return this.competitionsService.addGoalConceded(matchId, dto);
    }

    @Post(':id/classification-image')
    @UseInterceptors(
        FileInterceptor('image', {
            storage: diskStorage({
                destination: './uploads/classifications',
                filename: (req, file, cb) => {
                    const uniqueSuffix = Date.now() + extname(file.originalname);
                    cb(null, `classification-${uniqueSuffix}`);
                },
            }),
        }),
    )
    async uploadClassificationImage(
        @Param('id', ParseUUIDPipe) id: string,
        @UploadedFile() file: Express.Multer.File,
    ) {
        const imageUrl = `/uploads/classifications/${file.filename}`;
        return this.visionService.processClassificationTable(id, imageUrl, file.path);
    }
}

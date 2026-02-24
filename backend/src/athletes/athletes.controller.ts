import {
    Controller, Get, Post, Put, Delete, Body, Param, Query,
    UseInterceptors, UploadedFile, ParseUUIDPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AthletesService } from './athletes.service';
import { CreateAthleteDto } from './athletes.dto';

@Controller('athletes')
export class AthletesController {
    constructor(private readonly service: AthletesService) { }

    @Get()
    findAll(
        @Query('position') position?: string,
        @Query('status') status?: string,
    ) {
        return this.service.findAll(position, status);
    }

    @Get('team-averages')
    getTeamAverages() {
        return this.service.getTeamAverages();
    }

    @Get(':id')
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.service.findOne(id);
    }

    @Post()
    create(@Body() dto: CreateAthleteDto) {
        return this.service.create(dto);
    }

    @Put(':id')
    update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: any) {
        return this.service.update(id, dto);
    }

    @Delete(':id')
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.service.remove(id);
    }

    @Get(':id/evaluations')
    getEvaluations(@Param('id', ParseUUIDPipe) id: string) {
        return this.service.getEvaluations(id);
    }

    @Post(':id/evaluations')
    addEvaluation(@Param('id', ParseUUIDPipe) id: string, @Body() dto: any) {
        return this.service.addEvaluation(id, dto);
    }

    @Post(':id/photo')
    @UseInterceptors(
        FileInterceptor('photo', {
            storage: diskStorage({
                destination: './uploads/athletes',
                filename: (req, file, cb) => {
                    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
                    cb(null, `${req.params.id}-${uniqueSuffix}${extname(file.originalname)}`);
                },
            }),
        }),
    )
    uploadPhoto(
        @Param('id', ParseUUIDPipe) id: string,
        @UploadedFile() file: Express.Multer.File,
    ) {
        const photoUrl = `/uploads/athletes/${file.filename}`;
        return this.service.update(id, { photoUrl });
    }
}

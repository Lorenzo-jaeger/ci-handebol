import { Module } from '@nestjs/common';
import { CompetitionsService } from './competitions.service';
import { CompetitionsController } from './competitions.controller';
import { VisionModule } from '../vision/vision.module';

@Module({
    imports: [VisionModule],
    providers: [CompetitionsService],
    controllers: [CompetitionsController],
})
export class CompetitionsModule { }

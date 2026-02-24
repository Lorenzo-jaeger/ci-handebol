import { Module } from '@nestjs/common';
import { AthletesService } from './athletes.service';
import { AthletesResolver } from './athletes.resolver';
import { AthletesController } from './athletes.controller';

@Module({
    providers: [AthletesService, AthletesResolver],
    controllers: [AthletesController],
    exports: [AthletesService],
})
export class AthletesModule { }

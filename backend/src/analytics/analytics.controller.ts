import { Controller, Get } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
export class AnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) { }

    @Get('scout')
    getScoutDashboard() {
        return this.analyticsService.getScoutDashboard();
    }

    @Get('team-summary')
    getTeamSummary() {
        return this.analyticsService.getTeamSummary();
    }
}

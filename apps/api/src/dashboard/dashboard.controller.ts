import { schemas } from '@clinic/shared';
import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { DashboardService } from './dashboard.service';
import { ActivityQueryDto } from './dto/activity-query.dto';
import { AgendaQueryDto } from './dto/agenda-query.dto';
import { BirthdaysQueryDto } from './dto/birthdays-query.dto';
import { FollowUpsQueryDto } from './dto/follow-ups-query.dto';

@ApiTags('dashboard')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('metrics')
  getMetrics(): Promise<schemas.DashboardMetrics> {
    return this.dashboardService.getMetrics();
  }

  @Get('agenda')
  getAgenda(@Query() query: AgendaQueryDto): Promise<schemas.DashboardAgenda> {
    return this.dashboardService.getAgenda(query);
  }

  @Get('activity')
  getActivity(@Query() query: ActivityQueryDto): Promise<schemas.DashboardActivity> {
    return this.dashboardService.getActivity(query);
  }

  @Get('action-items')
  getActionItems(): Promise<schemas.DashboardActionItems> {
    return this.dashboardService.getActionItems();
  }

  @Get('follow-ups')
  getFollowUps(@Query() query: FollowUpsQueryDto): Promise<schemas.DashboardFollowUps> {
    return this.dashboardService.getFollowUps(query);
  }

  @Get('birthdays')
  getBirthdays(@Query() query: BirthdaysQueryDto): Promise<schemas.DashboardBirthdays> {
    return this.dashboardService.getBirthdays(query);
  }
}

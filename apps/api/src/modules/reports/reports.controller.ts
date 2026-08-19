import { Controller, Get, Query } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/auth.decorator';
import { UserRole } from '@prisma/client';

@Controller('reports')
@Roles(UserRole.OWNER, UserRole.MANAGER)
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('sales')
  getSales(
    @CurrentUser() user: JwtPayload,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    const fromDate = from ? new Date(from) : new Date(new Date().setHours(0, 0, 0, 0));
    const toDate = to ? new Date(to) : new Date();
    return this.reportsService.getSalesReport(user.tenantId, fromDate, toDate);
  }
}

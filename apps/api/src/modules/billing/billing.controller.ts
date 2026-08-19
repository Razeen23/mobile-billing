import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { BillingService } from './billing.service';
import { CreateInvoiceDto } from './dto/billing.dto';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';

@Controller('billing')
export class BillingController {
  constructor(private billingService: BillingService) {}

  @Post('invoices')
  create(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateInvoiceDto,
  ) {
    return this.billingService.createInvoice(user.tenantId, user.sub, dto);
  }

  @Get('invoices')
  findAll(
    @CurrentUser() user: JwtPayload,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.billingService.findAll(
      user.tenantId,
      page ? Number(page) : 1,
      limit ? Number(limit) : 20,
    );
  }

  @Get('invoices/:id')
  findOne(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.billingService.findOne(user.tenantId, id);
  }
}

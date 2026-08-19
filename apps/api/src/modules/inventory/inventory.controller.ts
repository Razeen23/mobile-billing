import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { CreateProductDto, UpdateProductDto } from './dto/inventory.dto';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/auth.decorator';
import { UserRole } from '@prisma/client';

@Controller('inventory')
export class InventoryController {
  constructor(private inventoryService: InventoryService) {}

  @Get('products')
  findProducts(
    @CurrentUser() user: JwtPayload,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.inventoryService.findProducts(
      user.tenantId,
      search,
      page ? Number(page) : 1,
      limit ? Number(limit) : 50,
    );
  }

  @Get('products/barcode/:barcode')
  findByBarcode(
    @CurrentUser() user: JwtPayload,
    @Param('barcode') barcode: string,
  ) {
    return this.inventoryService.findByBarcode(user.tenantId, barcode);
  }

  @Post('products')
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  createProduct(@CurrentUser() user: JwtPayload, @Body() dto: CreateProductDto) {
    return this.inventoryService.createProduct(user.tenantId, dto);
  }

  @Patch('products/:id')
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  updateProduct(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.inventoryService.updateProduct(user.tenantId, id, dto);
  }

  @Get('categories')
  getCategories(@CurrentUser() user: JwtPayload) {
    return this.inventoryService.getCategories(user.tenantId);
  }

  @Get('brands')
  getBrands(@CurrentUser() user: JwtPayload) {
    return this.inventoryService.getBrands(user.tenantId);
  }

  @Get('units')
  getUnits(@CurrentUser() user: JwtPayload) {
    return this.inventoryService.getUnits(user.tenantId);
  }
}

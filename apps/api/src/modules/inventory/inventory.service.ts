import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.module';
import { CreateProductDto, UpdateProductDto } from './dto/inventory.dto';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async findProducts(tenantId: string, search?: string, page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    const where = {
      tenantId,
      isActive: true,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { sku: { contains: search, mode: 'insensitive' as const } },
          { barcode: { equals: search } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: { category: true, brand: true, unit: true },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      success: true,
      data: { data, total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findByBarcode(tenantId: string, barcode: string) {
    const product = await this.prisma.product.findFirst({
      where: { tenantId, barcode, isActive: true },
      include: { category: true, brand: true, unit: true },
    });
    if (!product) throw new NotFoundException('Product not found');
    return { success: true, data: product };
  }

  async createProduct(tenantId: string, dto: CreateProductDto) {
    const product = await this.prisma.product.create({
      data: { ...dto, tenantId },
      include: { category: true, brand: true, unit: true },
    });
    return { success: true, data: product };
  }

  async updateProduct(tenantId: string, id: string, dto: UpdateProductDto) {
    const existing = await this.prisma.product.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Product not found');

    const product = await this.prisma.product.update({
      where: { id },
      data: dto,
      include: { category: true, brand: true, unit: true },
    });
    return { success: true, data: product };
  }

  async getCategories(tenantId: string) {
    const data = await this.prisma.category.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
    });
    return { success: true, data };
  }

  async getBrands(tenantId: string) {
    const data = await this.prisma.brand.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
    });
    return { success: true, data };
  }

  async getUnits(tenantId: string) {
    const data = await this.prisma.unit.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
    });
    return { success: true, data };
  }
}

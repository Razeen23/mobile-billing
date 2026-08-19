import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.module';
import { CreateSupplierDto, UpdateSupplierDto } from './dto/suppliers.dto';

@Injectable()
export class SuppliersService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string, page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.supplier.findMany({ where: { tenantId }, skip, take: limit, orderBy: { name: 'asc' } }),
      this.prisma.supplier.count({ where: { tenantId } }),
    ]);
    return {
      success: true,
      data: { data, total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async create(tenantId: string, dto: CreateSupplierDto) {
    const supplier = await this.prisma.supplier.create({ data: { ...dto, tenantId } });
    return { success: true, data: supplier };
  }

  async update(tenantId: string, id: string, dto: UpdateSupplierDto) {
    const existing = await this.prisma.supplier.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Supplier not found');
    const supplier = await this.prisma.supplier.update({ where: { id }, data: dto });
    return { success: true, data: supplier };
  }
}

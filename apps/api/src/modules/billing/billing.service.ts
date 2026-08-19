import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.module';
import { CreateInvoiceDto } from './dto/billing.dto';
import { InvoiceStatus, SyncStatus } from '@prisma/client';
import { generateInvoiceNumber } from '@retail-pos/utils';

@Injectable()
export class BillingService {
  constructor(private prisma: PrismaService) {}

  async createInvoice(tenantId: string, userId: string, dto: CreateInvoiceDto) {
    return this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.update({
        where: { id: tenantId },
        data: { invoiceCounter: { increment: 1 } },
      });

      const invoiceNumber = generateInvoiceNumber(
        tenant.invoicePrefix,
        tenant.invoiceCounter,
      );

      for (const item of dto.items) {
        const product = await tx.product.findFirst({
          where: { id: item.productId, tenantId },
        });
        if (!product) {
          throw new NotFoundException(`Product ${item.productId} not found`);
        }
        if (Number(product.stock) < item.quantity) {
          throw new BadRequestException(`Insufficient stock for ${product.name}`);
        }

        await tx.product.update({
          where: { id: product.id },
          data: {
            stock: { decrement: item.quantity },
            version: { increment: 1 },
          },
        });
      }

      const invoice = await tx.invoice.create({
        data: {
          tenantId,
          invoiceNumber,
          customerId: dto.customerId,
          customerName: dto.customerName,
          subtotal: dto.subtotal,
          discount: dto.discount ?? 0,
          taxAmount: dto.taxAmount,
          grandTotal: dto.grandTotal,
          paymentMethod: dto.paymentMethod,
          status: InvoiceStatus.COMPLETED,
          syncStatus: SyncStatus.SYNCED,
          clientId: dto.clientId,
          createdById: userId,
          items: {
            create: dto.items.map((item) => ({
              productId: item.productId,
              productName: item.productName,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              gstRate: item.gstRate,
              discount: item.discount ?? 0,
              total: item.total,
            })),
          },
        },
        include: { items: true },
      });

      return { success: true, data: invoice };
    });
  }

  async findAll(tenantId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.invoice.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: { items: true },
      }),
      this.prisma.invoice.count({ where: { tenantId } }),
    ]);

    return {
      success: true,
      data: { data, total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(tenantId: string, id: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, tenantId },
      include: { items: true, customer: true },
    });
    if (!invoice) throw new NotFoundException('Invoice not found');
    return { success: true, data: invoice };
  }
}

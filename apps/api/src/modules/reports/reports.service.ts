import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.module';
import { InvoiceStatus } from '@prisma/client';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getSalesReport(tenantId: string, from: Date, to: Date) {
    const invoices = await this.prisma.invoice.findMany({
      where: {
        tenantId,
        status: InvoiceStatus.COMPLETED,
        createdAt: { gte: from, lte: to },
      },
      include: { items: true },
    });

    const totalSales = invoices.reduce((sum, inv) => sum + Number(inv.grandTotal), 0);
    const totalTax = invoices.reduce((sum, inv) => sum + Number(inv.taxAmount), 0);
    const orderCount = invoices.length;

    const productMap = new Map<string, { name: string; quantity: number; revenue: number }>();
    for (const inv of invoices) {
      for (const item of inv.items) {
        const existing = productMap.get(item.productId) ?? {
          name: item.productName,
          quantity: 0,
          revenue: 0,
        };
        existing.quantity += Number(item.quantity);
        existing.revenue += Number(item.total);
        productMap.set(item.productId, existing);
      }
    }

    const topProducts = [...productMap.entries()]
      .map(([productId, stats]) => ({ productId, ...stats }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    const paymentBreakdown = invoices.reduce(
      (acc, inv) => {
        acc[inv.paymentMethod] = (acc[inv.paymentMethod] ?? 0) + Number(inv.grandTotal);
        return acc;
      },
      {} as Record<string, number>,
    );

    return {
      success: true,
      data: { totalSales, totalTax, orderCount, topProducts, paymentBreakdown },
    };
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.module';
import { InvoiceStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats(tenantId: string) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [todayInvoices, pendingBills, products, recentTransactions] =
      await Promise.all([
        this.prisma.invoice.findMany({
          where: {
            tenantId,
            status: InvoiceStatus.COMPLETED,
            createdAt: { gte: startOfDay },
          },
        }),
        this.prisma.invoice.count({
          where: { tenantId, status: InvoiceStatus.DRAFT },
        }),
        this.prisma.product.findMany({
          where: { tenantId, isActive: true },
          select: { stock: true, minStock: true },
        }),
        this.prisma.invoice.findMany({
          where: { tenantId, status: InvoiceStatus.COMPLETED },
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: { items: true },
        }),
      ]);

    const lowStockCount = products.filter(
      (p) => Number(p.stock) <= Number(p.minStock),
    ).length;

    const todaySales = todayInvoices.reduce(
      (sum, inv) => sum + Number(inv.grandTotal),
      0,
    );

    return {
      success: true,
      data: {
        todaySales,
        todayOrders: todayInvoices.length,
        pendingBills,
        lowStockCount,
        recentTransactions: recentTransactions.map((inv) => ({
          id: inv.id,
          invoiceNumber: inv.invoiceNumber,
          grandTotal: Number(inv.grandTotal),
          paymentMethod: inv.paymentMethod,
          createdAt: inv.createdAt.toISOString(),
        })),
      },
    };
  }
}

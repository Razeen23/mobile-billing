import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../prisma/prisma.module';
import { slugify } from '@retail-pos/utils';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { UserRole } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const baseSlug = slugify(dto.storeName);
    let slug = baseSlug;
    let counter = 1;

    while (await this.prisma.tenant.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const existingUser = await this.prisma.user.findFirst({
      where: { email: dto.email },
    });
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const tenant = await this.prisma.tenant.create({
      data: {
        name: dto.storeName,
        slug,
        users: {
          create: {
            email: dto.email,
            name: dto.ownerName,
            passwordHash,
            role: UserRole.OWNER,
          },
        },
        units: {
          createMany: {
            data: [
              { name: 'Piece', symbol: 'pc' },
              { name: 'Kilogram', symbol: 'kg' },
              { name: 'Gram', symbol: 'g' },
              { name: 'Litre', symbol: 'L' },
            ],
          },
        },
      },
      include: { users: true },
    });

    const user = tenant.users[0];
    return this.buildAuthResponse(user, tenant);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        email: dto.email,
        isActive: true,
        ...(dto.tenantSlug && {
          tenant: { slug: dto.tenantSlug },
        }),
      },
      include: { tenant: true },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.buildAuthResponse(user, user.tenant);
  }

  async refresh(refreshToken: string) {
    const stored = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
    });

    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: stored.userId },
      include: { tenant: true },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found');
    }

    await this.prisma.refreshToken.delete({ where: { id: stored.id } });
    return this.buildAuthResponse(user, user.tenant);
  }

  private async buildAuthResponse(
    user: { id: string; email: string; name: string; role: UserRole; tenantId: string },
    tenant: { id: string; name: string; slug: string; gstNumber: string | null; address: string | null; phone: string | null; currency: string; invoicePrefix: string; createdAt: Date; updatedAt: Date },
  ) {
    const payload = {
      sub: user.id,
      email: user.email,
      tenantId: user.tenantId,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = randomBytes(48).toString('hex');
    const refreshDays = Number(this.config.get('JWT_REFRESH_EXPIRES_DAYS', 30));

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000),
      },
    });

    return {
      success: true,
      data: {
        user: {
          id: user.id,
          tenantId: user.tenantId,
          email: user.email,
          name: user.name,
          role: user.role,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        tenant: {
          id: tenant.id,
          name: tenant.name,
          slug: tenant.slug,
          gstNumber: tenant.gstNumber ?? undefined,
          address: tenant.address ?? undefined,
          phone: tenant.phone ?? undefined,
          currency: tenant.currency,
          invoicePrefix: tenant.invoicePrefix,
          createdAt: tenant.createdAt.toISOString(),
          updatedAt: tenant.updatedAt.toISOString(),
        },
        tokens: { accessToken, refreshToken },
      },
    };
  }
}

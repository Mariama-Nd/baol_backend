// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import { APP_GUARD } from '@nestjs/core';

import { CommonModule } from './common/common.module';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { OrdersModule } from './orders/orders.module';
import { CustomersModule } from './customers/customers.module';
import { ContactModule } from './contact/contact.module';
import { MediaModule } from './media/media.module';
import { ServicesModule } from './services/services.module';

import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    LoggerModule.forRoot({
      pinoHttp: {
        transport:
          process.env.NODE_ENV !== 'production'
            ? { target: 'pino-pretty' }
            : undefined,
      },
    }),
    CommonModule,
    AuthModule,
    PrismaModule,
    UsersModule,
    ProductsModule,
    OrdersModule,
    CustomersModule,
    ContactModule,
    MediaModule,
    ServicesModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard }, // global rate limit
    { provide: APP_GUARD, useClass: JwtAuthGuard },   // global JWT
    { provide: APP_GUARD, useClass: RolesGuard },     // global roles
  ],
})
export class AppModule {}
import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { CommonModule } from '../common/common.module';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [CommonModule, PrismaModule], 
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}

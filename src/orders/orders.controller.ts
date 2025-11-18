import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly service: OrdersService) {}

  /*@Post()
  create(@Body() dto: CreateOrderDto) {
    return this.service.create(dto);
  }
  */
  @Post()
  create(@Body() dto: any) {
    // todo: valider + persister (client, fidélité, etc.)
    console.log('ORDER RECEIVED', dto);
    return { ok: true, id: Date.now() };
  }

  @Get()
  list(
    @Query('status') status?: string,
    @Query('type') type?: 'EAU'|'JUS',
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.list({ status, type, page: Number(page), limit: Number(limit) });
  }

}
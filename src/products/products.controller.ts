import { Controller, Get, Query } from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly service: ProductsService) {}

  @Get()
  async list(@Query('type') type?: 'EAU' | 'JUS') {
    return this.service.list(type);
  }

  @Get('variants')
  async variants(@Query('productId') productId: number) {
    return this.service.variants(Number(productId));
  }
}
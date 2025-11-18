import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateCustomerDto) {
    return this.prisma.customers.create({ data: dto });
  }

  findAll() {
    return this.prisma.customers.findMany({
      orderBy: { created_at: 'desc' },
    });
  }

  findOne(id: number) {
    return this.prisma.customers.findUnique({ where: { id: BigInt(id) } });
  }

  update(id: number, dto: UpdateCustomerDto) {
    return this.prisma.customers.update({
      where: { id: BigInt(id) },
      data: dto,
    });
  }

  remove(id: number) {
    return this.prisma.customers.delete({ where: { id: BigInt(id) } });
  }
}
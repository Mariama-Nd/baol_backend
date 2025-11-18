import { IsInt, IsOptional, IsPositive } from 'class-validator';

export class OrderItemDto {
  @IsInt() productId: number;
  @IsOptional() @IsInt() variantId?: number;
  @IsInt() @IsPositive() quantity: number;
}
import {
    IsOptional,
    IsString,
    MaxLength,
    ValidateNested,
    IsNumber,
    IsIn,
    IsArray,
    ArrayMinSize,
  } from 'class-validator';
  import { Type } from 'class-transformer';
  import { OrderItemDto } from './order-item.dto';
  
  export class CreateOrderDto {
    @IsIn(['EAU', 'JUS'])
    type: 'EAU' | 'JUS';
  
    @IsIn(['WEB', 'QR'])
    channel: 'WEB' | 'QR';
  
    // Customer minimal d’après le CDC
    @IsString()
    @MaxLength(120)
    full_name: string;
  
    @IsString()
    @MaxLength(32)
    phone: string;
  
    // Adresse + géoloc
    @IsString()
    @MaxLength(255)
    address_text: string;
  
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    lat?: number;
  
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    lng?: number;
  
    @IsOptional()
    @IsString()
    notes?: string;
  
    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => OrderItemDto)
    items: OrderItemDto[];
  }  
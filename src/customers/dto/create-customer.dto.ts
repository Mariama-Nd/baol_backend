import { IsString, MaxLength, IsOptional } from 'class-validator';

export class CreateCustomerDto {
  @IsString()
  @MaxLength(120)
  full_name: string;

  @IsString()
  @MaxLength(32)
  phone: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  default_address?: string;
}

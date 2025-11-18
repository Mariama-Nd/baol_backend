import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateContactDto {
  @IsString() @MaxLength(120) full_name: string;
  @IsEmail() email: string;
  @IsOptional() @IsString() @MaxLength(32) phone?: string;
  @IsOptional() @IsString() @MaxLength(160) subject?: string;
  @IsString() message: string;
  @IsOptional() @IsString() @MaxLength(80) source_page?: string; // 'contact' | 'footer'...
}
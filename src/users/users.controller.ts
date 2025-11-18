import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard }   from '../auth/guards/roles.guard.js';
import { Roles }        from '../auth/roles.decorator.js';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  // ADMIN only
  @Roles('ADMIN')
  @Get()
  list(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.users.list(Number(page) || 1, Number(limit) || 20);
  }

  @Roles('ADMIN')
  @Get(':id')
  get(@Param('id') id: string) {
    return this.users.findById(Number(id));
  }

  // ADMIN: créer un admin
  @Roles('ADMIN')
  @Post('admin')
  createAdmin(@Body() body: { full_name: string; email: string; password: string; }) {
    return this.users.createAdmin(body);
  }

  // ADMIN: update (incl. role_code)
  @Patch(':id')
  @Roles('ADMIN')
  update(
    @Param('id') id: string,
    @Body() body: Partial<{ full_name: string; phone: string; is_active: boolean; role_code: 'ADMIN'|'CLIENT'; }>
  ) {
    return this.users.update(Number(id), body);
  }  

  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.users.remove(Number(id));
  }
}

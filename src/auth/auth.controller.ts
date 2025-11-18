import { Public } from './public.decorator.js';
import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { RolesGuard }   from './guards/roles.guard.js';
import { Roles }        from './roles.decorator.js';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService, private users: UsersService) {}

  @Public()
  @Post('register')
  async register(@Body() dto: RegisterDto) {
    const user = await this.users.createClient(dto);
    return this.auth.signToken(user);
  }

  @Public()
  @Post('login')
  async login(@Body() dto: LoginDto) {
    const user = await this.auth.validateUser(dto.email, dto.password);
    return this.auth.signToken(user);
  }

  @Public()
  @Post('admin/login')
  async adminLogin(@Body() dto: LoginDto) {
    const user = await this.auth.validateUser(dto.email, dto.password);
    const role = await this.users.getRoleCodeById(user.role_id);
    if (role !== 'ADMIN') throw new Error('Identifiants invalides');
    return this.auth.signToken(user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLIENT','ADMIN')
  @Get('me')
  me(@Req() req: any) {
    return { userId: req.user.userId, role: req.user.role };
  }
}

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private users: UsersService, private jwt: JwtService) {}

  async validateUser(email: string, password: string) {
    const user = await this.users.findByEmail(email);
    if (!user || !user.is_active) throw new UnauthorizedException('Identifiants invalides');
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) throw new UnauthorizedException('Identifiants invalides');
    return user;
  }

  async signToken(user: any) {
    const roleCode = await this.users.getRoleCodeById(user.role_id); // peut être null → géré ci-dessus
    const payload = { sub: user.id.toString(), role: roleCode };
    const access_token = this.jwt.sign(payload, {
      secret: process.env.JWT_SECRET!,
      expiresIn: '7d',
    });
    return {
      access_token,
      token_type: 'Bearer',
      expires_in: 7 * 24 * 3600,
      user: {
        id: user.id.toString(),
        full_name: user.full_name,
        email: user.email,
        phone: user.phone ?? null,
        role: roleCode,
      },
    };
  }  
}

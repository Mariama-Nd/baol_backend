import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // --- ROLES helpers ---
  async getRoleIdByCode(code: 'ADMIN'|'CLIENT'): Promise<bigint> {
    const r = await this.prisma.roles.findUnique({ where: { code }, select: { id: true } });
    if (!r) throw new BadRequestException(`Rôle ${code} introuvable`);
    return r.id as unknown as bigint;
  }
  async getRoleCodeById(role_id?: bigint | null): Promise<'ADMIN' | 'CLIENT'> {
    if (role_id == null) {
      // Si un user n’a pas de rôle, on choisit une stratégie :
      // 1) on remonte une erreur claire
      throw new BadRequestException('Utilisateur sans rôle associé');
      // 2) ou on retourne une valeur par défaut (décommente si tu préfères)
      // return 'CLIENT';
    }
    const r = await this.prisma.roles.findUnique({
      where: { id: role_id },
      select: { code: true },
    });
    if (!r) throw new BadRequestException(`Rôle id=${role_id.toString()} introuvable`);
    return r.code as 'ADMIN' | 'CLIENT';
  }  

  // --- Users ---
  async findByEmail(email: string) {
    return this.prisma.users.findUnique({
      where: { email },
      select: {
        id: true, full_name: true, email: true, phone: true,
        password_hash: true, is_active: true, role_id: true, created_at: true, updated_at: true,
      },
    });
  }

  async findById(id: number) {
    const u = await this.prisma.users.findUnique({
      where: { id: BigInt(id) },
      select: { id: true, full_name: true, email: true, phone: true, is_active: true, role_id: true, created_at: true },
    });
    if (!u) throw new NotFoundException('Utilisateur introuvable');
    return u;
  }

  async list(page = 1, limit = 20) {
    const [data, total] = await this.prisma.$transaction([
      this.prisma.users.findMany({
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: { id: true, full_name: true, email: true, phone: true, is_active: true, role_id: true, created_at: true },
      }),
      this.prisma.users.count(),
    ]);
    return { data, page, limit, total };
  }

  async createClient(params: { full_name: string; email: string; phone?: string; password: string; }) {
    const exists = await this.findByEmail(params.email);
    if (exists) throw new BadRequestException('Email déjà utilisé');
  
    const password_hash = await bcrypt.hash(params.password, 10);
    const roleId = await this.getRoleIdByCode('CLIENT');
  
    const u = await this.prisma.users.create({
      data: {
        full_name: params.full_name,       // ⬅️ plus de null
        email: params.email,
        phone: params.phone ?? null,       // ok nullable
        password_hash,
        role_id: roleId,                   // s’assure d’avoir un rôle
        is_active: true,
      },
      select: { id: true, full_name: true, email: true, phone: true, role_id: true, created_at: true },
    });
    return u;
  }
  
  async createAdmin(params: { full_name: string; email: string; password: string; }) {
    const exists = await this.findByEmail(params.email);
    if (exists) throw new BadRequestException('Email déjà utilisé');
  
    const password_hash = await bcrypt.hash(params.password, 10);
    const roleId = await this.getRoleIdByCode('ADMIN');
  
    return this.prisma.users.create({
      data: {
        full_name: params.full_name,       // ⬅️ plus de null
        email: params.email,
        password_hash,
        role_id: roleId,                   // ⬅️ rôle admin
        is_active: true,
      },
      select: { id: true, full_name: true, email: true, role_id: true, created_at: true },
    });
  }  

  async update(id: number, data: Partial<{ full_name: string; phone: string; is_active: boolean; role_code: 'ADMIN'|'CLIENT'; }>) {
    const payload: any = {};
    if (data.full_name !== undefined) payload.full_name = data.full_name;
    if (data.phone !== undefined) payload.phone = data.phone;
    if (data.is_active !== undefined) payload.is_active = data.is_active ? 1 : 0;
    if (data.role_code) payload.role_id = await this.getRoleIdByCode(data.role_code);

    return this.prisma.users.update({
      where: { id: BigInt(id) },
      data: payload,
      select: { id: true, full_name: true, email: true, phone: true, is_active: true, role_id: true, updated_at: true },
    });
  }

  async remove(id: number) {
    return this.prisma.users.delete({ where: { id: BigInt(id) } });
  }

  // password check util
  async validatePassword(user: { password_hash: string }, plain: string) {
    return bcrypt.compare(plain, user.password_hash);
  }
}
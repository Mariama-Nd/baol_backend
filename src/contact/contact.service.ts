import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { NotifierService } from '../common/notifier.service';

@Injectable()
export class ContactService {
  private readonly TO = process.env.EMAIL_TO_INFOS || 'infos@baolagroservices.com';

  constructor(private prisma: PrismaService, private notify: NotifierService) {}

  async create(dto: CreateContactDto) {
    const saved = await this.prisma.contact_messages.create({ data: { ...dto } });
    const html = `
      <h3>Nouveau message de contact</h3>
      <p><b>Nom:</b> ${dto.full_name}</p>
      <p><b>Email:</b> ${dto.email}</p>
      <p><b>Téléphone:</b> ${dto.phone ?? '-'}</p>
      <p><b>Sujet:</b> ${dto.subject ?? '-'}</p>
      <p><b>Message:</b><br>${dto.message}</p>
    `;
    await this.notify.sendEmail(this.TO, '[Contact] Baol Agro', html);
    return { ok: true, id: saved.id };
  }
}
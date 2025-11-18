import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class NotifierService {
  private readonly logger = new Logger(NotifierService.name);

  async sendEmail(to: string, subject: string, html: string) {
    this.logger.log(`[EMAIL -> ${to}] ${subject}`);
    this.logger.debug(html);
  }

  // On prépare juste l'URL "Click to open WhatsApp"
  buildWhatsappLink(message: string, phoneE164: string) {
    // phoneE164 ex: "+221773396340" (à paramétrer)
    const encoded = encodeURIComponent(message);
    return `https://wa.me/${phoneE164.replace(/\D/g, '')}?text=${encoded}`;
  }
}
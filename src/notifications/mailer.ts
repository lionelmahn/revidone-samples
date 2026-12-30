import { Injectable, Logger } from '@nestjs/common';

/** Bản mẫu chỉ ghi ra màn hình, bản thật sẽ gọi dịch vụ gửi email */
@Injectable()
export class Mailer {
  private readonly logger = new Logger(Mailer.name);

  async send(to: string, subject: string, _body: string): Promise<void> {
    this.logger.log(`Gửi "${subject}" tới ${to}`);
  }
}

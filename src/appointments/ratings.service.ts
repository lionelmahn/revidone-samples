import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Clock } from '../common/clock.js';
import { AppointmentsRepository } from './appointments.repository.js';

export interface Rating {
  appointmentId: string;
  score: number;
  comment: string | null;
  createdAt: Date;
}

@Injectable()
export class RatingsService {
  private readonly ratings = new Map<string, Rating>();

  constructor(
    private readonly appointments: AppointmentsRepository,
    private readonly clock: Clock,
  ) {}

  async rate(
    patientId: string,
    appointmentId: string,
    score: number,
    comment?: string,
  ): Promise<Rating> {
    const appointment = await this.appointments.findById(appointmentId);
    if (!appointment || appointment.patientId !== patientId) {
      throw new NotFoundException('Không tìm thấy lịch khám');
    }
    if (appointment.startAt > this.clock.now()) {
      throw new BadRequestException('Khám xong mới đánh giá được');
    }
    if (this.ratings.has(appointmentId)) {
      throw new ConflictException('Bạn đã đánh giá lịch khám này');
    }

    const rating: Rating = {
      appointmentId,
      score,
      comment: comment ?? null,
      createdAt: this.clock.now(),
    };
    this.ratings.set(appointmentId, rating);
    return rating;
  }
}

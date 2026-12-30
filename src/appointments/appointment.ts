export type AppointmentStatus = 'BOOKED' | 'DONE';

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  startAt: Date;
  durationMinutes: 30 | 60;
  status: AppointmentStatus;
  /** Triệu chứng bệnh nhân ghi khi đặt lịch */
  note: string | null;
  createdAt: Date;
}

/** Lượt khám bắt đầu ở phút 00 hoặc 30 */
export const SLOT_MINUTES = 30;

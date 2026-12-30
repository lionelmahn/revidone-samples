export type AppointmentStatus = 'BOOKED' | 'DONE' | 'CANCELLED';

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  startAt: Date;
  status: AppointmentStatus;
  /** Triệu chứng bệnh nhân ghi khi đặt lịch */
  note: string | null;
  cancelReason?: string;
  createdAt: Date;
}

/** Mỗi lượt khám dài 30 phút, bắt đầu ở phút 00 hoặc 30 */
export const SLOT_MINUTES = 30;

export interface Doctor {
  id: string;
  /** Tài khoản đăng nhập của bác sĩ, trống nếu chưa có */
  userId: string | null;
  fullName: string;
  specialty: string;
  /** Phí khám, đơn vị đồng */
  fee: number;
}

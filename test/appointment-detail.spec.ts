import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Chi tiết lịch khám', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  it('hiện đủ thông tin lịch khám', async () => {
    const patient = await t.addUser();
    const doctor = await t.addDoctor({ fullName: 'Lê Thu Hà' });
    const appointment = await t.addAppointment({
      patientId: patient.id,
      doctorId: doctor.id,
      note: 'Đau đầu',
    });

    const { body } = await request(t.app.getHttpServer())
      .get(`/appointments/${appointment.id}`)
      .set('Authorization', await t.bearer(patient))
      .expect(200);
    expect(body).toMatchObject({ doctorName: 'Lê Thu Hà', note: 'Đau đầu' });
  });

  it('mã không tồn tại thì báo không tìm thấy', async () => {
    await request(t.app.getHttpServer())
      .get('/appointments/khong-co')
      .set('Authorization', await t.bearer(await t.addUser()))
      .expect(404);
  });
});

import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Đặt lịch khám', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  async function book(startAt: string, doctorId?: string) {
    const patient = await t.addUser();
    return request(t.app.getHttpServer())
      .post('/appointments')
      .set('Authorization', await t.bearer(patient))
      .send({ doctorId: doctorId ?? (await t.addDoctor()).id, startAt });
  }

  it('đặt được giờ còn trống', async () => {
    const response = await book('2027-01-19T09:00:00+07:00');
    expect(response.status).toBe(201);
    expect(response.body.status).toBe('BOOKED');
  });

  it('không đặt được giờ đã có người đặt', async () => {
    const doctor = await t.addDoctor();
    await book('2027-01-19T09:00:00+07:00', doctor.id);
    const response = await book('2027-01-19T09:00:00+07:00', doctor.id);
    expect(response.status).toBe(409);
  });

  it('không đặt được giờ trong quá khứ hoặc giờ lẻ', async () => {
    expect((await book('2027-01-17T09:00:00+07:00')).status).toBe(400);
    expect((await book('2027-01-19T09:10:00+07:00')).status).toBe(400);
  });

  it('bác sĩ không đặt lịch như bệnh nhân được', async () => {
    const doctorUser = await t.addUser({ role: 'DOCTOR' });
    await request(t.app.getHttpServer())
      .post('/appointments')
      .set('Authorization', await t.bearer(doctorUser))
      .send({})
      .expect(403);
  });
});

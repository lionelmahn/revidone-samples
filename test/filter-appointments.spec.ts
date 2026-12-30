import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Lọc lịch khám', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  async function list(query: string) {
    const patient = await t.addUser();
    const doctor = await t.addDoctor();
    const ids = { patientId: patient.id, doctorId: doctor.id };
    await t.addAppointment({ ...ids, status: 'BOOKED' });
    await t.addAppointment({ ...ids, status: 'DONE' });
    return request(t.app.getHttpServer())
      .get(`/appointments/mine${query}`)
      .set('Authorization', await t.bearer(patient));
  }

  it('lọc theo trạng thái', async () => {
    const { body } = await list('?status=DONE');
    expect(body).toHaveLength(1);
    expect(body[0].status).toBe('DONE');
  });

  it('không chọn thì hiện tất cả', async () => {
    expect((await list('')).body).toHaveLength(2);
  });

  it('trạng thái lạ thì báo lỗi', async () => {
    expect((await list('?status=KHAC')).status).toBe(400);
  });
});

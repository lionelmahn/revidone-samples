import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Thống kê theo ngày', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  async function getStats(role: 'ADMIN' | 'PATIENT') {
    const patient = await t.addUser();
    const doctor = await t.addDoctor();
    for (const startAt of [
      '2027-01-20T09:00:00+07:00',
      '2027-01-19T09:00:00+07:00',
      '2027-01-19T14:30:00+07:00',
    ]) {
      await t.addAppointment({
        patientId: patient.id,
        doctorId: doctor.id,
        startAt: new Date(startAt),
      });
    }
    return request(t.app.getHttpServer())
      .get('/stats/appointments-by-day')
      .set('Authorization', await t.bearer(await t.addUser({ role })));
  }

  it('đếm theo ngày, xếp từ sớm nhất', async () => {
    expect((await getStats('ADMIN')).body).toEqual([
      { date: '2027-01-19', total: 2 },
      { date: '2027-01-20', total: 1 },
    ]);
  });

  it('chỉ Admin xem được', async () => {
    expect((await getStats('PATIENT')).status).toBe(403);
  });
});

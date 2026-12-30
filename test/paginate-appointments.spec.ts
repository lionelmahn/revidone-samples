import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Phân trang lịch khám', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  async function list(query: string) {
    const patient = await t.addUser();
    const doctor = await t.addDoctor();
    const first = new Date('2027-01-19T08:00:00+07:00').getTime();
    for (let i = 11; i >= 0; i--) {
      await t.addAppointment({
        patientId: patient.id,
        doctorId: doctor.id,
        startAt: new Date(first + i * 30 * 60 * 1000),
      });
    }
    return request(t.app.getHttpServer())
      .get(`/appointments/mine${query}`)
      .set('Authorization', await t.bearer(patient));
  }

  it('mặc định 10 lịch, lịch sớm nhất đứng đầu', async () => {
    const { body } = await list('');
    expect(body.items).toHaveLength(10);
    expect(body.items[0].startAt).toBe('2027-01-19T01:00:00.000Z');
    expect(body.total).toBe(12);
  });

  it('trang cuối chỉ còn phần dư', async () => {
    const { body } = await list('?page=3&pageSize=5');
    expect(body.items).toHaveLength(2);
  });

  it('số trang sai thì báo lỗi', async () => {
    expect((await list('?page=0')).status).toBe(400);
  });
});

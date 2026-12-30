import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Thời lượng khám', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  async function book(doctorId: string, body: object) {
    return request(t.app.getHttpServer())
      .post('/appointments')
      .set('Authorization', await t.bearer(await t.addUser()))
      .send({ doctorId, startAt: '2027-01-19T09:00:00+07:00', ...body });
  }

  it('chọn được 60 phút, mặc định 30 phút', async () => {
    const long = await book((await t.addDoctor()).id, { durationMinutes: 60 });
    expect(long.body.durationMinutes).toBe(60);
    const normal = await book((await t.addDoctor()).id, {});
    expect(normal.body.durationMinutes).toBe(30);
    const wrong = await book((await t.addDoctor()).id, { durationMinutes: 45 });
    expect(wrong.status).toBe(400);
  });

  it('không đặt được vào giữa ca khám 60 phút', async () => {
    const doctor = await t.addDoctor();
    await book(doctor.id, { durationMinutes: 60 });
    const middle = await book(doctor.id, {
      startAt: '2027-01-19T09:30:00+07:00',
    });
    expect(middle.status).toBe(409);
    const after = await book(doctor.id, {
      startAt: '2027-01-19T10:00:00+07:00',
    });
    expect(after.status).toBe(201);
  });
});

import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Email xác nhận', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  it('gửi cho người đặt, có tên bác sĩ và giờ khám', async () => {
    const patient = await t.addUser();
    const doctor = await t.addDoctor({ fullName: 'Lê Thu Hà' });
    await request(t.app.getHttpServer())
      .post('/appointments')
      .set('Authorization', await t.bearer(patient))
      .send({ doctorId: doctor.id, startAt: '2027-01-19T09:00:00+07:00' })
      .expect(201);

    expect(t.mailer.sent).toHaveLength(1);
    expect(t.mailer.sent[0].to).toBe(patient.email);
    expect(t.mailer.sent[0].body).toContain('Lê Thu Hà');
    expect(t.mailer.sent[0].body).toContain('09:00');
  });
});

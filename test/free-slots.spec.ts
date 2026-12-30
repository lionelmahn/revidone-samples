import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Giờ còn trống', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  const list = (doctorId: string, date: string) =>
    request(t.app.getHttpServer()).get(
      `/doctors/${doctorId}/free-slots?date=${date}`,
    );

  it('bắt đầu từ 08:00 và bỏ giờ đã có người đặt', async () => {
    const doctor = await t.addDoctor();
    const patient = await t.addUser();
    await t.addAppointment({
      patientId: patient.id,
      doctorId: doctor.id,
      startAt: new Date('2027-01-19T08:30:00+07:00'),
    });

    const { body } = await list(doctor.id, '2027-01-19').expect(200);
    expect(body[0]).toBe('2027-01-19T01:00:00.000Z');
    expect(body[1]).toBe('2027-01-19T02:00:00.000Z');
  });

  it('không hiện giờ đã qua', async () => {
    const doctor = await t.addDoctor();
    const { body } = await list(doctor.id, '2027-01-17').expect(200);
    expect(body).toEqual([]);
  });
});

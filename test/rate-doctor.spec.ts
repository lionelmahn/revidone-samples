import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Đánh giá bác sĩ', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  async function setup(data: { status: 'BOOKED' | 'DONE'; startAt: string }) {
    const patient = await t.addUser();
    const doctor = await t.addDoctor();
    const appointment = await t.addAppointment({
      patientId: patient.id,
      doctorId: doctor.id,
      status: data.status,
      startAt: new Date(data.startAt),
    });
    const rate = async (score: number, as = patient) =>
      request(t.app.getHttpServer())
        .post(`/appointments/${appointment.id}/rating`)
        .set('Authorization', await t.bearer(as))
        .send({ score });
    return { rate };
  }
  const finished = {
    status: 'DONE',
    startAt: '2027-01-15T09:00:00+07:00',
  } as const;

  it('khám xong thì đánh giá được một lần', async () => {
    const { rate } = await setup(finished);
    expect((await rate(5)).status).toBe(201);
    expect((await rate(4)).status).toBe(409);
  });

  it('chưa khám thì không đánh giá được', async () => {
    const { rate } = await setup({
      status: 'BOOKED',
      startAt: '2027-01-19T09:00:00+07:00',
    });
    expect((await rate(5)).status).toBe(400);
  });

  it('điểm ngoài 1 đến 5 hoặc lịch của người khác thì báo lỗi', async () => {
    const { rate } = await setup(finished);
    expect((await rate(6)).status).toBe(400);
    expect((await rate(5, await t.addUser())).status).toBe(404);
  });
});

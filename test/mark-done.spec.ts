import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Đánh dấu đã khám', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  async function setup() {
    const doctorUser = await t.addUser({ role: 'DOCTOR' });
    const doctor = await t.addDoctor({ userId: doctorUser.id });
    const patient = await t.addUser();
    const appointment = await t.addAppointment({
      patientId: patient.id,
      doctorId: doctor.id,
    });
    const markDone = async (as = doctorUser) =>
      request(t.app.getHttpServer())
        .patch(`/appointments/${appointment.id}/done`)
        .set('Authorization', await t.bearer(as));
    return { markDone };
  }

  it('tới giờ thì đánh dấu được một lần', async () => {
    const { markDone } = await setup();
    expect((await markDone()).status).toBe(400);

    t.clock.set('2027-01-19T09:30:00+07:00');
    const response = await markDone();
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('DONE');
    expect((await markDone()).status).toBe(409);
  });

  it('bác sĩ khác không đánh dấu được', async () => {
    const { markDone } = await setup();
    t.clock.set('2027-01-19T09:30:00+07:00');
    const other = await t.addUser({ role: 'DOCTOR' });
    expect((await markDone(other)).status).toBe(403);
  });
});

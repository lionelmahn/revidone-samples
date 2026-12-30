import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Hủy lịch khám', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  async function setup() {
    const patient = await t.addUser();
    const doctor = await t.addDoctor();
    const appointment = await t.addAppointment({
      patientId: patient.id,
      doctorId: doctor.id,
    });
    const cancel = async (body: object) =>
      request(t.app.getHttpServer())
        .patch(`/appointments/${appointment.id}/cancel`)
        .set('Authorization', await t.bearer(patient))
        .send(body);
    return { cancel };
  }

  it('hủy được khi có lý do, và chỉ hủy một lần', async () => {
    const { cancel } = await setup();
    expect((await cancel({})).status).toBe(400);

    const { body } = await cancel({ reason: 'Bận việc' });
    expect(body).toMatchObject({
      status: 'CANCELLED',
      cancelReason: 'Bận việc',
    });
    expect((await cancel({ reason: 'Bận việc' })).status).toBe(409);
  });

  it('sát giờ khám thì không hủy được', async () => {
    const { cancel } = await setup();
    t.clock.set('2027-01-19T07:01:00+07:00');
    expect((await cancel({ reason: 'Bận việc' })).status).toBe(400);
  });
});

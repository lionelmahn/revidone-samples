import { RemindersService } from '../src/appointments/reminders.service.js';
import { formatVietnamTime } from '../src/common/vietnam-time.js';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Nhắc lịch khám', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  it('giờ hiện theo giờ Việt Nam', () => {
    const text = formatVietnamTime(new Date('2027-01-19T02:00:00Z'));
    expect(text).toContain('09:00');
  });

  it('email cho bệnh nhân và bác sĩ đều có giờ khám', async () => {
    const patient = await t.addUser({ fullName: 'Trần Tuấn' });
    const doctor = await t.addDoctor({ fullName: 'Lê Thu Hà' });
    const appointment = await t.addAppointment({
      patientId: patient.id,
      doctorId: doctor.id,
    });
    const reminders = t.app.get(RemindersService);

    await reminders.remindPatient(patient, appointment);
    await reminders.remindDoctor('ha@book.test', patient, appointment);

    const time = formatVietnamTime(appointment.startAt);
    expect(t.mailer.sent.map((m) => m.body)).toEqual([
      `Bạn có lịch khám với bác sĩ Lê Thu Hà lúc ${time}.`,
      `Bệnh nhân Trần Tuấn có lịch khám lúc ${time}.`,
    ]);
  });
});

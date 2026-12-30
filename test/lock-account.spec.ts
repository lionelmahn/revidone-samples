import request from 'supertest';
import { createTestApp, PASSWORD, type TestApp } from './support/fixtures.js';

describe('Khóa đăng nhập', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  it('sai nhiều lần thì khóa, hết hạn thì vào lại được', async () => {
    const user = await t.addUser();
    const login = (password: string) =>
      request(t.app.getHttpServer())
        .post('/auth/login')
        .send({ email: user.email, password });

    for (let i = 0; i < 6; i++) {
      await login('sai-mat-khau').expect(401);
    }
    await login(PASSWORD).expect(401);

    t.clock.set('2027-01-18T08:16:00+07:00');
    await login(PASSWORD).expect(200);
  });
});

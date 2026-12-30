import request from 'supertest';
import { createTestApp, PASSWORD, type TestApp } from './support/fixtures.js';

describe('Đăng nhập', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  const login = (email: string, password: string) =>
    request(t.app.getHttpServer())
      .post('/auth/login')
      .send({ email, password });

  it('đúng email và mật khẩu thì vào được', async () => {
    const user = await t.addUser();
    const { body } = await login(user.email, PASSWORD).expect(200);

    const me = await request(t.app.getHttpServer())
      .get('/users/me')
      .set('Authorization', `Bearer ${body.token}`)
      .expect(200);
    expect(me.body.email).toBe(user.email);
    expect(me.body.passwordHash).toBeUndefined();
  });

  it('sai mật khẩu thì bị từ chối', async () => {
    const user = await t.addUser();
    await login(user.email, 'sai-mat-khau').expect(401);
  });

  it('đăng xuất rồi thì mã đăng nhập cũ không dùng được', async () => {
    const authorization = await t.bearer(await t.addUser());
    const http = request(t.app.getHttpServer());
    await http
      .post('/auth/logout')
      .set('Authorization', authorization)
      .expect(204);
    await http.get('/users/me').set('Authorization', authorization).expect(401);
  });
});

import request from 'supertest';
import { createTestApp, PASSWORD, type TestApp } from './support/fixtures.js';

describe('Đổi mật khẩu', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  async function setup() {
    const user = await t.addUser();
    const authorization = await t.bearer(user);
    const change = (currentPassword: string, newPassword: string) =>
      request(t.app.getHttpServer())
        .post('/auth/change-password')
        .set('Authorization', authorization)
        .send({ currentPassword, newPassword });
    const getMe = (token: string) =>
      request(t.app.getHttpServer())
        .get('/users/me')
        .set('Authorization', token);
    return { user, authorization, change, getMe };
  }

  it('đổi xong thì chỉ thiết bị đang dùng còn đăng nhập', async () => {
    const { user, authorization, change, getMe } = await setup();
    const otherDevice = await t.bearer(user);
    await change(PASSWORD, 'mat-khau-moi').expect(204);

    await getMe(authorization).expect(200);
    await getMe(otherDevice).expect(401);
    await request(t.app.getHttpServer())
      .post('/auth/login')
      .send({ email: user.email, password: 'mat-khau-moi' })
      .expect(200);
  });

  it('sai mật khẩu hiện tại, mật khẩu mới ngắn hoặc trùng thì báo lỗi', async () => {
    const { change } = await setup();
    await change('sai-mat-khau', 'mat-khau-moi').expect(400);
    await change(PASSWORD, 'ngan').expect(400);
    await change(PASSWORD, PASSWORD).expect(400);
  });
});

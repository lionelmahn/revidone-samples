import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Đặt lại mật khẩu', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  const post = (path: string, body: object) =>
    request(t.app.getHttpServer()).post(path).send(body);

  async function requestCode(email: string): Promise<string> {
    await post('/auth/forgot-password', { email }).expect(204);
    return t.mailer.sent[0].body.split(': ')[1];
  }

  it('dùng mã trong email để đổi mật khẩu', async () => {
    const user = await t.addUser();
    const oldSession = await t.bearer(user);
    const code = await requestCode(user.email);
    await post('/auth/reset-password', {
      code,
      password: 'mat-khau-moi',
    }).expect(204);

    await post('/auth/login', {
      email: user.email,
      password: 'mat-khau-moi',
    }).expect(200);
    await request(t.app.getHttpServer())
      .get('/users/me')
      .set('Authorization', oldSession)
      .expect(401);
  });

  it('mã quá 30 phút thì không dùng được', async () => {
    const code = await requestCode((await t.addUser()).email);
    t.clock.set('2027-01-18T08:31:00+07:00');
    await post('/auth/reset-password', {
      code,
      password: 'mat-khau-moi',
    }).expect(400);
  });

  it('email không tồn tại vẫn trả lời như bình thường', async () => {
    await post('/auth/forgot-password', { email: 'la@book.test' }).expect(204);
    expect(t.mailer.sent).toEqual([]);
  });
});

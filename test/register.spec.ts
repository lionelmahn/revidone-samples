import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Đăng ký', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  const account = {
    email: 'moi@book.test',
    password: 'matkhau-moi',
    fullName: 'Lê Văn An',
  };
  const post = (path: string, body: object) =>
    request(t.app.getHttpServer()).post(path).send(body);

  it('đăng ký xong thì đăng nhập được', async () => {
    const { body } = await post('/auth/register', account).expect(201);
    expect(body.role).toBe('PATIENT');
    expect(body.passwordHash).toBeUndefined();
    await post('/auth/login', account).expect(200);
  });

  it('email trùng hoặc mật khẩu ngắn thì báo lỗi', async () => {
    await post('/auth/register', account).expect(201);
    await post('/auth/register', account).expect(409);
    await post('/auth/register', {
      ...account,
      email: 'khac@book.test',
      password: 'ngan',
    }).expect(400);
  });
});

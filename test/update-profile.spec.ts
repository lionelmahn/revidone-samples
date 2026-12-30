import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Cập nhật hồ sơ', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  async function update(body: object) {
    const user = await t.addUser();
    const response = await request(t.app.getHttpServer())
      .patch('/users/me')
      .set('Authorization', await t.bearer(user))
      .send(body);
    return { user, response };
  }

  it('sửa được họ tên và số điện thoại', async () => {
    const { user, response } = await update({
      fullName: 'Trần Tuấn Anh',
      phone: '0912345678',
    });
    expect(response.body.phone).toBe('0912345678');
    expect((await t.users.findById(user.id))?.fullName).toBe('Trần Tuấn Anh');
  });

  it('số điện thoại sai thì báo lỗi', async () => {
    expect((await update({ phone: 'abc' })).response.status).toBe(400);
    expect((await update({ phone: '9123456789' })).response.status).toBe(400);
  });

  it('không đổi được email', async () => {
    const { user, response } = await update({ email: 'khac@book.test' });
    expect(response.body.email).toBe(user.email);
  });
});

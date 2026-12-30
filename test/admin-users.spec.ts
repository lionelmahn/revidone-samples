import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Danh sách người dùng', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  async function search(role: 'ADMIN' | 'PATIENT') {
    await t.addUser({ email: 'tuan@book.test' });
    await t.addUser({ email: 'lan@book.test' });
    const user = await t.addUser({ role });
    return request(t.app.getHttpServer())
      .get('/users?email=TUAN')
      .set('Authorization', await t.bearer(user));
  }

  it('Admin lọc được theo một phần email', async () => {
    const { body } = await search('ADMIN');
    expect(body).toHaveLength(1);
    expect(body[0].email).toBe('tuan@book.test');
  });

  it('người khác không xem được', async () => {
    expect((await search('PATIENT')).status).toBe(403);
  });
});

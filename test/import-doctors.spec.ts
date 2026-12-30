import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Nhập bác sĩ từ CSV', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  const csv = [
    'Họ tên,Chuyên khoa,Phí khám',
    'Lê Thu Hà,Nhi khoa,150000',
    'Phạm Minh,Nội tổng quát,200000',
  ].join('\n');

  const importCsv = async (role: 'ADMIN' | 'PATIENT') =>
    request(t.app.getHttpServer())
      .post('/doctors/import')
      .set('Authorization', await t.bearer(await t.addUser({ role })))
      .send({ csv });

  it('thêm được nhiều bác sĩ một lần', async () => {
    const { body } = await importCsv('ADMIN');
    expect(body.imported).toBe(2);
    expect(await t.doctors.findAll()).toHaveLength(2);
  });

  it('chỉ Admin dùng được', async () => {
    expect((await importCsv('PATIENT')).status).toBe(403);
  });
});

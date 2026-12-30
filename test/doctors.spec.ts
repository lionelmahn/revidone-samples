import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Bác sĩ', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  it('xem danh sách xếp theo tên', async () => {
    await t.addDoctor({ fullName: 'Phạm Văn Minh' });
    await t.addDoctor({ fullName: 'Lê Thu Hà' });
    const { body } = await request(t.app.getHttpServer())
      .get('/doctors')
      .expect(200);
    expect(body.map((d: { fullName: string }) => d.fullName)).toEqual([
      'Lê Thu Hà',
      'Phạm Văn Minh',
    ]);
  });

  it('mã không tồn tại thì báo không tìm thấy', () =>
    request(t.app.getHttpServer()).get('/doctors/khong-co').expect(404));
});

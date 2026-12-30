import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Tìm bác sĩ', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  async function search(q: string): Promise<string[]> {
    await t.addDoctor({ fullName: 'Lê Thu Hà', specialty: 'Nhi khoa' });
    await t.addDoctor({ fullName: 'Phạm Minh', specialty: 'Nội tổng quát' });
    const { body } = await request(t.app.getHttpServer())
      .get('/doctors')
      .query({ q })
      .expect(200);
    return body.map((d: { fullName: string }) => d.fullName);
  }

  it('tìm theo tên, không phân biệt hoa thường', async () => {
    expect(await search('LÊ THU')).toEqual(['Lê Thu Hà']);
  });

  it('tìm theo chuyên khoa', async () => {
    expect(await search('nội')).toEqual(['Phạm Minh']);
  });

  it('để trống thì hiện tất cả', async () => {
    expect(await search('')).toHaveLength(2);
  });
});

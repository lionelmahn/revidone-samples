import request from 'supertest';
import { createTestApp, type TestApp } from './support/fixtures.js';

describe('Phí khám', () => {
  let t: TestApp;
  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(() => t.app.close());

  async function getFee(birthDate: string | null): Promise<number> {
    const doctor = await t.addDoctor({ fee: 200_000 });
    const patient = await t.addUser({ birthDate });
    const { body } = await request(t.app.getHttpServer())
      .get(`/doctors/${doctor.id}/fee`)
      .set('Authorization', await t.bearer(patient))
      .expect(200);
    return body.fee;
  }

  it('trẻ nhỏ được miễn phí', async () => {
    expect(await getFee('2024-05-10')).toBe(0);
  });

  it('người lớn hoặc chưa khai ngày sinh thì tính phí bình thường', async () => {
    expect(await getFee('1990-05-10')).toBe(200_000);
    expect(await getFee(null)).toBe(200_000);
  });
});

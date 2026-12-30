import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`. Requires Vite 8, which ships this option.
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.spec.ts'],
    // Lần chạy đầu trên ổ cứng chậm có thể mất hơn 10 giây để nạp thư viện
    hookTimeout: 60_000,
    testTimeout: 60_000,
  },
});

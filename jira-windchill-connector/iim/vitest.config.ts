import { defineConfig } from 'vitest/config';

// The inline (empty) PostCSS setting stops the tool from picking up the unrelated web app's config in the repository root.
export default defineConfig({
  css: { postcss: { plugins: [] } },
  test: { include: ['test/**/*.test.ts'] },
});

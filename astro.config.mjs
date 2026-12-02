import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://larimarkaffee.com',
  trailingSlash: 'never',
  build: { format: 'file' },
  devToolbar: { enabled: false },
});

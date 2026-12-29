import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://hwklab.com',
  output: 'static',
  outDir: './dist',
  publicDir: './public',
  integrations: [react()],
  build: {
    format: 'directory',
  },
});

/// <reference types="vitest" />
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Genererar sw.js med en förteckning över alla byggda filer (offline direkt efter första besöket). */
function serviceWorker(): Plugin {
  return {
    name: 'kronika-sw',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map'));
      const assets = ['./', './index.html', './favicon.svg', './manifest.webmanifest', ...files.filter((f) => f !== 'index.html').map((f) => `./${f}`)];
      const hash = createHash('sha256').update(files.sort().join('|')).digest('hex').slice(0, 10);
      const src = readFileSync(new URL('./build/sw.template.js', import.meta.url), 'utf8')
        .replace('__BUILD__', hash)
        .replace('__ASSETS__', JSON.stringify(assets));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: src });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), serviceWorker()],
  build: { target: 'es2020', sourcemap: false },
  test: {
    include: ['tests/unit/**/*.test.ts', 'tests/unit/**/*.test.tsx', 'tests/sim/**/*.test.ts'],
    environment: 'node',
  },
});

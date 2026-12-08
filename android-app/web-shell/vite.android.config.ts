import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../..');
const outDir = path.resolve(__dirname, '../app/src/main/assets/www');

const resolvePkg = (pkg: string) => {
  const localPath = path.resolve(__dirname, 'node_modules', pkg);
  return fs.existsSync(localPath) ? localPath : path.resolve(repoRoot, 'node_modules', pkg);
};

export default defineConfig({
  root: __dirname,
  base: '/',
  publicDir: path.resolve(repoRoot, 'public'),
  plugins: [
    react(),
    {
      name: 'android-tailwind-source-fix',
      enforce: 'pre',
      transform(code: string, id: string) {
        if (id.replace(/\\/g, '/').endsWith('/src/index.css')) {
          const srcDir = path.resolve(repoRoot, 'src').replace(/\\/g, '/');
          return code.replace(
            '@import "tailwindcss";',
            `@import "tailwindcss" source("${srcDir}");`
          );
        }
        return null;
      },
    },
    tailwindcss(),
    {
      name: 'android-pwa-register-shim',
      resolveId(id: string) {
        if (id === 'virtual:pwa-register') {
          return '\0virtual:pwa-register';
        }
        return null;
      },
      load(id: string) {
        if (id === '\0virtual:pwa-register') {
          return 'export function registerSW() { return async () => {}; }';
        }
        return null;
      },
    },
    {
      name: 'copy-unbundled-src-assets-for-android',
      apply: 'build',
      closeBundle(error?: Error): void {
        if (error) return;
        const srcAssets = path.resolve(repoRoot, 'src/assets');
        const destAssets = path.resolve(outDir, 'src/assets');
        if (fs.existsSync(outDir) && fs.existsSync(srcAssets)) {
          fs.cpSync(srcAssets, destAssets, { recursive: true, force: true });
        }
      },
    },
  ],
  resolve: {
    alias: {
      '@': repoRoot,
      '/@repo-src': path.resolve(repoRoot, 'src'),
      react: resolvePkg('react'),
      'react-dom': resolvePkg('react-dom'),
      'framer-motion': resolvePkg('framer-motion'),
      'lucide-react': resolvePkg('lucide-react'),
      firebase: resolvePkg('firebase'),
    },
  },
  build: {
    outDir,
    emptyOutDir: false,
    chunkSizeWarningLimit: 3000,
  },
});

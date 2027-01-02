import { build } from 'vite';
import tailwind from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { mkdtemp } from 'node:fs/promises';
import path from 'node:path';

export async function buildSample() {
  const outDir = await mkdtemp(path.join(process.env.HOME,'web-'));
  const client = path.resolve('tests/local/client.mjs');
  await build({
    configFile:false, envFile:false, mode:'sample', logLevel:'error',
    plugins:[react(),tailwind(),{
      name:'sample-only',
      transformIndexHtml(html) {
        return html.replace(/<link\b[^>]*fonts\.google[^>]*>/g,'');
      },
    }],
    resolve:{alias:{'@':process.cwd(),'firebase/auth':client,'firebase/app':client}},
    build:{outDir,emptyOutDir:false},
  });
  return outDir;
}

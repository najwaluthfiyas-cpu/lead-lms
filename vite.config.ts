import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import {defineConfig} from 'vite';

const rootDir = import.meta.dirname;
const isHmrDisabled = process.env.DISABLE_HMR === 'true';

export default defineConfig(({mode}) => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'demo-html',
        transformIndexHtml: {
          order: 'pre',
          handler() {
            if (mode === 'demo') {
              return [
                {tag: 'meta', attrs: {name: 'robots', content: 'noindex'}},
                {tag: 'link', attrs: {rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg'}},
              ];
            }
          },
        },
      },
      // Vite 8 still calls `transport.connect()` inside `/@vite/client` even when
      // `server.hmr: false` and `server.ws: false`, which causes an unreachable
      // WebSocket attempt and unhandled rejection behind the AI Studio proxy.
      // Only active during `serve` when DISABLE_HMR=true; local HMR stays untouched.
      ...(isHmrDisabled
        ? [
            {
              name: 'disable-hmr-client-connect',
              apply: 'serve' as const,
              enforce: 'post' as const,
              transform(code: string, id: string) {
                const normalizedId = id.replace(/\\/g, '/');
                if (
                  !normalizedId.endsWith('/vite/dist/client/client.mjs') &&
                  !normalizedId.startsWith('/@vite/client')
                ) {
                  return null;
                }
                const target = 'transport.connect(createHMRHandler(handleMessage));';
                if (!code.includes(target)) {
                  return null;
                }
                return {
                  code: code.replace(
                    target,
                    '/* WebSocket HMR disabled via DISABLE_HMR=true */ void 0;',
                  ),
                  map: null,
                };
              },
            },
          ]
        : []),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react', '@radix-ui/react-tabs'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(rootDir, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: !isHmrDisabled,
      // Explicitly disable Vite 8's WebSocket server when DISABLE_HMR=true so it
      // does not bind a detached listener on port 24678.
      ws: isHmrDisabled ? (false as const) : undefined,
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: isHmrDisabled ? null : {},
    },
  };
});

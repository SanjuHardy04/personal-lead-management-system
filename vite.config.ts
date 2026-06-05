<<<<<<< HEAD
import { defineConfig, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { createServer as createHttpServer } from 'http';
import fs from 'fs';

// ── Dev API Middleware ─────────────────────────────────────────────────
// Serves Vercel serverless API routes (/api/*) during local development.
function apiRoutesPlugin(): Plugin {
  return {
    name: 'api-routes',
    configureServer(server: ViteDevServer) {
      return () => {
        server.middlewares.use(async (req, res, next) => {
          if (!req.url?.startsWith('/api/')) return next();

          // Load .env if present
          if (!process.env.TELEGRAM_BOT_TOKEN) {
            try {
              const env = fs.readFileSync('.env', 'utf-8');
              for (const line of env.split('\n')) {
                const match = line.match(/^\s*([^#\s=]+)\s*=\s*(.*)\s*$/);
                if (match) process.env[match[1]!] = match[2]!.replace(/^["']|["']$/g, '');
              }
            } catch {}
          }

          // Map URL to file path: /api/notify/telegram → api/notify/telegram.ts
          const routeFile = req.url.replace(/^\//, '').replace(/\/$/, '');
          const filePath = path.resolve(process.cwd(), `${routeFile}.ts`);

          if (!fs.existsSync(filePath)) {
            res.statusCode = 404;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'API route not found' }));
            return;
          }

          try {
            const mod = await server.ssrLoadModule(filePath);
            const handler = mod.default;

            // Collect request body
            const chunks: Buffer[] = [];
            req.on('data', (c: Buffer) => chunks.push(c));
            req.on('end', async () => {
              const body = chunks.length ? Buffer.concat(chunks).toString() : '{}';
              try { req.body = JSON.parse(body); } catch { req.body = {}; }

              const json = (data: unknown, status = 200) => {
                res.statusCode = status;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(data));
              };

              const mockRes: any = {
                status: (code: number) => ({
                  json: (data: unknown) => json(data, code),
                }),
                json: (data: unknown) => json(data),
                setHeader: res.setHeader.bind(res),
                end: res.end.bind(res),
              };

              await handler(req, mockRes);
            });
          } catch (e: any) {
            console.error('API route error:', e);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: e.message || 'Internal server error' }));
          }
        });
      };
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), apiRoutesPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
=======
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss()],
    base: '/',
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.VITE_GEMINI_API),
      'import.meta.env.VITE_GEMINI_API': JSON.stringify(env.VITE_GEMINI_API),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
    build: {
      chunkSizeWarningLimit: 3000,
    },
  };
>>>>>>> cf87769813f189ebdcdc930a887ca80a2d5e21e2
});

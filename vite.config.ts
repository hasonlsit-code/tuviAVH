import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import {
  handleAskRequest,
  handleInterpretRequest,
  resolveAiStatus,
  type AiEnv,
} from './src/lib/ai/server-handler';

function localApiPlugin(): Plugin {
  return {
    name: 'tuviavh-local-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) return next();
        const env = loadEnv(server.config.mode, process.cwd(), '') as unknown as AiEnv;

        const sendJson = (status: number, body: unknown) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(body));
        };

        if (req.url.startsWith('/api/status') && req.method === 'GET') {
          return sendJson(200, resolveAiStatus(env));
        }

        const readBody = () =>
          new Promise<string>((resolve) => {
            let data = '';
            req.on('data', (chunk) => {
              data += chunk;
            });
            req.on('end', () => resolve(data));
          });

        if (req.url.startsWith('/api/interpret') && req.method === 'POST') {
          try {
            const raw = await readBody();
            const parsed = JSON.parse(raw || '{}');
            const out = await handleInterpretRequest(env, parsed);
            return sendJson(out.status, out.body);
          } catch {
            return sendJson(400, { error: 'Dữ liệu không hợp lệ.' });
          }
        }

        if (req.url.startsWith('/api/ask') && req.method === 'POST') {
          try {
            const raw = await readBody();
            const parsed = JSON.parse(raw || '{}');
            const out = await handleAskRequest(env, parsed);
            return sendJson(out.status, out.body);
          } catch {
            return sendJson(400, { error: 'Dữ liệu không hợp lệ.' });
          }
        }

        return next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
  build: {
    outDir: 'dist',
  },
});

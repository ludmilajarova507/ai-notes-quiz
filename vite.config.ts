import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { handleGeneratePost } from './src/server/generateStudyPack';

function readNodeRequestBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer | string) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    req.on('end', () => {
      resolve(Buffer.concat(chunks).toString('utf-8'));
    });
    req.on('error', reject);
  });
}

function createGeminiApiMiddleware(): Plugin {
  const attachRoute = (
    middlewares: {
      use: (
        route: string,
        fn: (
          req: IncomingMessage,
          res: ServerResponse,
          next: (err?: unknown) => void,
        ) => void,
      ) => void;
    },
  ) => {
    middlewares.use('/api/generate', async (req, res) => {
      try {
        const method = req.method ?? 'GET';
        const bodyText =
          method === 'POST' ? await readNodeRequestBody(req) : undefined;

        const webRequest = new Request('http://localhost/api/generate', {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: bodyText,
        });

        const webResponse = await handleGeneratePost(webRequest);
        const responseBody = await webResponse.text();

        res.statusCode = webResponse.status;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(responseBody);
      } catch (error) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(
          JSON.stringify({
            error:
              error instanceof Error
                ? error.message
                : 'Внутренняя ошибка локального API-сервера',
          }),
        );
      }
    });
  };

  return {
    name: 'local-gemini-api-route',
    configureServer(server) {
      attachRoute(server.middlewares);
    },
    configurePreviewServer(server) {
      attachRoute(server.middlewares);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  }

  return {
    plugins: [react(), createGeminiApiMiddleware()],
    server: {
      port: 5173,
    },
    preview: {
      port: 4173,
    },
  };
});

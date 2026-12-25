import type { IncomingMessage, ServerResponse } from "node:http";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";

import { handleNoteAssistPayload } from "./server/note-assist";
import { handleWritingAssistPayload } from "./server/writing-assist";

const readBody = (req: IncomingMessage) =>
  new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;

    req.on("data", (chunk: Buffer | string) => {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      size += buffer.length;
      if (size > 32_000) {
        reject(new Error("Request too large."));
        req.destroy();
        return;
      }
      chunks.push(buffer);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });

const sendJson = (
  res: ServerResponse,
  status: number,
  body: Record<string, unknown>
) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
};

const writingAssistPlugin = (): Plugin => {
  const attach = (middlewares: {
    use: (
      handler: (
        req: IncomingMessage,
        res: ServerResponse,
        next: () => void
      ) => void
    ) => void;
  }, mode: string) => {
    middlewares.use(async (req, res, next) => {
      const url = req.url?.split("?")[0];
      if (url !== "/api/writing-assist" && url !== "/api/note-assist") {
        next();
        return;
      }

      if (req.method !== "POST") {
        sendJson(res, 405, { error: "Method not allowed." });
        return;
      }

      try {
        const env = loadEnv(mode, process.cwd(), "");
        const raw = await readBody(req);
        const payload = raw ? JSON.parse(raw) : {};
        const keys = {
          gemini: env.GEMINI_API_KEY,
          groq: env.GROQ_CONSOLE_API_KEY,
        };
        const result =
          url === "/api/note-assist"
            ? await handleNoteAssistPayload(payload, keys)
            : await handleWritingAssistPayload(payload, keys);
        sendJson(res, result.status, result.body);
      } catch {
        sendJson(res, 400, { error: "Invalid request." });
      }
    });
  };

  return {
    name: "writing-assist-api",
    configureServer(server) {
      attach(server.middlewares, server.config.mode);
    },
    configurePreviewServer(server) {
      attach(server.middlewares, server.config.mode);
    },
  };
};

export default defineConfig({
  plugins: [react(), writingAssistPlugin()],
});

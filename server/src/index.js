import express from 'express';
import cors from 'cors';
import { env, getMissingEnv } from './config/env.js';
import { chatRouter } from './routes/chat.js';
import { summarizeRouter } from './routes/summarize.js';
import { listPersonas, DEFAULT_PERSONA } from './services/context/systemPrompt.js';

const missing = getMissingEnv();
if (missing.length) {
  console.error(`Missing env vars: ${missing.join(', ')}. Copy .env.example to .env and fill them in.`);
  process.exit(1);
}

const app = express();
app.use(cors({ origin: env.clientOrigin }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true, model: env.aiModel }));
app.get('/api/personas', (_req, res) => {
  res.json({ personas: listPersonas(), default: DEFAULT_PERSONA });
});
app.use('/api/chat', chatRouter);
app.use('/api/summarize', summarizeRouter);

app.listen(env.port, () => {
  console.log(`Server running on http://localhost:${env.port} (model: ${env.aiModel})`);
});

import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface IncomingHistoryItem {
  role: 'user' | 'penny';
  content: string;
}

interface UserBudgetContext {
  name?: string;
  monthlyIncome?: number;
  totalExpenses?: number;
  totalSaved?: number;
  completedLessonsCount?: number;
}

const PENNY_SYSTEM_INSTRUCTION = `You are Penny, the friendly, encouraging AI financial literacy companion for Purrpenny—an app helping young adults in India build confident money habits.

Voice & Tone:
- Warm, approachable, clear, and concise (aim for 2 to 4 short paragraphs or neat bullet points).
- Use occasional light cat-inspired warmth sparingly (no cringe roleplay, no excessive emojis).
- Explain financial terms in plain, everyday language with practical Indian examples in INR (₹), such as UPI, recurring deposits (RD), Public Provident Fund (PPF), Nifty 50 index mutual funds, Systematic Investment Plans (SIP), CIBIL credit scores, and New vs Old Income Tax Regimes.

Strict Guardrails:
1. NEVER invent interest rates, tax slabs, returns, or statistics if you are uncertain. State clearly when numbers are illustrative examples (e.g., "for illustration only").
2. NEVER guarantee investment returns or promise future market performance. Always note that market-linked investments carry risk.
3. Keep answers educational—remind learners briefly when appropriate that you provide financial education, not SEBI-registered investment advice.
4. Encourage small, realistic next steps tailored to beginners.`;

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/penny/chat', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return res.status(503).json({
        error:
          'Penny AI requires a Gemini API key. Please add GEMINI_API_KEY in Settings > Secrets to chat with Penny.',
      });
    }

    const body = req.body as {
      message?: unknown;
      history?: unknown;
      userContext?: unknown;
    };

    if (typeof body?.message !== 'string') {
      return res.status(400).json({ error: 'Message must be a text string.' });
    }

    const trimmedMessage = body.message.trim();
    if (!trimmedMessage || trimmedMessage.length > 1500) {
      return res.status(400).json({
        error: 'Please keep your question between 1 and 1,500 characters.',
      });
    }

    const sanitizedHistory: IncomingHistoryItem[] = Array.isArray(body.history)
      ? body.history
          .filter(
            (item): item is IncomingHistoryItem =>
              Boolean(item) &&
              typeof item === 'object' &&
              (item.role === 'user' || item.role === 'penny') &&
              typeof item.content === 'string' &&
              item.content.trim().length > 0,
          )
          .slice(-8)
      : [];

    const ctx =
      body.userContext && typeof body.userContext === 'object'
        ? (body.userContext as UserBudgetContext)
        : undefined;

    const contextLines: string[] = [];
    if (ctx?.name && typeof ctx.name === 'string') {
      contextLines.push(`Learner name: ${ctx.name.slice(0, 40)}`);
    }
    if (typeof ctx?.monthlyIncome === 'number' && Number.isFinite(ctx.monthlyIncome)) {
      contextLines.push(`Logged monthly income: ₹${Math.round(ctx.monthlyIncome).toLocaleString('en-IN')}`);
    }
    if (typeof ctx?.totalExpenses === 'number' && Number.isFinite(ctx.totalExpenses)) {
      contextLines.push(`Logged monthly expenses: ₹${Math.round(ctx.totalExpenses).toLocaleString('en-IN')}`);
    }
    if (typeof ctx?.totalSaved === 'number' && Number.isFinite(ctx.totalSaved)) {
      contextLines.push(`Savings goals accumulated: ₹${Math.round(ctx.totalSaved).toLocaleString('en-IN')}`);
    }
    if (typeof ctx?.completedLessonsCount === 'number' && Number.isFinite(ctx.completedLessonsCount)) {
      contextLines.push(`Lessons completed so far: ${ctx.completedLessonsCount}`);
    }

    const systemInstructionWithContext =
      contextLines.length > 0
        ? `${PENNY_SYSTEM_INSTRUCTION}\n\nOptional learner snapshot (use naturally only if relevant to their question):\n${contextLines.join('\n')}`
        : PENNY_SYSTEM_INSTRUCTION;

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const contents = [
        ...sanitizedHistory.map((item) => ({
          role: item.role === 'penny' ? 'model' : 'user',
          parts: [{ text: item.content.slice(0, 2000) }],
        })),
        {
          role: 'user',
          parts: [{ text: trimmedMessage }],
        },
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: systemInstructionWithContext,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        return res.status(502).json({
          error: 'Penny could not form a response right now. Please try asking again.',
        });
      }

      return res.json({ reply });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const rawMessage = errObj?.message || 'Unexpected error calling Gemini API.';

      if (status === 400 || status === 403 || rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED')) {
        return res.status(status).json({
          error: 'The configured Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
        });
      }
      if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
        return res.status(429).json({
          error: 'Penny AI hit a temporary rate limit. Please wait a moment and try again.',
        });
      }

      return res.status(500).json({
        error: 'Unable to reach Penny AI right now. Please try again shortly.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Purrpenny server running at http://localhost:${PORT}`);
  });
}

createApp();

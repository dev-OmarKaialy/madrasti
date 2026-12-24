import "dotenv/config";
import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: "1mb" }));

function createAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

interface ChatHistoryTurn {
  role: "user" | "assistant";
  text: string;
}

interface ChatRequestBody {
  prompt?: string;
  bookTitle?: string;
  bookGrade?: string;
  bookUnit?: string;
  bookTotalPages?: number;
  pageNumber?: number;
  history?: ChatHistoryTurn[];
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/chat", async (req, res) => {
  const body = (req.body || {}) as ChatRequestBody;
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  const bookTitle = typeof body.bookTitle === "string" ? body.bookTitle : "الفيزياء والكيمياء";
  const bookGrade = typeof body.bookGrade === "string" ? body.bookGrade : "الصف التاسع";
  const bookUnit = typeof body.bookUnit === "string" ? body.bookUnit : "";
  const bookTotalPages = Number.isFinite(body.bookTotalPages) ? Number(body.bookTotalPages) : 194;
  const pageNumber = Number.isFinite(body.pageNumber) ? Number(body.pageNumber) : undefined;
  const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

  if (!prompt) {
    res.status(400).json({ error: "الرجاء كتابة سؤالك أولاً." });
    return;
  }

  const ai = createAiClient();
  if (!ai) {
    res.status(503).json({
      error: "خدمة الإجابة الذكية غير متاحة حالياً. حاول مرة أخرى لاحقاً.",
      code: "MISSING_API_KEY",
    });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  const abortController = new AbortController();
  let clientClosed = false;

  res.on("close", () => {
    clientClosed = true;
    abortController.abort();
  });

  const sendEvent = (payload: Record<string, unknown>) => {
    if (clientClosed || res.writableEnded) return;
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  const contextLines = [
    `الكتاب المدرسي النشط: ${bookTitle} (${bookGrade})`,
    bookUnit ? `الوحدة الحالية: ${bookUnit}` : "",
    `عدد صفحات الكتاب: ${bookTotalPages}`,
    pageNumber ? `الطالب يشير إلى الصفحة رقم: ${pageNumber}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const historyText =
    history.length > 0
      ? `\nسياق المحادثة السابقة:\n${history
          .map((m) => `${m.role === "user" ? "الطالب" : "مساعد الكتاب"}: ${m.text}`)
          .join("\n")}\n`
      : "";

  const systemInstruction = `أنت "مساعد الكتاب" ضمن منصة مدرستي الوطنية. مهمتك مساعدة طلاب ${bookGrade} على فهم دروس كتاب "${bookTitle}" بأسلوب عربي فصيح واضح، مشجع، ودقيق علمياً.

قواعد الإجابة:
1. أجب دائماً باللغة العربية الفصيحة المناسبة للمستوى المدرسي، مع استخدام الرموز العلمية والرياضية بالاتجاه الصحيح.
2. نظّم الإجابات الطويلة باستخدام عناوين واضحة (##)، قوائم مرقمة، وجداول Markdown عند المقارنة أو عرض الوحدات.
3. ضع المعادلات الفيزيائية أو الرياضية في سطر مستقل داخل كتلة معادلة محاطة بـ $$...$$ (مثال: $$\\Sigma F = m \\cdot a$$ أو $$a = F / m = 20 / 5 = 4 m/s²$$).
4. لا تستخدم نصوصاً زخرفية أو مقدمات طويلة. ابدأ مباشرة بالمعلومة المفيدة.
5. في نهاية ردك، أضف دائماً كتلة JSON وحيدة في سطر أخير بصيغة:
<!--META:{"citations":[81,83],"followUps":["سؤال متابعة أول قصير","سؤال متابعة ثانٍ قصير"]}-->
حيث تكون أرقام الصفحات واقعية ضمن نطاق الكتاب (1 إلى ${bookTotalPages}) ومرتبطة بالموضوع (إذا كان الطالب يسأل عن صفحة معينة، فضمّنها أولاً).`;

  const fullInput = `${contextLines}${historyText}\nسؤال الطالب:\n${prompt}`;

  try {
    sendEvent({ type: "stage", stage: "searching" });

    const stream = await ai.interactions.create({
      model: "gemini-helium",
      input: fullInput,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: "low",
      },
      stream: true,
      store: false,
    });

    let sentReading = false;
    let sentWriting = false;

    for await (const event of stream) {
      if (clientClosed || abortController.signal.aborted) break;

      if (!sentReading && event.event_type === "step.start") {
        sentReading = true;
        sendEvent({ type: "stage", stage: "reading" });
      }

      if (event.event_type === "step.delta" && event.delta?.type === "text" && event.delta.text) {
        if (!sentWriting) {
          sentWriting = true;
          sendEvent({ type: "stage", stage: "writing" });
        }
        sendEvent({ type: "delta", text: event.delta.text });
      }
    }

    if (!clientClosed) {
      sendEvent({ type: "done" });
      res.end();
    }
  } catch (err) {
    if (clientClosed) return;
    const message = err instanceof Error ? err.message : "حدث خطأ غير متوقع أثناء إعداد الإجابة.";
    sendEvent({
      type: "error",
      error: "لم نتمكن من إكمال طلبك. حاول مرة أخرى.",
      detail: message,
    });
    res.end();
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

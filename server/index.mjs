import "dotenv/config";
import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const app = express();
const port = Number(process.env.PORT) || 8787;
const host = process.env.HOST || "127.0.0.1";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDirectory = path.join(root, "dist");
const openAIModel = process.env.OPENAI_MODEL || "gpt-4o-mini";
const geminiModel = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const openAI = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;
const gemini = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

const requestSchema = z.object({
  provider: z.enum(["openai", "gemini"]),
  message: z.string().trim().min(1).max(12_000),
  history: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().max(12_000),
  })).max(40),
});

const systemInstruction = [
  "당신은 AETHER AI 통합 관제 센터의 AI 비서입니다.",
  "사용자에게 기본적으로 자연스럽고 명확한 한국어로 답하세요.",
  "이전 대화와 사용자가 제공한 맥락을 고려하되, 확인하지 않은 데이터나 시스템 이벤트를 사실처럼 꾸며내지 마세요.",
].join(" ");

app.disable("x-powered-by");
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(express.json({ limit: "256kb" }));

app.get("/api/config", (_request, response) => {
  response.json({
    providers: {
      openai: { available: Boolean(openAI), model: openAIModel },
      gemini: { available: Boolean(gemini), model: geminiModel },
    },
  });
});

const chatLimiter = rateLimit({
  windowMs: 60_000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요." },
});

app.post("/api/chat", chatLimiter, async (request, response) => {
  const parsed = requestSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: "메시지 형식이 올바르지 않습니다." });
    return;
  }

  const { provider, message, history } = parsed.data;
  if (provider === "openai" && !openAI) {
    response.status(503).json({ error: "OpenAI API 키가 서버에 설정되지 않았습니다. .env 파일을 확인해 주세요." });
    return;
  }
  if (provider === "gemini" && !gemini) {
    response.status(503).json({ error: "Gemini API 키가 서버에 설정되지 않았습니다. .env 파일을 확인해 주세요." });
    return;
  }

  try {
    if (provider === "openai" && openAI) {
      const result = await openAI.chat.completions.create({
        model: openAIModel,
        messages: [
          { role: "system", content: systemInstruction },
          ...history.map(({ role, content }) => ({ role, content })),
          { role: "user", content: message },
        ],
      });
      const content = result.choices[0]?.message?.content?.trim();
      if (!content) throw new Error("Empty response");

      response.json({
        content,
        mode: "api",
        provider,
        model: openAIModel,
        tokens: result.usage?.total_tokens ?? 0,
      });
      return;
    }

    if (provider === "gemini" && gemini) {
      const result = await gemini.models.generateContent({
        model: geminiModel,
        contents: [
          ...history.map(({ role, content }) => ({
            role: role === "assistant" ? "model" : "user",
            parts: [{ text: content }],
          })),
          { role: "user", parts: [{ text: message }] },
        ],
        config: { systemInstruction },
      });
      const content = result.text?.trim();
      if (!content) throw new Error("Empty response");

      response.json({
        content,
        mode: "api",
        provider,
        model: geminiModel,
        tokens: result.usageMetadata?.totalTokenCount ?? 0,
      });
    }
  } catch (error) {
    // Do not return provider internals or credentials to the browser.
    const providerStatus = Number(error?.status) || "unknown";
    console.error(`${provider} 요청 실패 (상태: ${providerStatus})`);
    response.status(502).json({
      error: `${provider === "openai" ? "OpenAI" : "Gemini"} 응답을 가져오지 못했습니다. API 키와 모델 설정을 확인한 뒤 다시 시도해 주세요.`,
    });
  }
});

app.use((error, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }
  const status = Number(error?.status) || 500;
  const message = status === 413
    ? "요청 크기가 너무 큽니다. 대화 내용을 줄인 뒤 다시 시도해 주세요."
    : status === 400
      ? "요청 형식이 올바르지 않습니다."
      : "서버에서 요청을 처리하지 못했습니다.";
  response.status(status).json({ error: message });
});

if (existsSync(path.join(distDirectory, "index.html"))) {
  app.use(express.static(distDirectory));
  app.use((request, response, next) => {
    if (request.method !== "GET" || request.path.startsWith("/api/")) {
      next();
      return;
    }
    response.sendFile(path.join(distDirectory, "index.html"));
  });
}

app.use((request, response) => {
  if (request.path.startsWith("/api/")) {
    response.status(404).json({ error: "API 경로를 찾을 수 없습니다." });
    return;
  }
  response.status(404).send("요청한 페이지를 찾을 수 없습니다.");
});

app.listen(port, host, () => {
  console.log(`AETHER API 서버 실행 중: http://${host}:${port}`);
});

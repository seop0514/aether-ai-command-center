import type { AIProvider } from "../types";

export interface AIRequest {
  message: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  provider: AIProvider;
}

export interface AIResponse {
  content: string;
  mode: "demo" | "api";
  provider: AIProvider;
  model: string;
  tokens: number;
}

export interface ProviderAvailability {
  openai: { available: boolean; model: string };
  gemini: { available: boolean; model: string };
}

const fallbackAvailability: ProviderAvailability = {
  openai: { available: false, model: "gpt-4o-mini" },
  gemini: { available: false, model: "gemini-3.8-flash" },
};

export async function getAIProviderAvailability(): Promise<ProviderAvailability> {
  if (import.meta.env.VITE_API_ENABLED === "false") return fallbackAvailability;
  let response: Response;
  try {
    response = await fetch("/api/config");
  } catch {
    throw new Error("API 서버에 연결할 수 없습니다.");
  }
  if (!response.ok) throw new Error("API 서버에 연결할 수 없습니다.");
  const config = await response.json() as { providers?: ProviderAvailability };
  return config.providers ?? fallbackAvailability;
}

export async function sendAIMessage(request: AIRequest): Promise<AIResponse> {
  if (request.provider !== "demo") {
    if (import.meta.env.VITE_API_ENABLED === "false") {
      throw new Error("이 정적 미리보기에서는 외부 AI 연결을 사용할 수 없습니다. 로컬 API 서버를 실행해 주세요.");
    }
    let response: Response;
    try {
      response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: request.provider,
          message: request.message,
          history: request.history,
        }),
      });
    } catch {
      throw new Error("AI API 서버에 연결할 수 없습니다. 개발 서버가 실행 중인지 확인해 주세요.");
    }
    const result = await response.json() as Partial<AIResponse> & { error?: string };
    if (!response.ok) throw new Error(result.error ?? "AI 응답을 가져오지 못했습니다.");
    if (!result.content || !result.provider || !result.model) {
      throw new Error("AI 서버에서 올바르지 않은 응답을 받았습니다.");
    }
    return {
      content: result.content,
      mode: "api",
      provider: result.provider,
      model: result.model,
      tokens: result.tokens ?? 0,
    };
  }

  await new Promise((resolve) => window.setTimeout(resolve, 700));
  const prompt = request.message.toLowerCase();
  let content: string;

  if (prompt.includes("생산성") || prompt.includes("productivity")) {
    content = "오늘의 생산성을 높이려면 가장 중요한 작업 하나를 먼저 끝내고, 비슷한 업무를 묶어 처리해 보세요. AETHER에 기록된 실제 작업은 아직 없으므로, 이 제안은 데모 모드의 일반적인 가이드입니다.";
  } else if (prompt.includes("아이디어") || prompt.includes("idea")) {
    content = "프로젝트 아이디어: 반복적인 조사 결과를 한눈에 정리하는 '시그널 보드'를 만들어 보세요. 핵심 기능은 출처가 있는 요약, 태그 기반 탐색, 주간 인사이트 보고서입니다. 이 응답은 로컬 데모 모드에서 생성되었습니다.";
  } else if (prompt.includes("개발") || prompt.includes("정리")) {
    content = "개발 작업은 ① 완료 조건을 작게 정의하고 ② 가장 위험한 부분부터 검증하고 ③ 구현과 테스트를 함께 진행한 뒤 ④ 변경 사항을 짧게 기록하는 순서로 정리해 보세요. 현재 연결된 AI API 없이 데모 모드로 답변했습니다.";
  } else if (prompt.includes("데이터") || prompt.includes("분석")) {
    content = "분석을 시작할 때는 먼저 지표의 정의와 기간을 고정하세요. 그다음 기준선과 비교군을 정하고, 표본 수와 누락 데이터를 확인하면 더 신뢰할 수 있는 결론을 얻을 수 있습니다. 참고로 이 앱은 실제 외부 데이터에 접근하지 않는 데모 모드입니다.";
  } else {
    const shortPrompt = request.message.trim().replace(/\s+/g, " ").slice(0, 110);
    content = `요청을 확인했습니다: “${shortPrompt}”\n\n이 브라우저 세션에는 AI 제공자 API가 연결되어 있지 않아, 지금은 로컬 데모 모드로 동작합니다. 실제 AI 답변을 사용하려면 API 키를 안전한 서버 측 프록시에 연결해야 합니다. 원하시면 목표, 필요한 입력, 원하는 결과 형식을 알려 주세요.`;
  }

  return {
    content,
    mode: "demo",
    provider: "demo",
    model: "AETHER 로컬 데모",
    tokens: Math.max(24, Math.ceil(request.message.length * 2.1)),
  };
}

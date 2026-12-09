import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { STORAGE_KEY } from "../services/storageService";
import { logDetails, logName } from "../utils/format";
import type {
  ActivityLog,
  AIProvider,
  Conversation,
  PageId,
  UsageRecord,
  UsageSample,
  UserSettings,
} from "../types";

const dayOffset = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
};

const demoLogs: ActivityLog[] = [
  { id: "demo-1", name: "작업 공간 초기화", type: "System", timestamp: dayOffset(0), status: "Success", details: "AETHER 관제 센터가 준비되었습니다. 샘플 활동입니다.", source: "demo", duration: 142 },
  { id: "demo-2", name: "사용량 보고서 생성", type: "Analytics", timestamp: dayOffset(0), status: "Success", details: "데모 대시보드를 위해 생성된 샘플 사용량 보고서입니다.", source: "demo", duration: 836 },
  { id: "demo-3", name: "대화 보관", type: "Assistant", timestamp: dayOffset(1), status: "Success", details: "예시 대화를 브라우저 저장소에 보관했습니다.", source: "demo", duration: 421 },
  { id: "demo-4", name: "토큰 한도 확인", type: "System", timestamp: dayOffset(1), status: "Success", details: "예시 시스템 점검입니다. 외부 AI 서비스에 연결하지 않았습니다.", source: "demo", duration: 198 },
  { id: "demo-5", name: "모델 응답 시간 초과", type: "Assistant", timestamp: dayOffset(2), status: "Failed", details: "로그 상태 미리보기를 위한 예시 실패 이벤트입니다.", source: "demo", duration: 2400 },
  { id: "demo-6", name: "일일 요약 준비", type: "Analytics", timestamp: dayOffset(3), status: "Success", details: "샘플 데이터로 준비한 예시 요약입니다.", source: "demo", duration: 1120 },
  { id: "demo-7", name: "세션 상태 확인", type: "System", timestamp: dayOffset(4), status: "Success", details: "실제 시스템 이벤트가 아닌 예시 상태 점검입니다.", source: "demo", duration: 307 },
  { id: "demo-8", name: "프롬프트 라이브러리 동기화", type: "Assistant", timestamp: dayOffset(5), status: "Running", details: "데모 화면을 위한 예시 실행 중 상태입니다.", source: "demo", duration: 612 },
];

const demoUsage: UsageSample[] = [
  { day: "월", requests: 42, tokens: 25800, success: 96 },
  { day: "화", requests: 56, tokens: 31400, success: 98 },
  { day: "수", requests: 48, tokens: 28100, success: 94 },
  { day: "목", requests: 72, tokens: 42600, success: 97 },
  { day: "금", requests: 63, tokens: 36900, success: 98 },
  { day: "토", requests: 38, tokens: 22400, success: 95 },
  { day: "일", requests: 51, tokens: 30100, success: 99 },
];

const welcomeConversation: Conversation = {
  id: "welcome-conversation",
  title: "AETHER에 오신 것을 환영합니다",
  createdAt: dayOffset(0),
  source: "demo",
  messages: [
    {
      id: "welcome-message",
      role: "assistant",
      content: "AETHER에 오신 것을 환영합니다. 현재 외부 AI 서비스와 연결되지 않은 로컬 데모 모드입니다. 질문을 입력해 기능을 살펴보세요.",
      timestamp: dayOffset(0),
    },
  ],
};

interface AppState {
  currentPage: PageId;
  toast: { message: string; tone: "success" | "info" | "error"; id: number } | null;
  logs: ActivityLog[];
  conversations: Conversation[];
  activeConversationId: string;
  settings: UserSettings;
  usageRecords: UsageRecord[];
  demoUsage: UsageSample[];
  addLog: (log: Omit<ActivityLog, "id" | "timestamp" | "source">) => void;
  clearLogs: () => void;
  addConversation: () => string;
  deleteConversation: (id: string) => void;
  setActiveConversation: (id: string) => void;
  addMessage: (conversationId: string, role: "user" | "assistant", content: string, provider?: AIProvider) => void;
  setCurrentPage: (page: PageId) => void;
  showToast: (message: string, tone?: "success" | "info" | "error") => void;
  dismissToast: () => void;
  updateSettings: (settings: Partial<UserSettings>) => void;
  addUsageRecord: (record: Omit<UsageRecord, "id" | "timestamp" | "source">) => void;
  resetDemoData: () => void;
  resetAllData: () => void;
}

const initialSettings: UserSettings = {
  profileName: "김민준",
  theme: "dark",
  notifications: true,
  animations: true,
};

const createConversation = (): Conversation => ({
  id: crypto.randomUUID(),
  title: "새 대화",
  createdAt: new Date().toISOString(),
  messages: [],
  source: "user",
});

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentPage: "overview",
      toast: null,
      logs: demoLogs,
      conversations: [welcomeConversation],
      activeConversationId: welcomeConversation.id,
      settings: initialSettings,
      usageRecords: [],
      demoUsage,
      setCurrentPage: (currentPage) => set({ currentPage }),
      showToast: (message, tone = "success") =>
        set({ toast: { message, tone, id: Date.now() } }),
      dismissToast: () => set({ toast: null }),
      addLog: (log) =>
        set((state) => ({
          logs: [
            {
              ...log,
              id: crypto.randomUUID(),
              timestamp: new Date().toISOString(),
              source: "user",
            },
            ...state.logs,
          ],
        })),
      clearLogs: () => set({ logs: [] }),
      addConversation: () => {
        const conversation = createConversation();
        set((state) => ({
          conversations: [conversation, ...state.conversations],
          activeConversationId: conversation.id,
        }));
        return conversation.id;
      },
      deleteConversation: (id) =>
        set((state) => {
          const conversations = state.conversations.filter((item) => item.id !== id);
          if (!conversations.length) {
            const fresh = createConversation();
            return { conversations: [fresh], activeConversationId: fresh.id };
          }
          return {
            conversations,
            activeConversationId:
              state.activeConversationId === id ? conversations[0].id : state.activeConversationId,
          };
        }),
      setActiveConversation: (activeConversationId) => set({ activeConversationId }),
      addMessage: (conversationId, role, content, provider) =>
        set((state) => ({
          conversations: state.conversations.map((conversation) => {
            if (conversation.id !== conversationId) return conversation;
            const messages = [
              ...conversation.messages,
              {
                id: crypto.randomUUID(),
                role,
                content,
                timestamp: new Date().toISOString(),
                ...(role === "assistant" ? { provider: provider ?? "demo" } : {}),
              },
            ];
            const firstUserMessage = messages.find((message) => message.role === "user");
            return {
              ...conversation,
              source: "user",
              title:
              conversation.title === "새 대화" && firstUserMessage
                  ? firstUserMessage.content.slice(0, 34) + (firstUserMessage.content.length > 34 ? "…" : "")
                  : conversation.title,
              messages,
            };
          }),
        })),
      updateSettings: (settings) =>
        set((state) => ({ settings: { ...state.settings, ...settings } })),
      addUsageRecord: (record) =>
        set((state) => ({
          usageRecords: [
            { ...record, id: crypto.randomUUID(), timestamp: new Date().toISOString(), source: "user" },
            ...state.usageRecords,
          ],
        })),
      resetDemoData: () =>
        set((state) => {
          const userConversations = state.conversations
            .filter((item) => item.source !== "demo")
            .map((item) => ({
              ...item,
              messages: item.messages.filter((message) => message.id !== "welcome-message"),
            }));
          const nextConversations = userConversations.some((item) => item.id === welcomeConversation.id)
            ? userConversations
            : [welcomeConversation, ...userConversations];
          return {
            logs: [...state.logs.filter((log) => log.source === "user"), ...demoLogs],
            conversations: nextConversations,
            activeConversationId: nextConversations.some((item) => item.id === state.activeConversationId)
              ? state.activeConversationId
              : welcomeConversation.id,
            demoUsage,
            usageRecords: state.usageRecords,
          };
        }),
      resetAllData: () => {
        const conversation = createConversation();
        set({
          currentPage: "overview",
          toast: null,
          logs: [],
          conversations: [conversation],
          activeConversationId: conversation.id,
          settings: initialSettings,
          usageRecords: [],
          demoUsage: [],
        });
      },
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        logs: state.logs,
        conversations: state.conversations,
        activeConversationId: state.activeConversationId,
        settings: state.settings,
        usageRecords: state.usageRecords,
        demoUsage: state.demoUsage,
      }),
      migrate: (persistedState) => {
        const oldState = persistedState as AppState;
        return {
          ...oldState,
          logs: (oldState.logs ?? demoLogs).map((log) => ({
            ...log,
            name: logName(log.name),
            details: logDetails(log.details),
          })),
          conversations: (oldState.conversations ?? [welcomeConversation]).map((conversation) => ({
            ...conversation,
            title: conversation.title === "Welcome to AETHER"
              ? welcomeConversation.title
              : conversation.title === "New conversation" ? "새 대화" : conversation.title,
            messages: conversation.messages.map((message) => ({
              ...message,
              content: message.id === "welcome-message"
                ? welcomeConversation.messages[0].content
                : message.content,
            })),
          })),
          settings: {
            ...initialSettings,
            ...(oldState.settings ?? initialSettings),
            profileName: oldState.settings?.profileName === "Alex Morgan"
              ? initialSettings.profileName
              : oldState.settings?.profileName ?? initialSettings.profileName,
          },
          demoUsage: (oldState.demoUsage ?? demoUsage).map((item) => ({
            ...item,
            day: ({ Mon: "월", Tue: "화", Wed: "수", Thu: "목", Fri: "금", Sat: "토", Sun: "일" } as Record<string, string>)[item.day] ?? item.day,
          })),
        } as AppState;
      },
      onRehydrateStorage: () => (state) => {
        if (state && !state.conversations.some((item) => item.id === state.activeConversationId)) {
          state.setActiveConversation(state.conversations[0]?.id ?? welcomeConversation.id);
        }
      },
    },
  ),
);

export { demoLogs, demoUsage };

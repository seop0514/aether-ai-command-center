export type PageId = "overview" | "assistant" | "activity" | "analytics" | "settings";
export type LogStatus = "Success" | "Running" | "Failed";
export type LogSource = "demo" | "user";
export type AIProvider = "demo" | "gemini" | "openai";

export interface ActivityLog {
  id: string;
  name: string;
  type: string;
  timestamp: string;
  status: LogStatus;
  details: string;
  source: LogSource;
  duration?: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  provider?: AIProvider;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  messages: ChatMessage[];
  source: LogSource;
}

export interface UserSettings {
  profileName: string;
  theme: "dark" | "light";
  notifications: boolean;
  animations: boolean;
}

export interface UsageRecord {
  id: string;
  timestamp: string;
  tokens: number;
  responseTime: number;
  category: string;
  success: boolean;
  source: "user";
}

export interface UsageSample {
  day: string;
  requests: number;
  tokens: number;
  success: number;
}

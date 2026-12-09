export const compactNumber = (value: number) =>
  new Intl.NumberFormat("ko-KR", { notation: "compact", maximumFractionDigits: 1 }).format(value);

export const numberWithCommas = (value: number) => new Intl.NumberFormat("ko-KR").format(value);

export const relativeTime = (value: string) => {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "방금 전";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}분 전`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}시간 전`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}일 전`;
  return new Date(value).toLocaleDateString("ko-KR");
};

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export const greeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? "좋은 아침이에요" : hour < 18 ? "좋은 오후예요" : "좋은 저녁이에요";
};

const statusLabels: Record<string, string> = {
  Success: "성공",
  Running: "실행 중",
  Failed: "실패",
};

const typeLabels: Record<string, string> = {
  Assistant: "AI 비서",
  Analytics: "분석",
  System: "시스템",
  Settings: "설정",
};

const sourceLabels: Record<string, string> = {
  demo: "샘플 데이터",
  user: "내 활동",
};

const logNameLabels: Record<string, string> = {
  "Workspace initialized": "작업 공간 초기화",
  "Usage report generated": "사용량 보고서 생성",
  "Conversation archived": "대화 보관",
  "Token limits checked": "토큰 한도 확인",
  "Model response timeout": "모델 응답 시간 초과",
  "Daily summary prepared": "일일 요약 준비",
  "Session health check": "세션 상태 확인",
  "Prompt library synced": "프롬프트 라이브러리 동기화",
  "Local demo response": "로컬 데모 응답",
  "Demo response failed": "데모 응답 실패",
  "Sample data reset": "샘플 데이터 초기화",
  "Sample data restored": "샘플 데이터 복원",
  "Profile updated": "프로필 업데이트",
  "Appearance updated": "화면 테마 변경",
  "Notification preference updated": "알림 설정 변경",
  "Animation preference updated": "애니메이션 설정 변경",
  "Conversation started": "새 대화 시작",
  "Conversation deleted": "대화 삭제",
};

const detailLabels: Record<string, string> = {
  "AETHER command center is ready. This is sample activity.": "AETHER 관제 센터가 준비되었습니다. 샘플 활동입니다.",
  "A sample usage report was generated for the demo dashboard.": "데모 대시보드를 위해 생성된 샘플 사용량 보고서입니다.",
  "Example conversation saved to local browser storage.": "예시 대화를 브라우저 저장소에 보관했습니다.",
  "Example system check. No external provider was contacted.": "예시 시스템 점검입니다. 외부 AI 서비스에 연결하지 않았습니다.",
  "Illustrative failed event for previewing log states.": "로그 상태 미리보기를 위한 예시 실패 이벤트입니다.",
  "Sample summary prepared from demo data.": "샘플 데이터로 준비한 예시 요약입니다.",
  "Illustrative health check. This is not a live system event.": "실제 시스템 이벤트가 아닌 예시 상태 점검입니다.",
  "Example running status displayed for the demo.": "데모 화면을 위한 예시 실행 중 상태입니다.",
  "The local demo responder encountered an unexpected error.": "로컬 데모 응답을 만드는 중 예상치 못한 오류가 발생했습니다.",
  "A new local conversation was created.": "새 로컬 대화를 만들었습니다.",
  "The local profile name was updated.": "로컬 프로필 이름을 변경했습니다.",
  "Sample activity, usage patterns, and the welcome demo conversation were removed. Your own activity and settings were kept.": "샘플 활동, 사용량 패턴, 환영 대화를 삭제했습니다. 내 활동과 설정은 유지했습니다.",
  "Default sample activity, usage patterns, and the welcome conversation were restored. Your own activity and settings were kept.": "기본 샘플 활동, 사용 패턴, 환영 대화를 복원했습니다. 내 활동과 설정은 유지했습니다.",
  "theme preference changed in local settings.": "화면 테마를 변경했습니다.",
  "notifications preference changed in local settings.": "알림 표시 설정을 변경했습니다.",
  "animations preference changed in local settings.": "화면 애니메이션 설정을 변경했습니다.",
};

export const statusLabel = (status: string) => statusLabels[status] ?? status;
export const typeLabel = (type: string) => typeLabels[type] ?? type;
export const sourceLabel = (source: string) => sourceLabels[source] ?? source;
export const logName = (name: string) => logNameLabels[name] ?? name;
export const logDetails = (details: string) => {
  if (detailLabels[details]) return detailLabels[details];
  const response = details.match(/^A response was generated locally for “(.+?)”\. No external AI provider was contacted\.$/);
  if (response) return `“${response[1]}” 요청에 대한 답변을 로컬에서 생성했습니다. 외부 AI 서비스에는 연결하지 않았습니다.`;
  const deleted = details.match(/^Conversation “(.+?)” was removed from local storage\.$/);
  if (deleted) return `“${deleted[1]}” 대화를 로컬 저장소에서 삭제했습니다.`;
  return details;
};

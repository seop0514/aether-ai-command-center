# AETHER — AI 통합 관제 센터

**AETHER**는 AI 사용량과 작업 기록을 한곳에서 관리하는 프리미엄 다크 SaaS 대시보드입니다. 한국어 UI, 브라우저 기반 저장소, 로컬 데모 채팅을 기본으로 제공하며 Gemini와 OpenAI API를 선택적으로 연결할 수 있습니다.

## 주요 기능

- **대시보드:** 요청·토큰·예상 비용·세션 요약, 사용량 차트, 최근 활동
- **AI 비서:** 대화 기록 저장·삭제, 빠른 질문, 메시지 복사, Gemini/OpenAI/로컬 데모 선택
- **활동 기록:** 검색, 상태·유형 필터, 정렬, 상세 보기와 기록 초기화
- **분석:** 최근 7일·30일·90일별 요청, 토큰, 성공률, 카테고리 분석
- **설정:** 프로필, 다크/라이트 테마, 알림·애니메이션, 데이터 초기화, AI 제공자 상태
- **전체 검색:** `Ctrl + K` 또는 `⌘ + K`로 메뉴·기록·대화 검색
- **저장:** 대화, 활동, 사용량, 환경 설정을 브라우저 `localStorage`에 보관
- **반응형 UI:** 데스크톱·태블릿·모바일 레이아웃 지원

## 발표 자료

실제 앱 화면 캡처를 포함한 WHAT · WHY · WHEN 프로젝트 소개 슬라이드는 `presentation/`에 있습니다. 발표 중에는 화살표 키, 화면 버튼 또는 모바일 스와이프로 이동할 수 있습니다.

- 로컬 미리보기: `presentation/index.html`을 열거나 개발 서버에서 `/presentation/`으로 이동
- GitHub Pages: [프로젝트 발표 자료](https://seop0514.github.io/aether-ai-command-center/)
- 대시보드 미리보기: [AETHER 앱](https://seop0514.github.io/aether-ai-command-center/app/)

GitHub Pages는 정적 호스팅이므로 앱 미리보기는 로컬 데모 모드로 동작합니다. Gemini/OpenAI 연결에는 별도로 실행·배포한 API 서버가 필요합니다.

샘플 지표와 이벤트는 실제 AI 제공자 사용량과 구분해 표시합니다. API 키가 설정되지 않은 경우 AI 비서는 외부 서비스에 요청을 보내지 않는 로컬 데모 모드로 동작합니다.

## 기술 스택

- React, TypeScript, Vite
- Tailwind CSS, Framer Motion, Lucide React
- Recharts, Zustand
- Express API 서버
- OpenAI Node SDK, Google Gen AI SDK

## 로컬 개발

Node.js 20 이상이 필요합니다.

```bash
npm install
```

### Gemini 또는 OpenAI 연결

Windows PowerShell에서 예시 환경 파일을 복사합니다.

```powershell
Copy-Item .env.example .env
```

`.env`에 사용할 제공자의 키를 설정합니다. 두 키를 모두 설정해도 됩니다.

```dotenv
GEMINI_API_KEY=발급받은_Gemini_API_키
OPENAI_API_KEY=발급받은_OpenAI_API_키
```

선택적으로 모델 ID를 변경할 수 있습니다.

```dotenv
GEMINI_MODEL=gemini-3.8-flash
OPENAI_MODEL=gpt-4o-mini
```

프런트엔드와 로컬 API 서버를 함께 실행합니다.

```bash
npm run dev
```

설정 화면에서 키 등록 상태를 확인한 뒤 AI 비서 화면에서 제공자를 선택하세요. 키 입력란은 브라우저에 제공되지 않으며, API 키는 서버의 `.env`에만 보관됩니다. `.env` 파일은 Git에서 제외됩니다.

## 프로덕션 빌드

```bash
npm run build
npm start
```

컨테이너나 클라우드 환경에서는 서버가 외부 요청을 받도록 `HOST=0.0.0.0`을 설정하세요. AI API 엔드포인트에는 요청 검증과 기본 요청 제한이 적용되어 있습니다. 인터넷에 공개하기 전에는 사용자 인증과 사용자별 사용량 제한을 추가하세요.

## 프로젝트 구조

```text
server/                  Express API 및 Gemini/OpenAI 연결
src/
  components/             공통, 레이아웃, 대시보드, 채팅, 분석 UI
  pages/                  대시보드, AI 비서, 활동, 분석, 설정
  services/               AI API 및 브라우저 저장소 서비스
  store/                  Zustand 앱 상태
  types/                  TypeScript 데이터 타입
  utils/                  날짜·숫자·한국어 표시 유틸리티
```

## 데이터와 보안

- 대화·활동·환경 설정은 현재 브라우저의 `localStorage`에 저장됩니다. 서버 DB나 계정 시스템은 포함하지 않습니다.
- 실제 AI 제공자를 선택하면 메시지와 대화 맥락이 해당 제공자의 API로 전송됩니다. 민감한 정보를 입력하지 마세요.
- API 키를 프런트엔드 코드, `VITE_` 환경 변수, GitHub 저장소에 넣지 마세요.
- 공개 배포 시 인증, 사용량·비용 한도, 개인정보 처리 안내를 별도로 구성해야 합니다.

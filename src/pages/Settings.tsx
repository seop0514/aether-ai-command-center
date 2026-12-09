import { useEffect, useState } from "react";
import { Bell, Bot, Check, ChevronDown, Database, KeyRound, Moon, Palette, RotateCcw, ShieldCheck, Sparkles, Sun, Trash2, UserRound, WandSparkles } from "lucide-react";
import { Button } from "../components/common/Button";
import { Modal } from "../components/common/Modal";
import { getAIProviderAvailability, type ProviderAvailability } from "../services/aiService";
import { useAppStore } from "../store/appStore";
import type { UserSettings } from "../types";

export function Settings() {
  const staticPreview = import.meta.env.VITE_API_ENABLED === "false";
  const settings = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const addLog = useAppStore((state) => state.addLog);
  const resetDemoData = useAppStore((state) => state.resetDemoData);
  const resetAllData = useAppStore((state) => state.resetAllData);
  const showToast = useAppStore((state) => state.showToast);
  const [nameDraft, setNameDraft] = useState(settings.profileName);
  const [confirmReset, setConfirmReset] = useState<"demo" | "all" | null>(null);
  const [saved, setSaved] = useState(false);
  const [providerAvailability, setProviderAvailability] = useState<ProviderAvailability | null>(null);
  const [providerStatusError, setProviderStatusError] = useState(false);

  useEffect(() => setNameDraft(settings.profileName), [settings.profileName]);
  useEffect(() => {
    let active = true;
    getAIProviderAvailability()
      .then((availability) => {
        if (active) setProviderAvailability(availability);
      })
      .catch(() => {
        if (active) setProviderStatusError(true);
      });
    return () => { active = false; };
  }, []);

  const saveProfile = () => {
    const name = nameDraft.trim();
    if (!name) {
      showToast("프로필 이름을 입력해 주세요.", "error");
      return;
    }
    updateSettings({ profileName: name });
    addLog({ name: "프로필 업데이트", type: "Settings", status: "Success", details: "로컬 프로필 이름을 변경했습니다.", duration: 0 });
    setSaved(true);
    showToast("프로필을 업데이트했습니다.");
    window.setTimeout(() => setSaved(false), 1800);
  };

  const changeSetting = (key: keyof UserSettings, value: string | boolean) => {
    updateSettings({ [key]: value });
    if (key === "theme") document.documentElement.dataset.theme = value as string;
    const labels: Partial<Record<keyof UserSettings, string>> = { theme: "화면 테마 변경", notifications: "알림 설정 변경", animations: "애니메이션 설정 변경" };
    const detailLabels: Partial<Record<keyof UserSettings, string>> = { theme: "화면 테마를 변경했습니다.", notifications: "알림 표시 설정을 변경했습니다.", animations: "화면 애니메이션 설정을 변경했습니다." };
    if (labels[key]) addLog({ name: labels[key]!, type: "Settings", status: "Success", details: detailLabels[key]!, duration: 0 });
    showToast("설정을 저장했습니다.");
  };

  const confirmDataReset = () => {
    if (confirmReset === "demo") {
      resetDemoData();
      addLog({ name: "샘플 데이터 복원", type: "Settings", status: "Success", details: "기본 샘플 활동, 사용 패턴, 환영 대화를 복원했습니다. 내 활동과 설정은 유지했습니다.", duration: 0 });
      showToast("샘플 데이터를 복원했습니다. 내 활동은 유지됩니다.", "info");
    } else if (confirmReset === "all") {
      resetAllData();
      showToast("모든 로컬 데이터를 삭제했습니다.", "info");
      setNameDraft("김민준");
      document.documentElement.dataset.theme = "dark";
    }
    setConfirmReset(null);
  };

  return (
    <div className="settings-page">
      <div className="page-heading-row settings-heading">
        <div><span className="section-eyebrow"><span className="eyebrow-dot" /> 나만의 작업 공간</span><h2>원하는 방식으로 설정하세요.</h2><p>설정은 이 브라우저에만 저장되며 외부 서버로 전송되지 않습니다.</p></div>
        <div className="privacy-chip"><ShieldCheck size={14} /> 브라우저에만 저장</div>
      </div>
      <div className="settings-layout">
        <div className="settings-main-column">
          <section className="panel settings-card">
            <div className="settings-section-header"><div className="settings-section-icon blue-setting"><UserRound size={17} /></div><div><h3>프로필</h3><p>관제 센터에 표시할 이름을 설정합니다.</p></div></div>
            <div className="profile-editor">
              <div className="profile-avatar profile-avatar-large">{(nameDraft || settings.profileName).split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</div>
              <div className="profile-fields"><label htmlFor="profile-name">표시 이름</label><input id="profile-name" value={nameDraft} maxLength={40} onChange={(event) => setNameDraft(event.target.value)} onKeyDown={(event) => event.key === "Enter" && saveProfile()} /><span>작업 공간에 표시할 이름입니다. 최대 40자까지 입력할 수 있습니다.</span></div>
              <Button variant="primary" size="sm" icon={saved ? <Check size={14} /> : undefined} onClick={saveProfile}>{saved ? "저장 완료" : "변경 사항 저장"}</Button>
            </div>
          </section>

          <section className="panel settings-card">
            <div className="settings-section-header"><div className="settings-section-icon purple-setting"><Palette size={17} /></div><div><h3>화면 테마</h3><p>원하는 화면 밝기를 선택하세요.</p></div></div>
            <div className="theme-options">
              <button className={`theme-option ${settings.theme === "dark" ? "selected" : ""}`} onClick={() => changeSetting("theme", "dark")}><div className="theme-preview theme-preview-dark"><span /><span /><span /></div><div><strong><Moon size={14} /> 다크</strong><span>눈이 편안한 어두운 테마</span></div>{settings.theme === "dark" && <Check size={15} className="theme-check" />}</button>
              <button className={`theme-option ${settings.theme === "light" ? "selected" : ""}`} onClick={() => changeSetting("theme", "light")}><div className="theme-preview theme-preview-light"><span /><span /><span /></div><div><strong><Sun size={14} /> 라이트</strong><span>밝고 선명한 테마</span></div>{settings.theme === "light" && <Check size={15} className="theme-check" />}</button>
            </div>
          </section>

          <section className="panel settings-card">
            <div className="settings-section-header"><div className="settings-section-icon cyan-setting"><WandSparkles size={17} /></div><div><h3>환경 설정</h3><p>사용 경험을 세부 조정합니다.</p></div></div>
            <SettingToggle icon={<Bell size={16} />} title="활동 알림" description="상단 메뉴에 최근 작업 알림을 표시합니다." checked={settings.notifications} onChange={(value) => changeSetting("notifications", value)} />
            <SettingToggle icon={<Sparkles size={16} />} title="화면 애니메이션" description="부드러운 움직임과 페이지 전환 효과를 사용합니다." checked={settings.animations} onChange={(value) => changeSetting("animations", value)} />
          </section>

          <section className="panel settings-card provider-settings">
            <div className="settings-section-header"><div className="settings-section-icon purple-setting"><Bot size={17} /></div><div><h3>AI 제공자 연결</h3><p>Gemini와 OpenAI를 서버를 통해 안전하게 연결합니다.</p></div></div>
            <div className="provider-status-grid">
              <ProviderStatusCard
                name="Gemini"
                model={providerAvailability?.gemini.model}
                available={providerAvailability?.gemini.available ?? false}
                checking={!providerAvailability && !providerStatusError}
                error={providerStatusError}
              />
              <ProviderStatusCard
                name="OpenAI"
                model={providerAvailability?.openai.model}
                available={providerAvailability?.openai.available ?? false}
                checking={!providerAvailability && !providerStatusError}
                error={providerStatusError}
              />
            </div>
            {staticPreview ? (
              <div className="provider-setup provider-static-note">
                <div className="provider-setup-title"><KeyRound size={14} /> 정적 미리보기 안내</div>
                <p>GitHub Pages에는 API 서버가 포함되지 않아 로컬 데모 모드로만 동작합니다. Gemini와 OpenAI를 사용하려면 프로젝트를 내려받아 API 서버와 함께 실행하세요.</p>
              </div>
            ) : (
              <div className="provider-setup">
                <div className="provider-setup-title"><KeyRound size={14} /> API 키 설정 방법</div>
                <p>프로젝트 루트의 <code>.env.example</code>을 <code>.env</code>로 복사한 뒤, 아래 키를 입력하고 서버를 다시 시작하세요.</p>
                <pre><code>GEMINI_API_KEY=내_Gemini_API_키{"\n"}OPENAI_API_KEY=내_OpenAI_API_키</code></pre>
                <small>키는 서버에서만 사용됩니다. 프런트엔드 코드에 넣거나 저장소에 올리지 마세요.</small>
              </div>
            )}
          </section>
        </div>
        <aside className="settings-side-column">
          <section className="panel data-card">
            <div className="settings-section-header"><div className="settings-section-icon green-setting"><Database size={17} /></div><div><h3>내 데이터</h3><p>브라우저에 저장된 정보를 관리합니다.</p></div></div>
            <div className="data-storage-visual"><span><Database size={18} /></span><div><strong>브라우저 로컬 저장소</strong><small>데이터는 이 기기 밖으로 전송되지 않습니다.</small></div><span className="storage-check"><Check size={13} /></span></div>
            <div className="data-list"><span>대화 기록</span><i>저장됨</i><span>활동 기록</span><i>저장됨</i><span>프로필 및 환경 설정</span><i>저장됨</i></div>
            <div className="settings-divider" />
            <button className="data-action" onClick={() => setConfirmReset("demo")}><span className="data-action-icon"><RotateCcw size={15} /></span><span><strong>샘플 데이터 초기화</strong><small>대시보드 샘플 데이터를 복원합니다.</small></span><ChevronDown size={14} className="action-chevron" /></button>
            <button className="data-action destructive-action" onClick={() => setConfirmReset("all")}><span className="data-action-icon"><Trash2 size={15} /></span><span><strong>모든 로컬 데이터 삭제</strong><small>AETHER에 저장된 데이터를 모두 삭제합니다.</small></span><ChevronDown size={14} className="action-chevron" /></button>
          </section>
          <div className="settings-note"><ShieldCheck size={15} /><span><strong>개인정보를 소중하게 생각합니다.</strong><br />AETHER는 브라우저에서 동작하며 계정이나 서버 연결이 필요하지 않습니다.</span></div>
        </aside>
      </div>

      <Modal open={!!confirmReset} onClose={() => setConfirmReset(null)} title={confirmReset === "demo" ? "샘플 데이터를 복원할까요?" : "모든 로컬 데이터를 삭제할까요?"} description={confirmReset === "demo" ? "기본 샘플 이벤트, 사용량 패턴, 환영 대화를 복원합니다. 내 활동과 설정은 유지됩니다." : "브라우저에 저장된 대화, 활동, 사용량, 환경 설정이 모두 삭제됩니다."}>
        <div className="confirm-actions"><Button variant="ghost" onClick={() => setConfirmReset(null)}>취소</Button><Button variant="danger" icon={<Trash2 size={15} />} onClick={confirmDataReset}>{confirmReset === "demo" ? "샘플 데이터 복원" : "모든 데이터 삭제"}</Button></div>
      </Modal>
    </div>
  );
}

function SettingToggle({ icon, title, description, checked, onChange }: { icon: React.ReactNode; title: string; description: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <div className="setting-toggle-row"><span className="toggle-setting-icon">{icon}</span><span className="setting-toggle-copy"><strong>{title}</strong><small>{description}</small></span><button className={`toggle-switch ${checked ? "on" : ""}`} role="switch" aria-checked={checked} aria-label={title} onClick={() => onChange(!checked)}><i /></button></div>;
}

function ProviderStatusCard({ name, model, available, checking, error }: { name: string; model?: string; available: boolean; checking: boolean; error: boolean }) {
  const status = checking ? "확인 중" : error ? "서버 연결 안 됨" : available ? "키 설정됨" : "API 키 미설정";
  return (
    <div className="provider-status-card">
      <div className="provider-status-brand"><span className="provider-brand-icon"><Bot size={15} /></span><strong>{name}</strong><span className={`provider-status-pill ${available ? "provider-ready" : "provider-missing"}`}><i />{status}</span></div>
      <small>{model ? `모델: ${model}` : "모델 정보를 불러올 수 없습니다."}</small>
      {!available && !checking && <span className="provider-status-hint">{error ? "API 서버 실행 여부를 확인하세요." : "서버 환경 변수에 API 키를 설정하세요."}</span>}
    </div>
  );
}

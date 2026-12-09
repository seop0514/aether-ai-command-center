import type { ReactNode } from "react";
import { MainLayout } from "./components/layout/MainLayout";
import { Analytics } from "./pages/Analytics";
import { Assistant } from "./pages/Assistant";
import { ActivityLogs } from "./pages/ActivityLogs";
import { Overview } from "./pages/Overview";
import { Settings } from "./pages/Settings";
import { useAppStore } from "./store/appStore";
import type { PageId } from "./types";

export default function App() {
  const currentPage = useAppStore((state) => state.currentPage);
  const setCurrentPage = useAppStore((state) => state.setCurrentPage);
  const page = {
    overview: <Overview onNavigate={setCurrentPage} />,
    assistant: <Assistant />,
    activity: <ActivityLogs />,
    analytics: <Analytics />,
    settings: <Settings />,
  } satisfies Record<PageId, ReactNode>;

  return <MainLayout>{page[currentPage]}</MainLayout>;
}

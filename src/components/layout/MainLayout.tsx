import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { SearchModal } from "../common/SearchModal";
import { Toast } from "../common/Toast";
import { useAppStore } from "../../store/appStore";

interface Props { children: ReactNode }

export function MainLayout({ children }: Props) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentPage = useAppStore((state) => state.currentPage);
  const animations = useAppStore((state) => state.settings.animations);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = useAppStore.getState().settings.theme;
  }, []);

  return (
    <div className="app-shell">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="app-main">
        <Topbar onOpenSearch={() => setSearchOpen(true)} onOpenSidebar={() => setMobileOpen(true)} />
        <main className="page-container">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              className="page-motion"
              initial={animations ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={animations ? { opacity: 0, y: -5 } : undefined}
              transition={{ duration: 0.22 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <Toast />
    </div>
  );
}

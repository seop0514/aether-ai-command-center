import { AnimatePresence, motion } from "framer-motion";
import { Check, Info, X, XCircle } from "lucide-react";
import { useEffect } from "react";
import { useAppStore } from "../../store/appStore";

export function Toast() {
  const toast = useAppStore((state) => state.toast);
  const dismissToast = useAppStore((state) => state.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(dismissToast, 3400);
    return () => window.clearTimeout(timer);
  }, [toast, dismissToast]);

  const Icon = toast?.tone === "error" ? XCircle : toast?.tone === "info" ? Info : Check;
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          className={`toast toast-${toast.tone}`}
          initial={{ opacity: 0, y: 14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10 }}
        >
          <Icon size={17} />
          <span>{toast.message}</span>
          <button onClick={dismissToast} aria-label="알림 닫기"><X size={15} /></button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

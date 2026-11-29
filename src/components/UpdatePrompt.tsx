import { useRegisterSW } from 'virtual:pwa-register/react';

export default function UpdatePrompt() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh) return null;

  return (
    <div className="fixed top-4 left-4 right-4 z-50 mx-auto max-w-[688px] snackbar-enter">
      <div className="flex items-center justify-between px-4 py-3 rounded-lg bg-text dark:bg-[#E8E6DC] text-surface dark:text-dark-base text-sm shadow-sm">
        <span>Update available</span>
        <button
          type="button"
          onClick={() => updateServiceWorker(true)}
          className="text-accent font-medium hover:underline focus:outline-none"
        >
          Refresh
        </button>
      </div>
    </div>
  );
}

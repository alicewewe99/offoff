import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-2xl toad-yellow px-4 py-2 text-xs md:text-sm font-black text-black retro-border whitespace-nowrap">
      <WifiOff className="w-4 h-4 text-red-600 shrink-0" />
      <span>離線模式中 — 已啟用快取，仍可正常填寫與複製假單 🍄</span>
    </div>
  );
};

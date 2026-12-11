import React, { useState } from 'react';
import { Download, Smartphone, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  onPlaySound?: (type: 'coin' | 'pop') => void;
  variant?: 'topbar' | 'banner';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  onPlaySound,
  variant = 'topbar',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    onPlaySound?.('coin');
    await install();
  };

  if (isInstallable) {
    if (variant === 'banner') {
      return (
        <button
          onClick={handleInstallClick}
          className="w-full toad-yellow text-black text-base font-black py-3 px-4 rounded-2xl btn-touch retro-border flex items-center justify-center gap-2 hover:bg-yellow-400"
        >
          <Download className="w-5 h-5" />
          <span>安裝 DHGD 請假 App 到手機桌面 🍄</span>
        </button>
      );
    }

    return (
      <button
        onClick={handleInstallClick}
        title="安裝 App 到桌面"
        className="toad-yellow text-black px-2.5 py-1.5 rounded-xl toad-card-border btn-touch flex items-center gap-1.5 hover:bg-yellow-400 text-xs font-black"
      >
        <Download className="w-4 h-4" />
        <span>安裝 App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        {variant === 'banner' ? (
          <button
            onClick={() => {
              onPlaySound?.('coin');
              setShowIOSGuide(true);
            }}
            className="w-full toad-yellow text-black text-base font-black py-3 px-4 rounded-2xl btn-touch retro-border flex items-center justify-center gap-2 hover:bg-yellow-400"
          >
            <Smartphone className="w-5 h-5" />
            <span>加入 iPhone / iPad 主畫面 (PWA) 🍄</span>
          </button>
        ) : (
          <button
            onClick={() => {
              onPlaySound?.('coin');
              setShowIOSGuide(true);
            }}
            title="加入 iPhone / iPad 主畫面"
            className="toad-yellow text-black px-2.5 py-1.5 rounded-xl toad-card-border btn-touch flex items-center gap-1.5 hover:bg-yellow-400 text-xs font-black"
          >
            <Smartphone className="w-4 h-4" />
            <span>安裝 App</span>
          </button>
        )}

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 relative retro-border text-center">
              <button
                onClick={() => {
                  onPlaySound?.('pop');
                  setShowIOSGuide(false);
                }}
                className="absolute top-4 right-4 p-1.5 text-black hover:bg-gray-100 rounded-xl"
              >
                <X className="w-6 h-6" />
              </button>

              <img
                src="/wand-apple-touch-icon.png"
                alt="DHGD請假系統"
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-2xl border-4 border-black shadow-[4px_4px_0_#000] mx-auto mb-3"
              />
              <h3 className="text-xl font-black text-black mb-1">
                安裝到 iPhone / iPad 主畫面
              </h3>
              <p className="text-xs font-bold text-gray-500 mb-4">
                安裝後可像原生 App 一樣全螢幕與離線開啟
              </p>

              <div className="bg-[#FFFDF0] p-4 rounded-2xl border-2 border-black text-left text-sm font-bold text-gray-800 space-y-3">
                <div className="flex items-start gap-2.5">
                  <span className="toad-red text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 border-2 border-black">
                    1
                  </span>
                  <div className="flex items-center gap-1 flex-wrap">
                    點擊 Safari 底部工具列的 <Share className="w-4 h-4 inline text-blue-600" /> <strong>「分享」</strong> 按鈕。
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="toad-blue text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 border-2 border-black">
                    2
                  </span>
                  <div className="flex items-center gap-1 flex-wrap">
                    向下滑動並點選 <PlusSquare className="w-4 h-4 inline text-gray-800" /> <strong>「加入主畫面」</strong>。
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="toad-yellow text-black w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 border-2 border-black">
                    3
                  </span>
                  <div>
                    點擊右上角 <strong>「新增」</strong>，可愛花栗鼠圖標就會出現在桌面囉！🐿️
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  onPlaySound?.('pop');
                  setShowIOSGuide(false);
                }}
                className="mt-4 w-full toad-yellow text-black py-3 rounded-2xl text-base font-black btn-touch retro-border hover:bg-yellow-400"
              >
                我知道了 🍄
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

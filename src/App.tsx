import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Volume2, 
  VolumeX, 
  Share2, 
  Copy, 
  X, 
  RotateCcw, 
  History, 
  Check, 
  Download,
  Smartphone,
  Plus,
  Trash2
} from 'lucide-react';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

interface LeaveCase {
  id: string;
  name: string;
  reason: string;
  customReason: string;
}

interface TransportItem {
  id: string;
  status: string;
  customStatus: string;
  name: string;
}

interface NoteItem {
  id: string;
  text: string;
  name: string;
}

const CASE_REASON_OPTIONS = [
  '整天請假',
  '下午上課',
  '上午上課',
  '門診',
  '手動輸入',
] as const;

interface HistoryItem {
  id: string;
  time: string;
  dates: string;
  name: string;
  content: string;
}

export default function App() {
  // Web Audio API 8-Bit Chiptune Sound Synthesizer
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return localStorage.getItem('toad_sound_enabled') !== 'false';
  });

  const initAudio = () => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          audioCtxRef.current = new AudioCtx();
        }
      }
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
    } catch (e) {
      console.log('Audio init error:', e);
    }
  };

  useEffect(() => {
    const handleFirstGesture = () => {
      initAudio();
    };
    window.addEventListener('touchstart', handleFirstGesture, { once: true });
    window.addEventListener('click', handleFirstGesture, { once: true });
    return () => {
      window.removeEventListener('touchstart', handleFirstGesture);
      window.removeEventListener('click', handleFirstGesture);
    };
  }, []);

  const playSound = (type: 'powerup' | 'toadJump' | 'win' | 'pop' | 'error' | 'coin') => {
    if (!soundEnabled) return;
    try {
      initAudio();
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      const now = ctx.currentTime;

      if (type === 'powerup') {
        // 吃超級蘑菇變大音效
        const freqs = [330, 392, 659, 523, 587, 784];
        freqs.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(f, now + i * 0.05);
          gain.gain.setValueAtTime(0.1, now + i * 0.05);
          gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.05 + 0.08);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.05);
          osc.stop(now + i * 0.05 + 0.08);
        });
      } else if (type === 'toadJump') {
        // 奇諾比奧可愛跳躍聲
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === 'win') {
        // 蘑菇王國勝利音階
        const notes = [523.25, 659.25, 783.99, 1046.50, 880, 1046.50];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(freq, now + idx * 0.07);
          gain.gain.setValueAtTime(0.12, now + idx * 0.07);
          gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.07 + 0.09);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.07);
          osc.stop(now + idx * 0.07 + 0.09);
        });
      } else if (type === 'pop') {
        // 輕微按鍵音
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(500, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.04);
      } else if (type === 'coin') {
        // 經典金幣音效
        const freqs = [987.77, 1318.51];
        freqs.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + i * 0.08);
          gain.gain.setValueAtTime(0.12, now + i * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.08 + 0.25);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.08);
          osc.stop(now + i * 0.08 + 0.25);
        });
      } else if (type === 'error') {
        // 警告撞擊音效
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.setValueAtTime(90, now + 0.1);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
      }
    } catch (e) {
      console.log('Audio play error:', e);
    }
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    localStorage.setItem('toad_sound_enabled', String(next));
    if (next) playSound('coin');
  };

  // Date utilities
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];

  const getFormattedDate = (offsetDays = 0) => {
    const target = new Date();
    target.setDate(target.getDate() + offsetDays);
    const y = target.getFullYear();
    const m = String(target.getMonth() + 1).padStart(2, '0');
    const d = String(target.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const formatDateDisplay = (dateStr: string) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    return `${d.getMonth() + 1}/${d.getDate()}（${weekdays[d.getDay()]}）`;
  };

  // Form states
  const [dateInput, setDateInput] = useState<string>(getFormattedDate(0));
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [rememberName, setRememberName] = useState<boolean>(() => localStorage.getItem('toad_remember_name') === 'true');
  const [leaveCases, setLeaveCases] = useState<LeaveCase[]>(() => [
    {
      id: 'case-initial',
      name: localStorage.getItem('toad_remember_name') === 'true' ? (localStorage.getItem('toad_elder_name') || '') : '',
      reason: '',
      customReason: '',
    },
  ]);

  const [transportItems, setTransportItems] = useState<TransportItem[]>(() => [
    {
      id: 'transport-initial',
      status: '',
      customStatus: '',
      name: '',
    },
  ]);

  const [reason, setReason] = useState<string>('');
  const [otherReason, setOtherReason] = useState<string>('');
  const [reasonName, setReasonName] = useState<string>('');

  const [food, setFood] = useState<string>('');
  const [otherFood, setOtherFood] = useState<string>('');
  const [foodName, setFoodName] = useState<string>('');

  const [noteItems, setNoteItems] = useState<NoteItem[]>(() => [
    {
      id: 'note-initial',
      text: '',
      name: '',
    },
  ]);

  // UI state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [showResultModal, setShowResultModal] = useState<boolean>(false);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [showIconModal, setShowIconModal] = useState<boolean>(false);

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const stored = localStorage.getItem('toad_leave_history');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Remember first case name
  const firstCaseName = leaveCases[0]?.name || '';
  useEffect(() => {
    if (rememberName) {
      localStorage.setItem('toad_elder_name', firstCaseName);
      localStorage.setItem('toad_remember_name', 'true');
    } else {
      localStorage.removeItem('toad_elder_name');
      localStorage.setItem('toad_remember_name', 'false');
    }
  }, [firstCaseName, rememberName]);

  const addLeaveCase = () => {
    playSound('powerup');
    setLeaveCases(prev => [
      ...prev,
      {
        id: `case-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: '',
        reason: '',
        customReason: '',
      },
    ]);
  };

  const updateLeaveCase = (id: string, patch: Partial<LeaveCase>) => {
    setLeaveCases(prev => prev.map(item => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removeLeaveCase = (id: string) => {
    playSound('pop');
    setLeaveCases(prev => {
      if (prev.length <= 1) {
        return [{ id: prev[0].id, name: '', reason: '', customReason: '' }];
      }
      return prev.filter(item => item.id !== id);
    });
  };

  const addTransportItem = () => {
    playSound('powerup');
    setTransportItems(prev => [
      ...prev,
      {
        id: `transport-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        status: '',
        customStatus: '',
        name: '',
      },
    ]);
  };

  const updateTransportItem = (id: string, patch: Partial<TransportItem>) => {
    setTransportItems(prev => prev.map(item => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removeTransportItem = (id: string) => {
    playSound('pop');
    setTransportItems(prev => {
      if (prev.length <= 1) {
        return [{ id: prev[0].id, status: '', customStatus: '', name: '' }];
      }
      return prev.filter(item => item.id !== id);
    });
  };

  const addNoteItem = () => {
    playSound('powerup');
    setNoteItems(prev => [
      ...prev,
      {
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: '',
        name: '',
      },
    ]);
  };

  const updateNoteItem = (id: string, patch: Partial<NoteItem>) => {
    setNoteItems(prev => prev.map(item => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removeNoteItem = (id: string) => {
    playSound('pop');
    setNoteItems(prev => {
      if (prev.length <= 1) {
        return [{ id: prev[0].id, text: '', name: '' }];
      }
      return prev.filter(item => item.id !== id);
    });
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 1800);
  };

  const showAlert = (msg: string) => {
    setAlertMessage(msg);
    setTimeout(() => setAlertMessage(null), 2500);
  };

  // Add date
  const addDate = (targetVal?: string) => {
    const val = targetVal || dateInput;
    if (!val) return;
    if (selectedDates.includes(val)) {
      playSound('error');
      showAlert('這個日期已經加過了唷！🍄');
      return;
    }
    const updated = [...selectedDates, val].sort();
    setSelectedDates(updated);
    playSound('powerup');
  };

  const removeDate = (dateToRemove: string) => {
    playSound('pop');
    setSelectedDates(prev => prev.filter(d => d !== dateToRemove));
  };

  const setQuickDate = (offset: number) => {
    playSound('pop');
    const targetStr = getFormattedDate(offset);
    setDateInput(targetStr);
    addDate(targetStr);
  };

  // Presets
  const applyPreset = (type: 'all_day' | 'morning' | 'afternoon') => {
    playSound('coin');
    if (type === 'all_day') {
      setTransportItems(prev => prev.map((item, idx) => idx === 0 ? { ...item, status: '整天不用載 🚫', customStatus: '' } : item));
      setFood('不吃午餐 ❌');
      if (!reason) setReason('想休息 🏠');
      showToast('已套用【整天請假】設定 💤');
    } else if (type === 'morning') {
      setTransportItems(prev => prev.map((item, idx) => idx === 0 ? { ...item, status: '早上不用載 ☀️', customStatus: '' } : item));
      setFood('不吃午餐 ❌');
      showToast('已套用【上午請假】設定 ☀️');
    } else if (type === 'afternoon') {
      setTransportItems(prev => prev.map((item, idx) => idx === 0 ? { ...item, status: '下午不用載 🌅', customStatus: '' } : item));
      setFood('吃午餐 🍚');
      showToast('已套用【下午請假】設定 🌅');
    }
  };

  const clearForm = () => {
    playSound('pop');
    setSelectedDates([]);
    setLeaveCases([
      {
        id: `case-${Date.now()}`,
        name: rememberName ? (leaveCases[0]?.name || '') : '',
        reason: '',
        customReason: '',
      },
    ]);
    setTransportItems([
      {
        id: `transport-${Date.now()}`,
        status: '',
        customStatus: '',
        name: '',
      },
    ]);
    setReason('');
    setOtherReason('');
    setReasonName('');
    setFood('');
    setOtherFood('');
    setFoodName('');
    setNoteItems([
      {
        id: `note-${Date.now()}`,
        text: '',
        name: '',
      },
    ]);
    showToast('已清空表單 🧹');
  };

  // Live preview message calculation
  const generatedMessage = useMemo(() => {
    const finalReason = reason === '自填' ? otherReason.trim() : reason;
    const finalFood = food === '自填' ? otherFood.trim() : food;

    const formattedDates = selectedDates.length > 0 
      ? selectedDates.map(d => formatDateDisplay(d)).join('、') 
      : '尚未選擇日期';

    let preview = `【長輩請假通知 🍄 ✨ 🌟】\n\n📅 日期：${formattedDates}`;

    const formattedCases = leaveCases
      .map((item) => {
        const trimmedName = item.name.trim();
        const resolvedReason = item.reason === '手動輸入' ? item.customReason.trim() : item.reason;
        if (!trimmedName && !resolvedReason) return null;
        if (trimmedName && resolvedReason) return `${trimmedName}－${resolvedReason}`;
        return trimmedName || resolvedReason;
      })
      .filter((line): line is string => line !== null);

    if (formattedCases.length > 0) {
      preview += `\n👤 請假個案：\n${formattedCases.map((line, idx) => `${idx + 1}. ${line}`).join('\n')}`;
    }

    const formattedTransports = transportItems
      .map((item) => {
        const resolvedStatus = item.status === '自填' ? item.customStatus.trim() : item.status;
        const trimmedName = item.name.trim();
        if (!resolvedStatus && !trimmedName) return null;
        if (resolvedStatus && trimmedName) return `${resolvedStatus}（${trimmedName}）`;
        return resolvedStatus || trimmedName;
      })
      .filter((line): line is string => line !== null);

    if (formattedTransports.length > 0) {
      preview += `\n🚐 交通車：\n${formattedTransports.map((line, idx) => `${idx + 1}. ${line}`).join('\n')}`;
    }

    if (finalReason) {
      preview += `\n📝 原因：${finalReason}`;
      if (reasonName.trim()) preview += `（${reasonName.trim()}）`;
    }
    if (finalFood) {
      preview += `\n🍱 伙食：${finalFood}`;
      if (foodName.trim()) preview += `（${foodName.trim()}）`;
    }

    const formattedNotes = noteItems
      .map((item) => {
        const trimmedText = item.text.trim();
        const trimmedName = item.name.trim();
        if (!trimmedText) return null;
        return trimmedName ? `${trimmedText}（${trimmedName}）` : trimmedText;
      })
      .filter((line): line is string => line !== null);

    if (formattedNotes.length > 0) {
      preview += `\n📌 備註：\n${formattedNotes.map((line, idx) => `${idx + 1}. ${line}`).join('\n')}`;
    }

    return preview;
  }, [
    selectedDates, 
    leaveCases, 
    transportItems, 
    reason, 
    otherReason, 
    reasonName, 
    food, 
    otherFood, 
    foodName, 
    noteItems
  ]);

  const handleGenerate = () => {
    if (selectedDates.length === 0) {
      playSound('error');
      showAlert('別忘了先選日期並點「加入」喔！🪙');
      return;
    }

    const incompleteCaseIndex = leaveCases.findIndex(
      (item) => item.reason === '手動輸入' && !item.customReason.trim()
    );
    if (incompleteCaseIndex !== -1) {
      playSound('error');
      showAlert(`第 ${incompleteCaseIndex + 1} 位個案請手動輸入請假原因！📝`);
      return;
    }

    const incompleteTransportIndex = transportItems.findIndex(
      (item) => item.status === '自填' && !item.customStatus.trim()
    );
    if (incompleteTransportIndex !== -1) {
      playSound('error');
      showAlert(`第 ${incompleteTransportIndex + 1} 筆交通車請寫下自訂的交通需求！🚐`);
      return;
    }
    if (reason === '自填' && !otherReason.trim()) {
      playSound('error');
      showAlert('請寫下自訂的請假原因！📝');
      return;
    }
    if (food === '自填' && !otherFood.trim()) {
      playSound('error');
      showAlert('請寫下自訂的伙食需求！🍱');
      return;
    }

    playSound('win');
    setShowResultModal(true);

    const caseNames = leaveCases.map((item) => item.name.trim()).filter(Boolean);

    // Save to history
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      time: new Date().toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      dates: selectedDates.map(d => formatDateDisplay(d)).join('、'),
      name: caseNames.length > 0 ? caseNames.join('、') : '長輩',
      content: generatedMessage
    };
    const nextHistory = [newItem, ...history.slice(0, 9)];
    setHistory(nextHistory);
    localStorage.setItem('toad_leave_history', JSON.stringify(nextHistory));
  };

  const copyToClipboard = async (text: string, autoCloseModal = false) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      playSound('win');
      showToast('成功複製！ 🌟');
      if (autoCloseModal) {
        setTimeout(() => setShowResultModal(false), 1200);
      }
    } catch (e) {
      console.error(e);
      showToast('已複製！請直接在對話框貼上');
    }
  };

  const shareToApp = async () => {
    playSound('win');
    if (navigator.share) {
      try {
        await navigator.share({
          text: generatedMessage
        });
      } catch {
        // User closed native share
      }
    } else {
      copyToClipboard(generatedMessage);
      showToast('已為您複製文字囉！🌟 可直接貼到 LINE');
    }
  };

  const lineShareUrl = `https://line.me/R/msg/text/?${encodeURIComponent(generatedMessage)}`;

  return (
    <div className="min-h-screen py-3 md:py-8 px-3 md:px-8 select-none">
      {/* Toast Notice */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 toad-yellow text-black px-6 py-3 rounded-2xl text-lg font-black z-50 retro-border shadow-xl text-center flex items-center gap-2 animate-bounce">
          <span>🌟</span> {toastMessage}
        </div>
      )}

      {/* Alert Banner */}
      {alertMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 toad-red text-white px-6 py-4 rounded-2xl text-lg md:text-xl z-50 shadow-2xl font-black text-center w-80 retro-border">
          {alertMessage}
        </div>
      )}

      {/* Main Card Container */}
      <div className="max-w-md mx-auto relative pb-10">
        
        {/* Top Kingdom Bar */}
        <div className="flex justify-between items-center mb-2 px-1 gap-1.5 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="toad-yellow text-black font-extrabold px-2.5 py-1 rounded-lg retro-border text-xs flex items-center gap-1">
              🍄 TOAD
            </span>
            <span className="toad-blue text-white font-extrabold px-2.5 py-1 rounded-lg retro-border text-xs flex items-center gap-1">
              🌟 1-1
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <PWAInstallButton
              variant="topbar"
              onPlaySound={(type) => playSound(type)}
            />
            <button
              onClick={() => {
                playSound('coin');
                setShowIconModal(true);
              }}
              title="查看花栗鼠桌面圖標"
              className="bg-white text-black px-2.5 py-1.5 rounded-xl toad-card-border btn-touch flex items-center gap-1.5 hover:bg-yellow-50 text-xs font-black shadow-xs"
            >
              <img src="/wand-icon.jpg" alt="Icon" referrerPolicy="no-referrer" className="w-5 h-5 rounded-full object-cover border border-black" />
              <span>桌面圖標</span>
            </button>
            <button
              onClick={() => {
                playSound('pop');
                setShowHistoryModal(true);
              }}
              title="歷史請假紀錄"
              className="bg-white text-black p-2 rounded-xl toad-card-border btn-touch flex items-center justify-center hover:bg-yellow-50"
            >
              <History className="w-5 h-5 text-gray-800" />
            </button>
            <button
              onClick={toggleSound}
              title={soundEnabled ? '音效開啟' : '靜音'}
              className="bg-white text-black p-2 rounded-xl toad-card-border btn-touch flex items-center justify-center hover:bg-yellow-50"
            >
              {soundEnabled ? (
                <Volume2 className="w-5 h-5 text-emerald-600" />
              ) : (
                <VolumeX className="w-5 h-5 text-red-500" />
              )}
            </button>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl retro-border overflow-hidden relative">
          
          {/* Header Banner */}
          <div className="toad-red mushroom-dots p-6 text-white text-center relative border-b-4 border-black">
            <div className="absolute top-2 left-3 text-3xl animate-bounce">🍄</div>
            <div className="absolute top-2 right-3 text-3xl animate-bounce">✨</div>
            
            <div className="bg-black/40 backdrop-blur-sm p-3 rounded-2xl border-2 border-white inline-block w-full">
              {/* Cute Chipmunk Mascot Icon */}
              <div className="flex justify-center mb-2">
                <button
                  type="button"
                  onClick={() => {
                    playSound('powerup');
                    setShowIconModal(true);
                  }}
                  className="relative group cursor-pointer inline-block"
                  title="點擊查看/下載可愛花栗鼠桌面圖標 🐿️"
                >
                  <img 
                    src="/wand-icon.jpg" 
                    alt="可愛卡通花栗鼠拿著仙女棒" 
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 md:w-24 md:h-24 rounded-full border-4 border-black shadow-[4px_4px_0_#000] bg-white object-cover transform transition-transform group-hover:scale-105 active:scale-95 ring-4 ring-yellow-300"
                  />
                  <span className="absolute -bottom-1 -right-1 bg-yellow-400 text-black text-xs font-black px-2 py-0.5 rounded-full border-2 border-black shadow-sm flex items-center gap-0.5">
                    🐿️ 點擊
                  </span>
                </button>
              </div>

              <h1 className="text-2xl md:text-3xl font-black text-white drop-shadow-[2px_2px_0_#000] flex items-center justify-center gap-2 tracking-wide">
                🍄 DHGD請假系統 🍄
              </h1>
              <p className="mt-1 text-yellow-300 text-sm md:text-base font-extrabold drop-shadow-[1px_1px_0_#000]">
                「Thank you Mario! 讓DHGD請假系統幫長輩請假吧！」
              </p>
            </div>
          </div>

          {/* Quick Presets Bar */}
          <div className="bg-[#FFFDF0] px-4 py-2 border-b-4 border-black flex items-center gap-2 overflow-x-auto">
            <span className="text-xs font-black text-gray-700 shrink-0">⚡ 快速代入：</span>
            <button
              onClick={() => applyPreset('all_day')}
              className="bg-red-100 text-red-700 hover:bg-red-200 border-2 border-black px-2.5 py-1 rounded-xl text-xs font-black btn-touch shrink-0"
            >
              💤 一鍵全假
            </button>
            <button
              onClick={() => applyPreset('morning')}
              className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 border-2 border-black px-2.5 py-1 rounded-xl text-xs font-black btn-touch shrink-0"
            >
              ☀️ 上午請假
            </button>
            <button
              onClick={() => applyPreset('afternoon')}
              className="bg-blue-100 text-blue-800 hover:bg-blue-200 border-2 border-black px-2.5 py-1 rounded-xl text-xs font-black btn-touch shrink-0"
            >
              🌅 下午請假
            </button>
            <button
              onClick={clearForm}
              title="重設表單"
              className="ml-auto bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-black px-2 py-1 rounded-xl text-xs font-black btn-touch shrink-0 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> 清空
            </button>
          </div>

          {/* Form Content */}
          <div className="p-4 md:p-6 space-y-5 bg-[#FAF9F5]">
            
            {/* 1. 選擇日期 */}
            <div className="bg-[#FFF5F5] p-4 rounded-2xl toad-card-border">
              <label className="block text-xl md:text-2xl font-black text-black mb-2 flex items-center gap-1">
                📅 第一步：選擇請假日期 🍄
              </label>
              <div className="flex gap-2 mb-2">
                <input 
                  type="date" 
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="flex-1 input-large border-2 border-black rounded-2xl focus:outline-none font-black text-black bg-white"
                />
                <button 
                  onClick={() => addDate()} 
                  className="toad-yellow text-black px-5 rounded-2xl font-black text-lg md:text-xl btn-touch toad-card-border hover:bg-yellow-400"
                >
                  加入 🪙
                </button>
              </div>

              {/* 快捷按鈕 */}
              <div className="flex gap-2 mb-2">
                <button 
                  onClick={() => setQuickDate(0)} 
                  className="bg-white text-red-600 border-2 border-black font-extrabold px-3 py-1 rounded-xl text-sm btn-touch hover:bg-red-50"
                >
                  帶入今天 ☀️
                </button>
                <button 
                  onClick={() => setQuickDate(1)} 
                  className="bg-white text-red-600 border-2 border-black font-extrabold px-3 py-1 rounded-xl text-sm btn-touch hover:bg-red-50"
                >
                  帶入明天 🌅
                </button>
              </div>

              {/* 日期清單 */}
              <div className="mt-2 flex flex-wrap min-h-[50px] bg-white p-2 rounded-xl border-2 border-dashed border-black items-center">
                {selectedDates.length === 0 ? (
                  <span className="text-gray-400 p-2 font-bold">🍄 尚未加入請假日期喔！</span>
                ) : (
                  selectedDates.map((date) => (
                    <span key={date} className="mushroom-tag">
                      {formatDateDisplay(date)}
                      <button 
                        onClick={() => removeDate(date)} 
                        className="ml-2 text-red-600 font-black hover:text-red-800 focus:outline-none cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* 2. 請假個案（可條列新增） */}
            <div className="bg-[#F0F7FF] p-4 rounded-2xl toad-card-border">
              <div className="flex items-center justify-between mb-3 gap-2">
                <label className="block text-xl md:text-2xl font-black text-black flex items-center gap-1 flex-wrap">
                  👤 第二步：請假個案 <span className="text-xs md:text-sm font-bold text-gray-500">（可條列新增）</span>
                </label>
                <label className="flex items-center gap-1 text-xs font-bold text-gray-700 cursor-pointer bg-white px-2 py-1 rounded-lg border border-black shrink-0">
                  <input
                    type="checkbox"
                    checked={rememberName}
                    onChange={(e) => {
                      playSound('pop');
                      setRememberName(e.target.checked);
                    }}
                    className="accent-blue-600 w-4 h-4"
                  />
                  <span>記住首位</span>
                </label>
              </div>

              <div className="space-y-3">
                {leaveCases.map((item, index) => (
                  <div
                    key={item.id}
                    className="bg-white p-3.5 rounded-2xl border-2 border-black shadow-[3px_3px_0px_#0055B8] space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="toad-blue text-white text-xs font-black px-2.5 py-0.5 rounded-full border-2 border-black">
                        個案 {index + 1}
                      </span>
                      {(leaveCases.length > 1 || item.name || item.reason || item.customReason) && (
                        <button
                          type="button"
                          onClick={() => removeLeaveCase(item.id)}
                          title={leaveCases.length > 1 ? '刪除此個案' : '清除此筆'}
                          className="text-red-600 hover:bg-red-50 px-2 py-0.5 rounded-lg border border-red-300 text-xs font-black flex items-center gap-1 btn-touch"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{leaveCases.length > 1 ? '刪除' : '清除'}</span>
                        </button>
                      )}
                    </div>

                    <div>
                      <span className="block text-sm font-black text-gray-800 mb-1">
                        個案姓名
                      </span>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => {
                          playSound('pop');
                          updateLeaveCase(item.id, { name: e.target.value });
                        }}
                        placeholder="請輸入名字（例如：王大明）"
                        className="w-full input-large border-2 border-black rounded-xl focus:outline-none font-black text-black bg-[#FAF9F5] focus:bg-white"
                      />
                    </div>

                    <div>
                      <span className="block text-sm font-black text-gray-800 mb-1.5">
                        請假原因
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {CASE_REASON_OPTIONS.map((option) => {
                          const isSelected = item.reason === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => {
                                playSound('toadJump');
                                updateLeaveCase(item.id, {
                                  reason: isSelected ? '' : option,
                                  customReason: option === '手動輸入' && !isSelected ? item.customReason : '',
                                });
                              }}
                              className={`px-3 py-2 rounded-xl border-2 border-black text-sm md:text-base font-black btn-touch ${
                                isSelected
                                  ? 'toad-yellow text-black shadow-[2px_2px_0px_#000]'
                                  : 'bg-[#FAF9F5] text-gray-800 hover:bg-yellow-50'
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>

                      {item.reason === '手動輸入' && (
                        <input
                          type="text"
                          value={item.customReason}
                          onChange={(e) => {
                            playSound('pop');
                            updateLeaveCase(item.id, { customReason: e.target.value });
                          }}
                          placeholder="請手動輸入請假原因..."
                          className="mt-2 w-full input-large border-2 border-black rounded-xl focus:outline-none font-black text-black bg-white"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addLeaveCase}
                className="mt-3 w-full toad-yellow text-black text-lg font-black py-3 rounded-2xl btn-touch toad-card-border hover:bg-yellow-400 flex items-center justify-center gap-1.5"
              >
                <Plus className="w-5 h-5 stroke-[3]" />
                <span>新增個案 🪙</span>
              </button>
            </div>

            {/* 3. 交通車（可逐項新增） */}
            <div className="bg-[#F2FDF4] p-4 rounded-2xl toad-card-border">
              <label className="block text-xl md:text-2xl font-black text-black mb-3 flex items-center gap-1 flex-wrap">
                🚐 交通車 <span className="text-xs md:text-sm font-bold text-gray-500">（可逐項新增）</span>：
              </label>

              <div className="space-y-3">
                {transportItems.map((item, index) => (
                  <div
                    key={item.id}
                    className="bg-white p-3.5 rounded-2xl border-2 border-black shadow-[3px_3px_0px_#15803d] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="bg-emerald-600 text-white text-xs font-black px-2.5 py-0.5 rounded-full border-2 border-black">
                        交通車 {index + 1}
                      </span>
                      {(transportItems.length > 1 || item.status || item.customStatus || item.name) && (
                        <button
                          type="button"
                          onClick={() => removeTransportItem(item.id)}
                          title={transportItems.length > 1 ? '刪除此筆交通車' : '清除此筆'}
                          className="text-red-600 hover:bg-red-50 px-2 py-0.5 rounded-lg border border-red-300 text-xs font-black flex items-center gap-1 btn-touch"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{transportItems.length > 1 ? '刪除' : '清除'}</span>
                        </button>
                      )}
                    </div>

                    <select
                      value={item.status}
                      onChange={(e) => {
                        playSound('toadJump');
                        updateTransportItem(item.id, {
                          status: e.target.value,
                          customStatus: e.target.value === '自填' ? item.customStatus : '',
                        });
                      }}
                      className="w-full input-large border-2 border-black rounded-xl focus:outline-none bg-[#FAF9F5] focus:bg-white font-black text-black"
                    >
                      <option value="">-- 不變更 / 不選擇 🍄 --</option>
                      <option value="早上不用載 ☀️">早上不用載 ☀️</option>
                      <option value="下午不用載 🌅">下午不用載 🌅</option>
                      <option value="整天不用載 🚫">整天不用載 🚫</option>
                      <option value="自填">✏️ 想要自己寫內容...</option>
                    </select>

                    {item.status === '自填' && (
                      <input
                        type="text"
                        value={item.customStatus}
                        onChange={(e) => {
                          playSound('pop');
                          updateTransportItem(item.id, { customStatus: e.target.value });
                        }}
                        placeholder="手寫交通車狀況..."
                        className="w-full input-large border-2 border-black rounded-xl focus:outline-none font-black text-black bg-white"
                      />
                    )}

                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => {
                        playSound('pop');
                        updateTransportItem(item.id, { name: e.target.value });
                      }}
                      placeholder="👤 自填此項目姓名（選填）"
                      className="w-full input-large border-2 border-black rounded-xl focus:outline-none font-bold text-black bg-[#FAF9F5] focus:bg-white text-base"
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addTransportItem}
                className="mt-3 w-full toad-yellow text-black text-lg font-black py-3 rounded-2xl btn-touch toad-card-border hover:bg-yellow-400 flex items-center justify-center gap-1.5"
              >
                <Plus className="w-5 h-5 stroke-[3]" />
                <span>新增交通車項目 🪙</span>
              </button>
            </div>

            {/* 5. 請假原因 */}
            <div className="bg-[#FFF0F5] p-4 rounded-2xl toad-card-border">
              <label className="block text-xl md:text-2xl font-black text-black mb-2 flex items-center gap-1">
                📝 請假原因 <span className="text-xs md:text-sm font-bold text-gray-500">（可不選）</span>：
              </label>
              <select 
                value={reason} 
                onChange={(e) => {
                  playSound('toadJump');
                  setReason(e.target.value);
                }}
                className="w-full input-large border-2 border-black rounded-2xl focus:outline-none bg-white font-black text-black mb-2"
              >
                <option value="">-- 不變更 / 不選擇 🍄 --</option>
                <option value="請假 ✋">請假 ✋</option>
                <option value="體檢 🏥">體檢 🏥</option>
                <option value="無人接送 🚗">無人接送 🚗</option>
                <option value="想休息 🏠">想休息 🏠</option>
                <option value="下雨☔休息 ☔">下雨☔休息 ☔</option>
                <option value="太冷休息 ❄️">太冷休息 ❄️</option>
                <option value="自填">✏️ 想要自己寫內容...</option>
              </select>
              {reason === '自填' && (
                <div className="mb-2">
                  <input 
                    type="text" 
                    value={otherReason}
                    onChange={(e) => {
                      playSound('pop');
                      setOtherReason(e.target.value);
                    }}
                    placeholder="手寫原因..." 
                    className="w-full input-large border-2 border-black rounded-2xl focus:outline-none font-black text-black bg-white"
                  />
                </div>
              )}
              <input 
                type="text" 
                value={reasonName}
                onChange={(e) => {
                  playSound('pop');
                  setReasonName(e.target.value);
                }}
                placeholder="👤 自填此項目姓名（選填）" 
                className="w-full input-large border-2 border-black rounded-2xl focus:outline-none font-bold text-black bg-white text-base"
              />
            </div>

            {/* 6. 伙食選項 */}
            <div className="bg-[#FFFDF0] p-4 rounded-2xl toad-card-border">
              <label className="block text-xl md:text-2xl font-black text-black mb-2 flex items-center gap-1">
                🍱 伙食選項 <span className="text-xs md:text-sm font-bold text-gray-500">（可不選）</span>：
              </label>
              <select 
                value={food} 
                onChange={(e) => {
                  playSound('toadJump');
                  setFood(e.target.value);
                }}
                className="w-full input-large border-2 border-black rounded-2xl focus:outline-none bg-white font-black text-black mb-2"
              >
                <option value="">-- 不變更 / 不選擇 🍄 --</option>
                <option value="初一 十五吃素 🥗">初一 十五吃素 🥗</option>
                <option value="吃午餐 🍚">吃午餐 🍚</option>
                <option value="不吃午餐 ❌">不吃午餐 ❌</option>
                <option value="試行吃飯 🥢">試行吃飯 🥢</option>
                <option value="自帶午餐 🍱">自帶午餐 🍱</option>
                <option value="自填">✏️ 想要自己寫內容...</option>
              </select>
              {food === '自填' && (
                <div className="mb-2">
                  <input 
                    type="text" 
                    value={otherFood}
                    onChange={(e) => {
                      playSound('pop');
                      setOtherFood(e.target.value);
                    }}
                    placeholder="手寫伙食需求..." 
                    className="w-full input-large border-2 border-black rounded-2xl focus:outline-none font-black text-black bg-white"
                  />
                </div>
              )}
              <input 
                type="text" 
                value={foodName}
                onChange={(e) => {
                  playSound('pop');
                  setFoodName(e.target.value);
                }}
                placeholder="👤 自填此項目姓名（選填）" 
                className="w-full input-large border-2 border-black rounded-2xl focus:outline-none font-bold text-black bg-white text-base"
              />
            </div>

            {/* 6. 📌 備註說明（可逐項新增） */}
            <div className="bg-[#F8F0FF] p-4 rounded-2xl toad-card-border">
              <label className="block text-xl md:text-2xl font-black text-black mb-3 flex items-center gap-1 flex-wrap">
                📌 備註說明 <span className="text-xs md:text-sm font-bold text-gray-500">（可逐項新增）</span>：
              </label>

              <div className="space-y-3">
                {noteItems.map((item, index) => (
                  <div
                    key={item.id}
                    className="bg-white p-3.5 rounded-2xl border-2 border-black shadow-[3px_3px_0px_#7e22ce] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="bg-purple-600 text-white text-xs font-black px-2.5 py-0.5 rounded-full border-2 border-black">
                        備註 {index + 1}
                      </span>
                      {(noteItems.length > 1 || item.text || item.name) && (
                        <button
                          type="button"
                          onClick={() => removeNoteItem(item.id)}
                          title={noteItems.length > 1 ? '刪除此筆備註' : '清除此筆'}
                          className="text-red-600 hover:bg-red-50 px-2 py-0.5 rounded-lg border border-red-300 text-xs font-black flex items-center gap-1 btn-touch"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{noteItems.length > 1 ? '刪除' : '清除'}</span>
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      value={item.text}
                      onChange={(e) => {
                        playSound('pop');
                        updateNoteItem(item.id, { text: e.target.value });
                      }}
                      placeholder="例如：會晚一點點到 🌟"
                      className="w-full input-large border-2 border-black rounded-xl focus:outline-none font-black text-black bg-[#FAF9F5] focus:bg-white"
                    />
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => {
                        playSound('pop');
                        updateNoteItem(item.id, { name: e.target.value });
                      }}
                      placeholder="👤 自填此項目姓名（選填）"
                      className="w-full input-large border-2 border-black rounded-xl focus:outline-none font-bold text-black bg-[#FAF9F5] focus:bg-white text-base"
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addNoteItem}
                className="mt-3 w-full toad-yellow text-black text-lg font-black py-3 rounded-2xl btn-touch toad-card-border hover:bg-yellow-400 flex items-center justify-center gap-1.5"
              >
                <Plus className="w-5 h-5 stroke-[3]" />
                <span>新增備註項目 🪙</span>
              </button>
            </div>

            {/* 即時預覽區 */}
            <div className="mt-8 p-5 rounded-2xl toad-cream toad-card-border relative">
              <div className="absolute -top-4 -right-2 text-3xl animate-bounce">🌟</div>
              <h3 className="text-xl font-black text-black mb-3 flex items-center gap-1 border-b-2 border-black pb-1">
                🔍 DHGD請假單預覽（即時產生）
              </h3>
              <div className="text-lg text-black font-extrabold whitespace-pre-wrap break-words min-h-[60px] leading-relaxed select-text">
                {generatedMessage}
              </div>
            </div>

            {/* 送出按鈕 */}
            <button 
              onClick={handleGenerate} 
              className="w-full toad-red text-white text-2xl font-black py-5 rounded-2xl btn-touch retro-border flex items-center justify-center gap-2 hover:bg-red-600 shadow-xl"
            >
              🍄✨ 產生請假訊息 (GO!)
            </button>
          </div>
          
          {/* 底部裝飾條 */}
          <div className="toad-blue p-4 text-center text-white font-black border-t-4 border-black flex items-center justify-center gap-2 text-sm md:text-base">
            🍄 TOAD & MUSHROOM KINGDOM LEAVE SYSTEM 🌟 ✨
          </div>
        </div>
      </div>

      {/* 彈出結果視窗 (Result Modal) */}
      {showResultModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-40 backdrop-blur-xs">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 relative retro-border animate-in fade-in zoom-in duration-150">
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-5xl">👑</div>
            <h2 className="text-2xl font-black mb-4 text-center text-black border-b-2 border-black pb-2 mt-1">
              🍄 DHGD請假單完成了！
            </h2>
            
            <div className="toad-cream p-4 rounded-2xl text-xl leading-relaxed whitespace-pre-wrap border-2 border-black mb-6 font-extrabold text-black max-h-60 overflow-y-auto select-text shadow-inner">
              {generatedMessage}
            </div>
            
            <div className="space-y-3">
              {/* 一鍵 LINE / APP 分享 */}
              <button 
                onClick={shareToApp} 
                className="w-full bg-[#06C755] text-white text-xl font-black py-4 rounded-2xl btn-touch retro-border flex items-center justify-center gap-2 hover:bg-[#05b34c]"
              >
                📲 分享到 LINE / 其他 APP 🚩
              </button>

              {/* 直接開啟 LINE 連接 */}
              <a
                href={lineShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playSound('pop')}
                className="w-full bg-emerald-600 text-white text-base font-black py-2.5 rounded-2xl btn-touch border-2 border-black flex items-center justify-center gap-2 hover:bg-emerald-700 block text-center"
              >
                💬 直接在 LINE 中開啟傳送
              </a>

              {/* 複製文字內容 */}
              <button 
                onClick={() => copyToClipboard(generatedMessage, true)} 
                className="w-full toad-yellow text-black text-xl font-black py-4 rounded-2xl btn-touch retro-border flex items-center justify-center gap-2 hover:bg-yellow-400"
              >
                📋 複製文字全部內容 🪙
              </button>

              {/* 關閉返回 */}
              <button 
                onClick={() => {
                  playSound('toadJump');
                  setShowResultModal(false);
                }} 
                className="w-full toad-red text-white text-xl font-black py-4 rounded-2xl btn-touch retro-border hover:bg-red-600"
              >
                ❌ 返回繼續修改
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 歷史紀錄彈窗 (History Modal) */}
      {showHistoryModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-40 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 relative retro-border max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b-2 border-black mb-3">
              <h2 className="text-xl font-black text-black flex items-center gap-2">
                📜 歷史請假紀錄
              </h2>
              <button
                onClick={() => {
                  playSound('pop');
                  setShowHistoryModal(false);
                }}
                className="p-1.5 text-black hover:bg-gray-100 rounded-xl"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-3 flex-1 pr-1">
              {history.length === 0 ? (
                <div className="text-center py-10 text-gray-400 font-bold">
                  🍄 尚無歷史紀錄，產生請假訊息後會自動保存在此喔！
                </div>
              ) : (
                history.map((item) => (
                  <div key={item.id} className="bg-[#FAF9F5] p-3.5 rounded-2xl toad-card-border space-y-2">
                    <div className="flex justify-between items-center text-xs font-black text-gray-500">
                      <span>🕒 {item.time}</span>
                      <span className="toad-blue text-white px-2 py-0.5 rounded-md">👤 {item.name}</span>
                    </div>
                    <div className="text-sm font-bold text-gray-800 whitespace-pre-wrap bg-white p-2.5 rounded-xl border border-gray-200">
                      {item.content}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => copyToClipboard(item.content, false)}
                        className="flex-1 toad-yellow text-black text-sm font-black py-2 rounded-xl border-2 border-black btn-touch flex items-center justify-center gap-1"
                      >
                        <Copy className="w-4 h-4" /> 複製此條
                      </button>
                      <a
                        href={`https://line.me/R/msg/text/?${encodeURIComponent(item.content)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => playSound('pop')}
                        className="bg-[#06C755] text-white text-sm font-black px-3 py-2 rounded-xl border-2 border-black btn-touch flex items-center justify-center gap-1"
                      >
                        LINE
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>

            {history.length > 0 && (
              <div className="pt-3 border-t-2 border-black mt-2">
                <button
                  onClick={() => {
                    playSound('pop');
                    setHistory([]);
                    localStorage.removeItem('toad_leave_history');
                    showToast('已清空歷史紀錄 🧹');
                  }}
                  className="w-full bg-gray-100 text-gray-600 text-xs font-black py-2 rounded-xl border border-gray-400 hover:bg-gray-200"
                >
                  清空所有歷史紀錄
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 桌面與手機 Icon 彈窗 (Icon Modal) */}
      {showIconModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 relative retro-border animate-in fade-in zoom-in duration-150 text-center">
            <button
              onClick={() => {
                playSound('pop');
                setShowIconModal(false);
              }}
              className="absolute top-4 right-4 p-1.5 text-black hover:bg-gray-100 rounded-xl"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="text-3xl mb-1">🐿️ 🪄 ✨</div>
            <h2 className="text-2xl font-black text-black mb-1">
              可愛花栗鼠桌面圖標
            </h2>
            <p className="text-sm font-bold text-gray-600 mb-4">
              民俗圖案水粉童話風・花栗鼠拿著仙女棒專屬 Icon
            </p>

            {/* Icon Preview */}
            <div className="relative inline-block my-2">
              <img 
                src="/wand-icon.jpg" 
                alt="可愛卡通花栗鼠拿著仙女棒" 
                referrerPolicy="no-referrer"
                className="w-48 h-48 rounded-3xl border-4 border-black shadow-[6px_6px_0px_#000] object-cover mx-auto ring-4 ring-yellow-400"
              />
              <span className="absolute -top-3 -right-3 bg-red-500 text-white text-xs font-black px-2.5 py-1 rounded-full border-2 border-black shadow">
                HD ICON
              </span>
            </div>

            {/* Download & PWA Install Button */}
            <div className="mt-5 space-y-3">
              <PWAInstallButton
                variant="banner"
                onPlaySound={(type) => playSound(type)}
              />

              <a
                href="/wand-icon.jpg"
                download="chipmunk-wand-icon.jpg"
                onClick={() => {
                  playSound('coin');
                  showToast('開始下載桌面圖標！🐿️');
                }}
                className="w-full bg-white text-black text-base font-black py-3 rounded-2xl btn-touch retro-border flex items-center justify-center gap-2 hover:bg-yellow-50 block"
              >
                <Download className="w-5 h-5" /> 下載高畫質圖標 (JPG) 🪙
              </a>

              {/* Instructions Box */}
              <div className="bg-[#FFFDF0] p-3 rounded-xl border-2 border-black text-left text-xs font-bold text-gray-800 space-y-1.5">
                <div className="flex items-center gap-1 text-sm font-black text-red-600">
                  <Smartphone className="w-4 h-4" /> 如何加入手機桌面快捷？
                </div>
                <div>📱 <strong>iOS (Safari)：</strong>點擊瀏覽器下方「分享」按鈕 ➡️ 選擇「加入主畫面」。</div>
                <div>🤖 <strong>Android (Chrome)：</strong>點擊右上角「⋮」選單 ➡️ 選擇「新增至主螢幕」或「安裝」。</div>
              </div>

              <button
                onClick={() => {
                  playSound('pop');
                  setShowIconModal(false);
                }}
                className="w-full bg-gray-200 text-black text-base font-black py-2.5 rounded-2xl btn-touch border-2 border-black hover:bg-gray-300"
              >
                關閉視窗
              </button>
            </div>
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { SwordDisplay } from './components/SwordDisplay';
import { GameControls } from './components/GameControls';
import { LogViewer } from './components/LogViewer';
import { 
  Sword, 
  LogEntry, 
  EnhancementResult,
  GameStats,
  Achievement,
  CollectionItem
} from './types';
import { 
  getEnhancementConfig, 
  getSwordPower, 
  INITIAL_GOLD, 
  INITIAL_SWORD_NAME, 
  INITIAL_SWORD_DESC,
  GENERATE_ACHIEVEMENTS,
  MIN_SELL_LEVEL,
  SELL_MULTIPLIER
} from './constants';
import { generateSwordLore } from './services/geminiService';
import { Coins, Flame, Info, Trophy, BookOpen, X, Lock, CheckCircle2 } from 'lucide-react';

const INITIAL_STATS: GameStats = {
  totalClicks: 0,
  totalEnhances: 0,
  totalFailures: 0,
  totalBreaks: 0,
  totalSold: 0,
  maxLevel: 0,
  totalGoldEarned: 0,
};

// Modal Components
const Modal = ({ title, children, onClose }: { title: string, children?: React.ReactNode, onClose: () => void }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
    <div className="bg-[#1c1917] border-4 border-amber-900/50 w-full max-w-4xl max-h-[85vh] flex flex-col rounded-3xl shadow-2xl relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')] opacity-20 pointer-events-none"></div>
      <div className="flex items-center justify-between p-6 border-b border-amber-900/30 bg-[#2a1b12] shrink-0">
        <h2 className="text-3xl font-black text-amber-100 fantasy-font">{title}</h2>
        <button onClick={onClose} className="text-stone-400 hover:text-white p-2 bg-black/20 rounded-full hover:bg-red-900/50 transition-colors">
          <X size={32} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-[#1a0f0f]/90">
        {children}
      </div>
    </div>
  </div>
);

export default function App() {
  const [gold, setGold] = useState<number>(INITIAL_GOLD);
  const [sword, setSword] = useState<Sword>({
    level: 0,
    name: INITIAL_SWORD_NAME,
    description: INITIAL_SWORD_DESC,
    isBroken: false,
    power: getSwordPower(0)
  });
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [stats, setStats] = useState<GameStats>(INITIAL_STATS);
  const [achievements, setAchievements] = useState<Achievement[]>(GENERATE_ACHIEVEMENTS());
  const [collection, setCollection] = useState<CollectionItem[]>([]);
  
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [effect, setEffect] = useState<'idle' | 'success' | 'fail' | 'break'>('idle');
  const [activeModal, setActiveModal] = useState<'achievements' | 'collection' | null>(null);

  // Load state
  useEffect(() => {
    const saved = localStorage.getItem('infinite-blade-save-v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setGold(parsed.gold || 0);
        setSword(parsed.sword || { level: 0, name: INITIAL_SWORD_NAME, description: INITIAL_SWORD_DESC, isBroken: false, power: 5 });
        setLogs(parsed.logs || []);
        setStats(parsed.stats || INITIAL_STATS);
        setCollection(parsed.collection || []);
        
        // Merge saved achievements
        const savedAch = parsed.achievements || [];
        const freshAch = GENERATE_ACHIEVEMENTS();
        const mergedAch = freshAch.map(a => {
           const found = savedAch.find((sa: Achievement) => sa.id === a.id);
           return found ? found : a;
        });
        setAchievements(mergedAch);

      } catch (e) {
        console.error("Failed to load save", e);
      }
    }
  }, []);

  // Save state
  useEffect(() => {
    const saveData = { 
      gold, 
      sword, 
      logs: logs.slice(-50),
      stats,
      achievements,
      collection
    }; 
    localStorage.setItem('infinite-blade-save-v2', JSON.stringify(saveData));
  }, [gold, sword, logs, stats, achievements, collection]);

  // Check Achievements Logic
  useEffect(() => {
    let newUnlockCount = 0;
    const updatedAchievements = achievements.map(ach => {
      if (ach.isUnlocked) return ach;

      let currentVal = 0;
      switch (ach.category) {
        case 'level': currentVal = stats.maxLevel; break;
        case 'click': currentVal = stats.totalClicks; break;
        case 'enhance': currentVal = stats.totalEnhances; break;
        case 'fail': currentVal = stats.totalFailures; break;
        case 'break': currentVal = stats.totalBreaks; break;
        case 'sell': currentVal = stats.totalSold; break;
        case 'gold': currentVal = stats.totalGoldEarned; break;
        case 'collection': currentVal = collection.length; break;
      }

      if (currentVal >= ach.target) {
        newUnlockCount++;
        addLog(`업적 달성! [${ach.title}]`, 'success');
        return { ...ach, isUnlocked: true, unlockedAt: Date.now() };
      }
      return ach;
    });

    if (newUnlockCount > 0) {
      setAchievements(updatedAchievements);
    }
  }, [stats, collection.length]);

  const blacksmithLevel = useMemo(() => {
    return achievements.filter(a => a.isUnlocked).length;
  }, [achievements]);

  const addLog = (message: string, type: LogEntry['type']) => {
    const newLog: LogEntry = {
      id: crypto.randomUUID(),
      message,
      type,
      timestamp: Date.now()
    };
    setLogs(prev => [...prev, newLog]);
  };

  const handleClicker = useCallback(() => {
     if (isEnhancing) return;
     const amount = sword.power;
     setGold(prev => prev + amount);
     setStats(prev => ({
       ...prev, 
       totalClicks: prev.totalClicks + 1,
       totalGoldEarned: prev.totalGoldEarned + amount
     }));
  }, [sword.power, isEnhancing]);

  const handleSell = useCallback(() => {
     if (sword.level < MIN_SELL_LEVEL || isEnhancing) return;
     const sellPrice = sword.power * SELL_MULTIPLIER;
     
     setGold(prev => prev + sellPrice);
     setStats(prev => ({
        ...prev,
        totalSold: prev.totalSold + 1,
        totalGoldEarned: prev.totalGoldEarned + sellPrice
     }));
     
     addLog(`[판매] 전설적인 '${sword.name}'(을)를 판매하여 ${sellPrice.toLocaleString()} G를 획득했습니다!`, 'success');
     
     // Reset
     setSword({
        level: 0,
        name: INITIAL_SWORD_NAME,
        description: INITIAL_SWORD_DESC,
        isBroken: false,
        power: getSwordPower(0)
     });
     setEffect('idle');

  }, [sword, isEnhancing]);

  const processResult = useCallback(async (result: EnhancementResult) => {
    if (result === EnhancementResult.SUCCESS) {
      const newLevel = sword.level + 1;
      setEffect('success');
      setSword(prev => ({
        ...prev,
        level: newLevel,
        power: getSwordPower(newLevel)
      }));
      setStats(prev => ({ ...prev, maxLevel: Math.max(prev.maxLevel, newLevel) }));
      addLog(`망치질 성공! 검이 +${newLevel} (으)로 강화되었습니다.`, 'success');

      if (newLevel > 0 && newLevel % 5 === 0) {
         try {
           const lore = await generateSwordLore(newLevel);
           if (lore) {
             setSword(prev => ({
               ...prev,
               name: lore.name,
               description: lore.description
             }));
             
             // Add to Collection
             setCollection(prev => {
               if (prev.some(item => item.name === lore.name)) return prev;
               return [...prev, {
                 id: crypto.randomUUID(),
                 level: newLevel,
                 name: lore.name,
                 description: lore.description,
                 obtainedAt: Date.now()
               }];
             });

             addLog(`검의 영혼이 깨어납니다! '${lore.name}'(이)라 불립니다. 도감에 등록되었습니다.`, 'info');
           }
         } catch (e) {
           console.error("AI Generation failed", e);
         }
      }

    } else if (result === EnhancementResult.FAIL) {
      setEffect('fail');
      setStats(prev => ({ ...prev, totalFailures: prev.totalFailures + 1 }));
      addLog(`망치질이 빗나갔습니다. 변화가 없습니다.`, 'info');
    } else if (result === EnhancementResult.DOWNGRADE) {
      const newLevel = Math.max(0, sword.level - 1);
      setEffect('fail');
      setSword(prev => ({
        ...prev,
        level: newLevel,
        power: getSwordPower(newLevel)
      }));
      setStats(prev => ({ ...prev, totalFailures: prev.totalFailures + 1 }));
      addLog(`실수했습니다! 검의 품질이 +${newLevel} (으)로 떨어졌습니다.`, 'fail');
    } else if (result === EnhancementResult.BREAK) {
      setEffect('break');
      // Bug Fix: Update name/description when broken
      setSword(prev => ({
        ...prev,
        isBroken: true,
        power: 0,
        name: "파괴된 검의 잔해",
        description: "강화의 열기를 견디지 못하고 산산조각 났습니다. 다시 녹여야 합니다."
      }));
      setStats(prev => ({ ...prev, totalBreaks: prev.totalBreaks + 1 }));
      addLog(`재앙 발생! 검이 열기를 견디지 못하고 폭발했습니다.`, 'danger');
    }

    setTimeout(() => setEffect('idle'), 500);
  }, [sword.level]);

  const handleEnhance = useCallback(async () => {
    if (isEnhancing || sword.isBroken) return;
    
    const config = getEnhancementConfig(sword.level);
    if (gold < config.cost) return;

    setGold(prev => prev - config.cost);
    setIsEnhancing(true);
    setStats(prev => ({ ...prev, totalEnhances: prev.totalEnhances + 1 }));

    await new Promise(r => setTimeout(r, 400));

    const roll = Math.random();
    let result = EnhancementResult.SUCCESS;

    if (roll < config.successRate) {
      result = EnhancementResult.SUCCESS;
    } else {
      if (config.keepOnFail) {
        result = EnhancementResult.FAIL;
      } else {
        const breakRoll = Math.random();
        if (breakRoll < config.breakChance) {
          result = EnhancementResult.BREAK;
        } else {
          result = EnhancementResult.DOWNGRADE;
        }
      }
    }

    setIsEnhancing(false);
    processResult(result);
  }, [gold, sword.level, sword.isBroken, isEnhancing, processResult]);

  const handleEnhance10x = useCallback(async () => {
    if (isEnhancing || sword.isBroken) return;
    
    setIsEnhancing(true);
    let currentSword = { ...sword };
    let currentGold = gold;
    let currentStats = { ...stats };

    for (let i = 0; i < 10; i++) {
        const config = getEnhancementConfig(currentSword.level);
        
        if (currentGold < config.cost) {
            addLog('자금이 부족하여 연속 강화를 중단합니다.', 'info');
            break;
        }

        currentGold -= config.cost;
        currentStats.totalEnhances++;
        
        const roll = Math.random();
        let result = EnhancementResult.SUCCESS;

        if (roll < config.successRate) {
            result = EnhancementResult.SUCCESS;
        } else {
            if (config.keepOnFail) {
                result = EnhancementResult.FAIL;
            } else {
                const breakRoll = Math.random();
                if (breakRoll < config.breakChance) {
                    result = EnhancementResult.BREAK;
                } else {
                    result = EnhancementResult.DOWNGRADE;
                }
            }
        }

        // Apply Result
        if (result === EnhancementResult.SUCCESS) {
            const newLevel = currentSword.level + 1;
            currentSword = {
                ...currentSword,
                level: newLevel,
                power: getSwordPower(newLevel)
            };
            currentStats.maxLevel = Math.max(currentStats.maxLevel, newLevel);
            setEffect('success');
            addLog(`[연속] 강화 성공! (+${newLevel})`, 'success');
            
            if (newLevel > 0 && newLevel % 5 === 0) {
                 generateSwordLore(newLevel).then(lore => {
                     if (lore) {
                         setSword(prev => ({...prev, name: lore.name, description: lore.description}));
                         setCollection(prev => {
                           if (prev.some(item => item.name === lore.name)) return prev;
                           return [...prev, {
                             id: crypto.randomUUID(),
                             level: newLevel,
                             name: lore.name,
                             description: lore.description,
                             obtainedAt: Date.now()
                           }];
                         });
                         addLog(`검의 영혼이 깨어납니다! '${lore.name}' 도감 등록.`, 'info');
                     }
                 });
            }

        } else if (result === EnhancementResult.FAIL) {
            currentStats.totalFailures++;
            setEffect('fail');
            addLog(`[연속] 강화 실패 (유지)`, 'info');
        } else if (result === EnhancementResult.DOWNGRADE) {
            const newLevel = Math.max(0, currentSword.level - 1);
            currentSword = {
                ...currentSword,
                level: newLevel,
                power: getSwordPower(newLevel)
            };
            currentStats.totalFailures++;
            setEffect('fail');
            addLog(`[연속] 강화 실패! 등급 하락 (+${newLevel})`, 'fail');
        } else if (result === EnhancementResult.BREAK) {
            currentSword = { 
              ...currentSword, 
              isBroken: true, 
              power: 0,
              name: "파괴된 검의 잔해",
              description: "강화의 열기를 견디지 못하고 산산조각 났습니다."
            };
            currentStats.totalBreaks++;
            setEffect('break');
            addLog(`[연속] 강화 중 검이 파괴되었습니다!`, 'danger');
            
            setGold(currentGold);
            setSword(currentSword);
            setStats(currentStats);
            break; 
        }

        setGold(currentGold);
        setSword(currentSword);
        setStats(currentStats);

        await new Promise(r => setTimeout(r, 150));
        setEffect('idle');
        await new Promise(r => setTimeout(r, 50));
    }

    setIsEnhancing(false);
  }, [gold, sword, stats, isEnhancing]);

  const handleRepair = () => {
    setSword({
      level: 0,
      name: INITIAL_SWORD_NAME,
      description: INITIAL_SWORD_DESC,
      isBroken: false,
      power: getSwordPower(0)
    });
    setEffect('idle');
    addLog('고철을 다시 녹여 기본 검을 만들었습니다.', 'info');
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleClicker();
      }
      if (e.code === 'Enter') {
        e.preventDefault();
        handleEnhance();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleClicker, handleEnhance]);

  return (
    <div className="flex w-full h-screen font-sans overflow-hidden bg-[#0f0505] text-stone-200">
      
      {/* Modals */}
      {activeModal && (
        <Modal 
          title={activeModal === 'achievements' ? `업적 (대장장이 Lv.${blacksmithLevel})` : `전설 도감 (${collection.length})`} 
          onClose={() => setActiveModal(null)}
        >
          {activeModal === 'achievements' ? (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {achievements.map(ach => (
               <div key={ach.id} className={`p-4 rounded-xl border-2 flex items-center gap-4 ${
                 ach.isUnlocked 
                   ? 'bg-amber-900/20 border-amber-500/50 text-amber-100' 
                   : 'bg-stone-900/50 border-stone-800 text-stone-600 grayscale'
               }`}>
                 <div className={`p-3 rounded-full shrink-0 ${ach.isUnlocked ? 'bg-amber-500 text-black' : 'bg-stone-800 text-stone-600'}`}>
                   {ach.isUnlocked ? <Trophy size={24} /> : <Lock size={24} />}
                 </div>
                 <div>
                   <h4 className="font-bold text-lg">{ach.title}</h4>
                   <p className="text-sm opacity-80">{ach.description}</p>
                 </div>
                 {ach.isUnlocked && <CheckCircle2 className="ml-auto text-amber-500" />}
               </div>
             ))}
           </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
             {collection.length === 0 && (
               <div className="text-center text-stone-500 py-20 text-2xl">아직 발견된 전설이 없습니다.</div>
             )}
             {collection.map(item => (
               <div key={item.id} className="bg-gradient-to-r from-[#2a1b12] to-[#1a0f0f] p-6 rounded-xl border border-amber-900/30 flex items-center gap-6 shadow-lg">
                  <div className="bg-black/50 p-4 rounded-full border border-amber-500/20 text-amber-500 font-black text-2xl w-20 h-20 flex items-center justify-center shrink-0">
                    +{item.level}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-amber-200 mb-1">{item.name}</h3>
                    <p className="text-stone-400 font-serif italic text-lg">{item.description}</p>
                    <div className="text-xs text-stone-600 mt-2">
                       발견: {new Date(item.obtainedAt).toLocaleDateString()}
                    </div>
                  </div>
               </div>
             ))}
           </div>
          )}
        </Modal>
      )}

      {/* --- LEFT PANEL: Sword, Name, Description --- */}
      <section className="flex-1 flex flex-col min-w-0 border-r-8 border-[#292524] relative bg-[#1c1917]/50">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')] opacity-30 pointer-events-none"></div>
        
        {/* Header */}
        <header className="p-6 md:p-8 flex items-center gap-6 border-b border-[#292524] bg-[#2a1b12]/90 backdrop-blur-sm z-10 shrink-0">
             <div className="bg-gradient-to-br from-orange-700 to-red-900 p-3 rounded-xl shadow-inner border border-orange-500/30 shrink-0">
                <Flame size={32} className="text-orange-200 animate-pulse" />
             </div>
             <div>
               <h1 className="font-extrabold text-3xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-orange-200 via-orange-400 to-red-500 fantasy-font drop-shadow-md">
                 전설의 대장간
               </h1>
               <div className="text-sm text-orange-400/70 font-medium tracking-wide font-serif mt-1">
                 MASTER BLACKSMITH LV.{blacksmithLevel}
               </div>
             </div>
        </header>

        {/* Sword Visualization */}
        <div className="flex-1 p-8 flex items-center justify-center overflow-hidden relative no-scrollbar">
           <SwordDisplay sword={sword} isEnhancing={isEnhancing} effect={effect} />
        </div>

        {/* Name & Description */}
        <div className="p-8 bg-[#1a0f0f] border-t-4 border-[#292524] text-center z-10 shrink-0 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
           <div className="flex justify-center mb-2 text-orange-500/20">
              <Flame size={40} />
           </div>
           <h2 className={`text-4xl md:text-5xl font-black fantasy-font tracking-tight mb-4 drop-shadow-xl ${sword.isBroken ? 'text-stone-600 line-through' : 'text-transparent bg-clip-text bg-gradient-to-b from-orange-100 to-orange-400'}`}>
              {sword.name}
            </h2>
            <div className="h-0.5 w-32 bg-gradient-to-r from-transparent via-orange-900 to-transparent mx-auto mb-4"></div>
            <p className="text-stone-400 font-serif italic text-xl leading-relaxed break-keep max-w-2xl mx-auto min-h-[3.5rem] flex items-center justify-center">
              {sword.description}
            </p>
        </div>
      </section>

      {/* --- RIGHT PANEL: Stats & Controls --- */}
      <section className="w-[480px] flex flex-col bg-[#1a100a] shrink-0 z-10 shadow-2xl">
         
         {/* Gold Display */}
         <div className="p-8 bg-black/40 border-b-2 border-[#292524] flex items-center justify-between shrink-0">
             <div className="flex items-center gap-3">
               <div className="bg-yellow-900/30 p-2 rounded-lg border border-yellow-700/30">
                 <Coins size={28} className="text-yellow-500" />
               </div>
               <span className="text-orange-200/50 text-sm font-bold uppercase tracking-widest">보유 자금</span>
             </div>
             <span className="font-mono font-bold text-yellow-100 text-3xl tracking-tight text-shadow">
               {gold.toLocaleString()}
             </span>
         </div>

         {/* Stats Grid */}
         <div className="grid grid-cols-2 border-b-2 border-[#292524] bg-[#221815] shrink-0">
             <div className="p-6 border-r-2 border-[#292524] flex flex-col items-center justify-center gap-2">
                <span className="text-stone-500 text-xs font-bold uppercase tracking-widest">강화 등급</span>
                <span className="text-4xl font-black text-orange-500 drop-shadow-sm">+{sword.level}</span>
             </div>
             <div className="p-6 flex flex-col items-center justify-center gap-2">
                <span className="text-stone-500 text-xs font-bold uppercase tracking-widest">클릭 수익</span>
                <span className="text-2xl font-black text-amber-500 drop-shadow-sm">+{sword.power.toLocaleString()}</span>
             </div>
         </div>

         {/* Scrollable Control Area (But hidden scrollbar) */}
         <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6">
            
            <GameControls 
              gold={gold}
              sword={sword}
              config={getEnhancementConfig(sword.level)}
              onEnhance={handleEnhance}
              onEnhance10x={handleEnhance10x}
              onClicker={handleClicker}
              onRepair={handleRepair}
              onSell={handleSell}
              isProcessing={isEnhancing}
            />

            <div className="grid grid-cols-2 gap-3">
               <button onClick={() => setActiveModal('achievements')} className="flex items-center justify-center gap-2 bg-[#292524] hover:bg-[#383432] p-4 rounded-xl border border-stone-700 text-stone-300 font-bold transition-all text-sm">
                 <Trophy size={18} className="text-amber-400" />
                 <span>업적</span>
               </button>
               <button onClick={() => setActiveModal('collection')} className="flex items-center justify-center gap-2 bg-[#292524] hover:bg-[#383432] p-4 rounded-xl border border-stone-700 text-stone-300 font-bold transition-all text-sm">
                 <BookOpen size={18} className="text-blue-400" />
                 <span>도감</span>
               </button>
            </div>

            <div className="bg-black/20 border border-orange-900/20 p-5 rounded-xl flex items-start gap-4">
              <Info className="text-orange-600 shrink-0 mt-1" size={20} />
              <div className="text-sm text-stone-500 leading-relaxed font-serif">
                <span className="text-amber-200 font-bold">[Space]</span> 풀무질 <br/>
                <span className="text-amber-200 font-bold">[Enter]</span> 강화 <br/>
                <span className="text-emerald-400 font-bold">15강</span> 부터 판매 가능합니다.
              </div>
            </div>
         </div>
      </section>

      {/* --- FAR RIGHT: Logs --- */}
      <aside className="w-[350px] shrink-0 z-20 shadow-[0_0_30px_rgba(0,0,0,0.8)]">
        <LogViewer logs={logs} />
      </aside>
    </div>
  );
}
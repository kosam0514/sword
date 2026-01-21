import React from 'react';
import { Hammer, Coins, RefreshCw, AlertCircle, Flame, HandCoins, Zap } from 'lucide-react';
import { Sword, EnhancementConfig } from '../types';
import { MIN_SELL_LEVEL, SELL_MULTIPLIER } from '../constants';

interface GameControlsProps {
  gold: number;
  sword: Sword;
  config: EnhancementConfig;
  onEnhance: () => void;
  onEnhance10x: () => void;
  onClicker: () => void;
  onRepair: () => void;
  onSell: () => void;
  isProcessing: boolean;
}

export const GameControls: React.FC<GameControlsProps> = ({ 
  gold, 
  sword, 
  config, 
  onEnhance, 
  onEnhance10x,
  onClicker, 
  onRepair,
  onSell,
  isProcessing 
}) => {
  const canAfford = gold >= config.cost;
  const canSell = sword.level >= MIN_SELL_LEVEL;
  const sellPrice = sword.power * SELL_MULTIPLIER;

  if (sword.isBroken) {
    return (
      <div className="flex flex-col items-center gap-8 bg-[#1a0f0f] p-10 rounded-2xl border-4 border-red-900/50 shadow-2xl relative overflow-hidden w-full">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cracked-ground.png')] opacity-20"></div>
        <div className="text-center relative z-10 py-6">
          <h3 className="text-red-500 text-4xl font-black mb-4 flex items-center justify-center gap-4">
            <AlertCircle size={48} /> 검이 깨졌습니다!
          </h3>
          <p className="text-stone-400 font-serif text-2xl">다시 녹여서 처음부터 시작해야 합니다.</p>
        </div>
        <button
          onClick={onRepair}
          className="flex items-center gap-4 bg-stone-800 hover:bg-stone-700 border-4 border-stone-600 text-stone-200 px-12 py-6 rounded-xl font-bold transition-all shadow-[0_6px_0_#292524] active:shadow-none active:translate-y-1 active:border-stone-700 text-3xl w-full md:w-auto justify-center relative z-10"
        >
          <RefreshCw size={36} className="animate-spin-slow" />
          재련하기 (초기화)
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Earn Gold Button */}
        <button
          onClick={onClicker}
          disabled={isProcessing}
          className="group relative flex flex-col items-center justify-center bg-[#4a3b32] hover:bg-[#5a4b42] text-amber-100 p-6 rounded-2xl border-b-8 border-r-8 border-[#2a1b12] active:border-0 active:translate-y-2 active:translate-x-2 shadow-2xl transition-all h-full min-h-[180px] overflow-hidden"
        >
          <div className="absolute top-4 right-4 text-sm bg-black/40 px-3 py-1 rounded text-amber-200/50 font-mono border border-amber-900/30">SPACE</div>
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')] opacity-50 mix-blend-multiply"></div>
          <div className="relative z-10 flex flex-col items-center gap-2">
            <div className="flex items-center gap-4 text-4xl font-black mb-1">
              <Coins className="text-amber-400 group-hover:scale-110 transition-transform duration-200" size={42} />
              <span className="drop-shadow-md text-amber-100">풀무질</span>
            </div>
            <div className="text-amber-200/80 font-mono text-xl bg-black/30 px-4 py-2 rounded border border-amber-900/50">
              +{sword.power.toLocaleString()} G / 클릭
            </div>
          </div>
        </button>

        {/* Enhance Buttons Container */}
        <div className="flex flex-col gap-3 h-full min-h-[180px]">
          {/* Single Enhance Button */}
          <button
            onClick={onEnhance}
            disabled={!canAfford || isProcessing}
            className={`flex-1 relative flex flex-col items-center justify-center p-4 rounded-xl border-b-8 border-r-8 active:border-0 active:translate-y-2 active:translate-x-2 shadow-xl transition-all overflow-hidden ${
              canAfford 
                ? 'bg-gradient-to-br from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 border-black text-white cursor-pointer' 
                : 'bg-stone-900 border-stone-800 text-stone-600 cursor-not-allowed grayscale'
            }`}
          >
            <div className="absolute top-2 right-2 text-xs bg-black/40 px-2 py-0.5 rounded text-stone-400/50 font-mono border border-stone-700/30">ENTER</div>
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/black-scales.png')] opacity-30"></div>
            
            <div className="relative z-10 w-full flex items-center justify-between px-4">
              <div className="flex items-center gap-3">
                {canAfford && <Flame className="text-orange-500 animate-pulse absolute -top-4 -right-4 opacity-50" size={80} />}
                <Hammer className={canAfford ? 'text-orange-400 group-hover:rotate-45 transition-transform' : ''} size={32} />
                <div className="text-left">
                  <div className="font-black text-2xl drop-shadow-md tracking-wider leading-none">강화하기</div>
                  <div className={`font-mono text-sm font-bold mt-1 ${canAfford ? 'text-orange-300' : 'text-red-900'}`}>
                    비용: {config.cost.toLocaleString()} G
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col items-end text-xs font-mono gap-1">
                 <div className="flex items-center gap-2">
                   <span className="text-stone-500 uppercase font-bold">성공</span>
                   <span className="text-green-400 font-bold">{Math.round(config.successRate * 100)}%</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <span className="text-stone-500 uppercase font-bold">파괴</span>
                    {config.breakChance > 0 ? (
                      <span className="text-red-500 font-bold animate-pulse">{Math.round(config.breakChance * 100)}%</span>
                    ) : (
                      <span className="text-stone-600 font-bold">0%</span>
                    )}
                 </div>
              </div>
            </div>
          </button>

          {/* 10x Enhance Button */}
          <button
            onClick={onEnhance10x}
            disabled={!canAfford || isProcessing}
            className={`relative h-16 flex items-center justify-center gap-3 rounded-xl border-b-4 border-r-4 active:border-0 active:translate-y-1 active:translate-x-1 shadow-lg transition-all overflow-hidden ${
              canAfford 
                ? 'bg-indigo-900 hover:bg-indigo-800 border-indigo-950 text-indigo-100' 
                : 'bg-stone-900 border-stone-800 text-stone-600 grayscale cursor-not-allowed'
            }`}
          >
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
            <Zap size={24} className={canAfford ? "text-yellow-400 animate-pulse" : ""} fill={canAfford ? "currentColor" : "none"} />
            <span className="font-black text-xl italic tracking-tighter z-10">10회 연속 강화</span>
            <div className="bg-black/30 px-2 py-0.5 rounded text-xs font-mono text-indigo-200/70 border border-indigo-500/30">
               고속
            </div>
          </button>
        </div>
      </div>
      
      {/* Sell Button */}
      {sword.level >= MIN_SELL_LEVEL && (
        <button
          onClick={onSell}
          disabled={isProcessing}
          className="relative w-full flex items-center justify-between bg-emerald-900/80 hover:bg-emerald-800 border-4 border-emerald-700 text-emerald-100 p-6 rounded-xl shadow-xl transition-all active:translate-y-1"
        >
          <div className="flex items-center gap-4">
             <div className="bg-emerald-950 p-3 rounded-full border-2 border-emerald-500">
               <HandCoins size={32} className="text-emerald-400" />
             </div>
             <div className="text-left">
               <div className="text-2xl font-black">검 판매하기</div>
               <div className="text-emerald-300/80 text-lg">전설을 팔아 막대한 부를 축적합니다.</div>
             </div>
          </div>
          <div className="text-right">
             <div className="text-sm text-emerald-400 font-bold uppercase tracking-wider mb-1">예상 판매가</div>
             <div className="text-4xl font-mono font-black text-white text-shadow-lg">
                +{sellPrice.toLocaleString()} G
             </div>
          </div>
        </button>
      )}
    </div>
  );
};
import React from 'react';
import { Sword as SwordIcon, Hammer, Axe, Zap, Sparkles, AlertTriangle, Flame } from 'lucide-react';
import { Sword } from '../types';
import { getSwordVisualColor } from '../constants';

interface SwordDisplayProps {
  sword: Sword;
  isEnhancing: boolean;
  effect: 'idle' | 'success' | 'fail' | 'break';
}

export const SwordDisplay: React.FC<SwordDisplayProps> = ({ sword, isEnhancing, effect }) => {
  const colorClass = getSwordVisualColor(sword.level);
  
  let animationClass = '';
  if (effect === 'success') animationClass = 'animate-bounce';
  if (effect === 'fail') animationClass = 'animate-shake';
  if (effect === 'break') animationClass = 'opacity-50 grayscale scale-90 transition-all duration-1000';
  if (isEnhancing) animationClass = 'animate-pulse scale-105 transition-transform duration-300';

  // Determine Icon based on level (every 10 levels)
  const getWeaponIcon = () => {
    const size = 380; // Significantly Increased size for visual impact
    const props = {
      size,
      strokeWidth: 1.5,
      className: `${colorClass} transition-colors duration-500 drop-shadow-2xl filter`
    };

    if (sword.level < 10) return <Hammer {...props} />;
    if (sword.level < 20) return <Axe {...props} />;
    if (sword.level < 30) return <SwordIcon {...props} />;
    return <Zap {...props} />; // Energy Blade for 30+
  };

  // Determine shadow icon for aura
  const getShadowIcon = () => {
    const size = 380; 
    const props = {
      size,
      strokeWidth: 1.5,
      className: "text-orange-300 opacity-50 blur-sm"
    };

    if (sword.level < 10) return <Hammer {...props} />;
    if (sword.level < 20) return <Axe {...props} />;
    if (sword.level < 30) return <SwordIcon {...props} />;
    return <Zap {...props} />;
  };

  return (
    <div className="flex flex-col items-center justify-center relative overflow-hidden h-full w-full rounded-3xl border-4 border-neutral-800 bg-[#1a0f0f] shadow-2xl">
      
      {/* Furnace Interior Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-orange-900/40 via-black to-black opacity-80 pointer-events-none"></div>
      
      {/* Heat Haze / Glow */}
      <div className={`absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-orange-600/20 to-transparent blur-xl animate-pulse ${sword.level >= 10 ? 'opacity-100' : 'opacity-30'}`}></div>

      {/* Chains/Decorations */}
      <div className="absolute top-0 left-10 w-3 h-32 bg-neutral-800 opacity-50"></div>
      <div className="absolute top-0 right-10 w-3 h-32 bg-neutral-800 opacity-50"></div>

      <div className={`relative transition-all duration-300 transform ${animationClass} z-10 flex flex-col items-center`}>
        {sword.isBroken ? (
           <div className="flex flex-col items-center text-slate-600">
             <Hammer size={240} strokeWidth={1} className="rotate-45 opacity-30 mb-4 blur-[1px] text-stone-600" />
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center z-20">
                <span className="text-4xl font-black text-red-900 bg-black/90 px-8 py-4 rounded-xl border-4 border-red-900 rotate-[-15deg] inline-flex items-center gap-3 shadow-2xl backdrop-blur-sm whitespace-nowrap">
                  <AlertTriangle size={36} /> 파괴됨
                </span>
             </div>
           </div>
        ) : (
          <div className="relative group">
            {/* Sword Shadow/Glow on Anvil */}
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl 
              ${sword.level < 5 ? 'bg-orange-900/20' : sword.level < 10 ? 'bg-orange-600/40' : 'bg-yellow-500/50'}`}>
            </div>

            {getWeaponIcon()}
            
            {/* Heat Emission for High Levels */}
            {sword.level >= 10 && (
                 <div className="absolute inset-0 animate-pulse mix-blend-color-dodge">
                   {getShadowIcon()}
                 </div>
            )}
            
            {/* Level Badge */}
            {sword.level > 0 && (
              <div className="absolute -top-6 -right-6 animate-bounce">
                <div className="bg-gradient-to-br from-orange-600 to-red-800 text-orange-100 font-black text-4xl w-24 h-24 flex items-center justify-center rounded-2xl border-4 border-orange-400 shadow-[0_0_20px_rgba(234,88,12,0.6)] z-10 rotate-12">
                  +{sword.level}
                </div>
              </div>
            )}
            
            {/* Particles */}
            {sword.level >= 5 && (
              <Sparkles className="absolute top-20 left-0 text-orange-200 animate-ping duration-[2000ms]" size={36} />
            )}
             {sword.level >= 10 && (
               <Flame className="absolute bottom-10 right-4 text-orange-500 animate-pulse duration-[1000ms]" size={48} />
            )}
          </div>
        )}
      </div>

      {/* Anvil Base (Visual Representation) */}
      <div className="absolute bottom-0 w-full h-16 bg-[#2a2a2a] rounded-t-[50%] opacity-50 blur-sm"></div>
    </div>
  );
};
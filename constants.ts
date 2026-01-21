import { EnhancementConfig, Achievement } from './types';

export const INITIAL_GOLD = 0;
export const BASE_CLICK_VALUE = 5;
export const MIN_SELL_LEVEL = 15;
export const SELL_MULTIPLIER = 2000;

// Balance curve
export const getEnhancementConfig = (level: number): EnhancementConfig => {
  const cost = Math.floor(50 * Math.pow(1.5, level));
  
  // 2% drop per level
  let successRate = 1.0 - (level * 0.02);
  
  if (successRate < 0.01) successRate = 0.01;

  let keepOnFail = true;
  let breakChance = 0;

  if (level < 10) {
    keepOnFail = true; 
  } else if (level < 20) {
    keepOnFail = false; 
    breakChance = 0; 
  } else {
    keepOnFail = false;
    breakChance = 0.1; 
  }

  return {
    cost,
    successRate: parseFloat(successRate.toFixed(2)),
    keepOnFail,
    breakChance
  };
};

export const getSwordPower = (level: number): number => {
  return Math.floor(BASE_CLICK_VALUE * Math.pow(1.4, level));
};

export const getSwordVisualColor = (level: number): string => {
  if (level === 0) return "text-slate-400 drop-shadow-sm brightness-75"; 
  if (level < 5) return "text-slate-300 drop-shadow-[0_0_5px_rgba(255,255,255,0.2)]"; 
  if (level < 8) return "text-red-400 drop-shadow-[0_0_10px_rgba(220,38,38,0.6)]"; 
  if (level < 12) return "text-orange-400 drop-shadow-[0_0_15px_rgba(234,88,12,0.8)]"; 
  if (level < 15) return "text-yellow-200 drop-shadow-[0_0_20px_rgba(250,204,21,0.9)]"; 
  return "text-cyan-200 drop-shadow-[0_0_25px_rgba(34,211,238,1)] animate-pulse"; 
};

export const INITIAL_SWORD_NAME = "투박한 쇠망치";
export const INITIAL_SWORD_DESC = "대장간 구석에 놓여있던 낡은 망치입니다. 이제 전설을 만들 차례입니다.";

// Generate ~300 Achievements
export const GENERATE_ACHIEVEMENTS = (): Achievement[] => {
  const list: Achievement[] = [];
  
  const add = (category: Achievement['category'], targets: number[], titleTemplate: string, descTemplate: string) => {
      targets.forEach(t => {
          list.push({
              id: `${category}_${t}`,
              category,
              target: t,
              title: titleTemplate.replace('{}', t.toString()),
              description: descTemplate.replace('{}', t.toLocaleString()),
              isUnlocked: false
          });
      });
  };

  // 1. Level: 1 to 100 (100 achievements)
  const levels = Array.from({length: 100}, (_, i) => i + 1);
  add('level', levels, '한계 돌파 Lv.{}', '검 강화 +{} 달성');

  // 2. Clicks: 100 to 1,000,000 (roughly 20 steps)
  const clicks = [100, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000];
  add('click', clicks, '풀무질 장인 {}', '총 풀무질 {}회 달성');

  // 3. Enhance Count: 10 to 10,000
  const enhances = [10, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
  add('enhance', enhances, '망치질의 달인 {}', '강화 시도 {}회 달성');

  // 4. Breaks: 1 to 100
  const breaks = [1, 5, 10, 20, 30, 40, 50, 75, 100];
  add('break', breaks, '파괴신 {}', '검 파괴 {}회 달성');

  // 5. Failures: 10 to 1000
  const fails = [10, 50, 100, 200, 300, 400, 500, 1000];
  add('fail', fails, '실패는 성공의 어머니 {}', '강화 실패 {}회 달성');

  // 6. Sell: 1 to 50
  const sells = [1, 5, 10, 20, 50];
  add('sell', sells, '거상 {}', '검 판매 {}회 달성');

  // 7. Gold Earned: 1000 to 100B (Exponential)
  const golds = [1000, 10000, 100000, 1000000, 10000000, 100000000, 1000000000, 10000000000];
  add('gold', golds, '갑부 {}', '총 획득 골드 {} 달성');
  
  // 8. Collection: 1 to 20
  const cols = [1, 2, 3, 4, 5, 10, 15, 20];
  add('collection', cols, '수집가 {}', '도감 수집 {}개 달성');

  return list;
};

import React from 'react';
import { WeaponType } from '../types';
import { WEAPON_COLORS, LEVELS } from '../constants';

interface HUDProps {
  score: number;
  health: number;
  bombs: number;
  weaponType: WeaponType;
  weaponLevel: number;
  missionText: string;
  levelIndex: number;
}

const HUD: React.FC<HUDProps> = ({ score, health, bombs, weaponType, weaponLevel, missionText, levelIndex }) => {
  const currentLevel = LEVELS[Math.min(levelIndex, LEVELS.length - 1)];

  return (
    <div className="flex flex-col gap-4 text-white w-full max-w-md">
      <div className="bg-gray-900/80 p-4 border-l-4 border-blue-500 backdrop-blur-sm rounded-r-lg">
        <div className="flex justify-between items-end mb-1">
          <div className="text-xs uppercase tracking-widest text-blue-400">Tactical Score</div>
          <div className="text-xs font-bold text-gray-500">SECTOR {levelIndex + 1}: {currentLevel.name}</div>
        </div>
        <div className="text-4xl font-black hud-text leading-none tracking-tighter">
          {score.toLocaleString().padStart(8, '0')}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {/* Lives Display */}
        <div className="bg-gray-900/80 p-3 border-l-4 border-red-500 backdrop-blur-sm rounded-r-lg">
          <div className="text-xs uppercase tracking-widest text-red-400 mb-2">Hull Integrity (Lives)</div>
          <div className="flex flex-wrap gap-2">
            {[...Array(Math.max(0, health))].map((_, i) => (
              <i key={i} className="fas fa-jet-fighter-up text-red-500 text-lg drop-shadow-[0_0_5px_rgba(239,68,68,0.5)]"></i>
            ))}
            {health <= 0 && <span className="text-red-900 font-bold">SYSTEM FAILURE</span>}
          </div>
        </div>

        {/* Bombs Display */}
        <div className="bg-gray-900/80 p-3 border-l-4 border-amber-500 backdrop-blur-sm rounded-r-lg">
          <div className="text-xs uppercase tracking-widest text-amber-400 mb-2">Tactical Nukes (K/X)</div>
          <div className="flex gap-3 items-center">
            {[...Array(5)].map((_, i) => (
              <div 
                key={i} 
                className={`h-6 w-3 rounded-full transition-all duration-300 ${i < bombs ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'bg-gray-800'}`}
              />
            ))}
            <span className="ml-2 font-mono text-amber-500 font-bold">{bombs}</span>
          </div>
        </div>
      </div>

      <div className="bg-gray-900/80 p-3 border-l-4 backdrop-blur-sm rounded-r-lg transition-colors duration-500" style={{ borderColor: WEAPON_COLORS[weaponType] }}>
        <div className="flex justify-between items-center mb-1">
          <div className="text-xs uppercase tracking-widest" style={{ color: WEAPON_COLORS[weaponType] }}>Weapon Module</div>
          <div className="text-xs font-black px-2 py-0.5 rounded bg-white/10" style={{ color: WEAPON_COLORS[weaponType] }}>
            LVL {weaponLevel} / 10
          </div>
        </div>
        <div className="text-xl font-bold flex items-center gap-2">
          <div className="w-3 h-3 rounded-full animate-pulse" style={{ backgroundColor: WEAPON_COLORS[weaponType] }}></div>
          {weaponType} ONLINE
        </div>
        {/* Weapon level progress bar */}
        <div className="mt-2 h-1 w-full bg-gray-800 rounded-full overflow-hidden">
          <div 
            className="h-full transition-all duration-500" 
            style={{ 
              backgroundColor: WEAPON_COLORS[weaponType],
              width: `${(weaponLevel / 10) * 100}%`
            }}
          ></div>
        </div>
      </div>

      <div className="bg-black/50 p-4 border border-blue-500/30 rounded-lg">
        <div className="flex items-center gap-2 text-blue-400 text-xs mb-2">
          <i className="fas fa-satellite-dish animate-pulse"></i>
          GDI COMMS
        </div>
        <p className="text-sm italic text-gray-300 hud-text leading-tight min-h-[3.5em]">
          "{missionText}"
        </p>
      </div>
    </div>
  );
};

export default HUD;

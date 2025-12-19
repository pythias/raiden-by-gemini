
import React, { useState, useEffect, useCallback } from 'react';
import GameCanvas from './components/GameCanvas';
import HUD from './components/HUD';
import { WeaponType, Difficulty } from './types';
import { getMissionBriefing } from './geminiService';
import { PLAYER_INITIAL_BOMBS, LEVELS } from './constants';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameover' | 'victory'>('menu');
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.NORMAL);
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(5);
  const [bombs, setBombs] = useState(PLAYER_INITIAL_BOMBS);
  const [weaponType, setWeaponType] = useState<WeaponType>(WeaponType.VULCAN);
  const [weaponLevel, setWeaponLevel] = useState(1);
  const [missionText, setMissionText] = useState("Awaiting command...");
  const [levelIndex, setLevelIndex] = useState(0);

  const getStartingLives = (diff: Difficulty) => {
    switch (diff) {
      case Difficulty.EASY: return 10;
      case Difficulty.NORMAL: return 5;
      case Difficulty.HARD:
      case Difficulty.HELL:
      default: return 3;
    }
  };

  const fetchBriefing = useCallback(async (currentScore: number, currentLevel: number) => {
    const text = await getMissionBriefing(currentScore, currentLevel);
    setMissionText(text);
  }, []);

  useEffect(() => {
    if (gameState === 'playing') {
      fetchBriefing(score, levelIndex + 1);
      const interval = setInterval(() => {
        fetchBriefing(score, levelIndex + 1);
      }, 45000);
      return () => clearInterval(interval);
    }
  }, [gameState, levelIndex, fetchBriefing]);

  const handleGameOver = (finalScore: number) => {
    setScore(finalScore);
    setGameState('gameover');
  };

  const advanceDifficulty = (current: Difficulty): Difficulty | null => {
    const order = [Difficulty.EASY, Difficulty.NORMAL, Difficulty.HARD, Difficulty.HELL];
    const idx = order.indexOf(current);
    if (idx < order.length - 1) return order[idx + 1];
    return null;
  };

  const handleLevelComplete = () => {
    if (levelIndex + 1 < LEVELS.length) {
      setLevelIndex(prev => prev + 1);
      setMissionText(`Sector ${levelIndex + 1} Cleared. Proceeding to ${LEVELS[levelIndex + 1].name}.`);
    } else {
      // Completed all 8 levels
      const nextDiff = advanceDifficulty(difficulty);
      if (nextDiff) {
        setDifficulty(nextDiff);
        setLevelIndex(0);
        setMissionText(`CAMPAIGN CYCLE COMPLETE. ADVANCING TO ${nextDiff} THREAT LEVEL.`);
      } else {
        setGameState('victory');
      }
    }
  };

  const handleStartGame = () => {
    const lives = getStartingLives(difficulty);
    setScore(0);
    setHealth(lives);
    setBombs(PLAYER_INITIAL_BOMBS);
    setWeaponType(WeaponType.VULCAN);
    setWeaponLevel(1);
    setLevelIndex(0);
    setGameState('playing');
  };

  const difficultyColors = {
    [Difficulty.EASY]: 'border-green-500 text-green-400',
    [Difficulty.NORMAL]: 'border-blue-500 text-blue-400',
    [Difficulty.HARD]: 'border-orange-500 text-orange-400',
    [Difficulty.HELL]: 'border-red-600 text-red-500 animate-pulse'
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="max-w-6xl w-full flex flex-col md:flex-row gap-8 items-start">
        
        <div className="flex-1 w-full md:sticky md:top-8">
          <div className="mb-8">
            <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 italic">
              RAIDEN NEO
            </h1>
            <p className="text-blue-900 font-bold tracking-widest text-sm uppercase">Galactic Defense Initiative</p>
          </div>

          {gameState === 'playing' ? (
            <HUD 
              score={score} 
              health={health} 
              bombs={bombs} 
              weaponType={weaponType}
              weaponLevel={weaponLevel}
              missionText={missionText}
              levelIndex={levelIndex}
            />
          ) : (
            <div className="bg-gray-900/50 p-8 border border-blue-900 rounded-2xl backdrop-blur-xl">
              <h2 className="text-2xl font-bold text-blue-400 mb-4 uppercase">
                {gameState === 'victory' ? 'Ultimate Victory' : 'Hangar Control'}
              </h2>
              
              {gameState === 'victory' ? (
                <div className="mb-8 text-gray-300">
                  <p className="text-amber-500 font-bold mb-2">SYSTEMS CLEAR. GALAXY SAVED AT HIGHEST THREAT LEVEL.</p>
                  <p>You have mastered the art of galactic warfare.</p>
                  <p className="text-2xl font-black text-white mt-4">FINAL SCORE: {score.toLocaleString()}</p>
                </div>
              ) : (
                <ul className="space-y-4 text-gray-400 text-sm">
                  <li className="flex gap-3 items-center">
                    <kbd className="px-2 py-1 bg-gray-800 rounded text-white border-b-2 border-gray-950">WASD</kbd>
                    <span>Tactical Navigation</span>
                  </li>
                  <li className="flex gap-3 items-center">
                    <kbd className="px-2 py-1 bg-gray-800 rounded text-white border-b-2 border-gray-950">SPACE / J</kbd>
                    <span>Fire Battery</span>
                  </li>
                   <li className="flex gap-3 items-center">
                    <kbd className="px-2 py-1 bg-gray-800 rounded text-white border-b-2 border-gray-950">X / K</kbd>
                    <span>Deploy Bomb</span>
                  </li>
                  <li className="text-xs text-blue-500 italic mt-4">
                    Clear all 8 sectors to advance difficulty automatically.
                  </li>
                </ul>
              )}

              <div className="mt-8">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-3">Threat Level Selection</label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.values(Difficulty).map((d) => (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={`py-2 px-3 border-2 rounded text-xs font-black transition-all ${
                        difficulty === d 
                        ? `${difficultyColors[d]} bg-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)]` 
                        : 'border-gray-800 text-gray-600 hover:border-gray-700'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-gray-600 mt-2 uppercase tracking-tight">Fleet Strength: {getStartingLives(difficulty)} Fighters</p>
              </div>
              
              {(gameState === 'menu' || gameState === 'gameover' || gameState === 'victory') && (
                <button 
                  onClick={handleStartGame}
                  className="mt-8 w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-black text-xl rounded-lg shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all transform hover:scale-105"
                >
                  {gameState === 'menu' ? 'START CAMPAIGN' : 'RESTART GDI MISSION'}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex-none mx-auto">
          {gameState === 'playing' ? (
            <GameCanvas 
              isPaused={false}
              difficulty={difficulty}
              levelIndex={levelIndex}
              initialHealth={getStartingLives(difficulty)}
              onGameOver={handleGameOver}
              onScoreUpdate={setScore}
              onStatsUpdate={(h, b, w, l) => {
                setHealth(h);
                setBombs(b);
                setWeaponType(w);
                setWeaponLevel(l);
              }}
              onLevelComplete={handleLevelComplete}
              onBossSpawn={(name) => {
                setMissionText(`SECTOR BOSS: ${name} DETECTED. ALL BATTERIES RELEASE.`);
              }}
            />
          ) : (
            <div className="w-[600px] h-[800px] bg-gray-950 border-4 border-gray-900 rounded-lg flex flex-col items-center justify-center relative overflow-hidden">
               <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-500 via-transparent to-transparent"></div>
               <i className="fas fa-fighter-jet text-9xl text-blue-900/20 mb-8 transform -rotate-45"></i>
               <p className="text-gray-700 tracking-[1em] font-black uppercase text-center ml-4">Hangar Standby</p>
            </div>
          )}
        </div>

        <div className="flex-1 hidden lg:block">
           <div className="bg-gray-900/30 p-4 border border-blue-900/30 rounded-lg">
             <h3 className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-4">GDI Intelligence</h3>
             <div className="space-y-3 text-[10px] font-mono text-blue-400/60 uppercase">
               <div className="border-b border-blue-900/30 pb-2">
                 <p className="text-blue-300">[TACTICAL INFO]</p>
                 <p>Sector: {levelIndex + 1} / 8</p>
                 <p>Theater: {LEVELS[levelIndex].name}</p>
               </div>
               <div className="border-b border-blue-900/30 pb-2">
                 <p className="text-blue-300">[THREAT EVAL]</p>
                 <p>Current: {difficulty}</p>
                 <p>Status: {difficulty === Difficulty.HELL ? "CRITICAL" : "OPERATIONAL"}</p>
               </div>
               <div className="animate-pulse">
                 <p className="text-amber-500">[LOG] Enemy density optimal</p>
                 <p className="text-amber-500">[LOG] Level {levelIndex + 1} health scaling active</p>
               </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default App;

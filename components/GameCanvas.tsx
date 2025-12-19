
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT, 
  PLAYER_SIZE, 
  PLAYER_SPEED, 
  PLAYER_INITIAL_BOMBS,
  WEAPON_COLORS,
  ENEMY_TYPES,
  LEVELS
} from '../constants';
import { 
  Player, 
  Bullet, 
  Enemy, 
  Particle, 
  PowerUp, 
  WeaponType,
  GameObject,
  Difficulty,
  EnemyDomain
} from '../types';

interface GameCanvasProps {
  isPaused: boolean;
  difficulty: Difficulty;
  levelIndex: number;
  initialHealth: number;
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
  onStatsUpdate: (health: number, bombs: number, weapon: WeaponType, level: number) => void;
  onLevelComplete: () => void;
  onBossSpawn: (name: string) => void;
}

const MAX_WEAPON_LEVEL = 10;

const DIFFICULTY_CONFIG = {
  [Difficulty.EASY]: { speedMult: 0.7, fireRateMult: 1.4 },
  [Difficulty.NORMAL]: { speedMult: 1.0, fireRateMult: 1.1 },
  [Difficulty.HARD]: { speedMult: 1.25, fireRateMult: 0.9 },
  [Difficulty.HELL]: { speedMult: 1.6, fireRateMult: 0.7 }
};

const GameCanvas: React.FC<GameCanvasProps> = ({ 
  isPaused, 
  difficulty,
  levelIndex,
  initialHealth,
  onGameOver, 
  onScoreUpdate, 
  onStatsUpdate,
  onLevelComplete,
  onBossSpawn
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const level = LEVELS[Math.min(levelIndex, LEVELS.length - 1)];
  
  const playerRef = useRef<Player>({
    x: CANVAS_WIDTH / 2 - PLAYER_SIZE / 2,
    y: CANVAS_HEIGHT - 100,
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    health: initialHealth,
    maxHealth: initialHealth,
    speed: PLAYER_SPEED,
    weaponType: WeaponType.VULCAN,
    weaponLevel: 1,
    bombs: PLAYER_INITIAL_BOMBS,
    isInvulnerable: false,
    invulnerableTimer: 0
  });

  const bulletsRef = useRef<Bullet[]>([]);
  const enemiesRef = useRef<Enemy[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const powerUpsRef = useRef<PowerUp[]>([]);
  const keysRef = useRef<{ [key: string]: boolean }>({});
  const scoreRef = useRef(0);
  const frameCountRef = useRef(0);
  const lastShotRef = useRef(0);
  const backgroundOffsetRef = useRef(0);
  const bossActiveRef = useRef(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keysRef.current[e.key] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keysRef.current[e.key] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const spawnEnemy = useCallback((typeKey?: keyof typeof ENEMY_TYPES) => {
    const pool = level.enemyPool;
    const type = typeKey || pool[Math.floor(Math.random() * pool.length)];
    const config = ENEMY_TYPES[type];
    const diff = DIFFICULTY_CONFIG[difficulty];
    
    // Scaling by level index
    const levelBonus = 1 + (levelIndex * 0.25);
    const fireRateScaling = Math.max(0.5, 1 - (levelIndex * 0.05));

    const newEnemy: Enemy = {
      id: Math.random().toString(36).substr(2, 9),
      type: type as any,
      domain: config.domain,
      x: Math.random() * (CANVAS_WIDTH - config.width),
      y: -config.height,
      width: config.width,
      height: config.height,
      health: config.health * levelBonus,
      maxHealth: config.health * levelBonus,
      speed: config.speed * diff.speedMult,
      scoreValue: Math.round(config.score * (1 + levelIndex * 0.1)),
      lastShot: 0,
      fireRate: config.fireRate * diff.fireRateMult * fireRateScaling,
      pattern: type === 'boss' ? 'boss_circle' : (Math.random() > 0.4 ? 'sine' : 'straight'),
      amplitude: 40 + Math.random() * 60,
      frequency: 0.015,
      phase: Math.random() * Math.PI * 2
    };

    if (type === 'boss') {
      newEnemy.x = CANVAS_WIDTH / 2 - config.width / 2;
      bossActiveRef.current = true;
      onBossSpawn(level.bossName);
    }

    enemiesRef.current.push(newEnemy);
  }, [difficulty, level, levelIndex, onBossSpawn]);

  const createExplosion = (x: number, y: number, color: string, count: number = 10) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x, y, width: 2, height: 2,
        dx: (Math.random() - 0.5) * 8,
        dy: (Math.random() - 0.5) * 8,
        life: 1,
        maxLife: 30 + Math.random() * 30,
        color
      });
    }
  };

  const useBomb = () => {
    const p = playerRef.current;
    if (p.bombs <= 0) return;
    p.bombs--;
    onStatsUpdate(p.health, p.bombs, p.weaponType, p.weaponLevel);
    
    bulletsRef.current = bulletsRef.current.filter(b => !b.isEnemy);
    enemiesRef.current.forEach(e => {
      e.health -= 25; // Massive bomb damage
      createExplosion(e.x + e.width / 2, e.y + e.height / 2, '#fff', 5);
    });
    createExplosion(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, '#fff', 200);
  };

  const fireWeapon = () => {
    const p = playerRef.current;
    const now = Date.now();
    if (now - lastShotRef.current < 110) return;
    lastShotRef.current = now;

    const wl = p.weaponLevel;

    if (p.weaponType === WeaponType.VULCAN) {
      const bulletsCount = 2 + Math.floor(wl / 1.5);
      const spreadAngle = 0.1 + (wl * 0.015);
      for (let i = 0; i < bulletsCount; i++) {
        const angle = (i - (bulletsCount - 1) / 2) * spreadAngle;
        bulletsRef.current.push({
          x: p.x + p.width / 2, y: p.y,
          width: 4, height: 16,
          dx: Math.sin(angle) * 14, dy: -14,
          damage: 1 + (wl * 0.1), color: WEAPON_COLORS.VULCAN, isEnemy: false
        });
      }
    } else if (p.weaponType === WeaponType.LASER) {
      bulletsRef.current.push({
        x: p.x + p.width / 2 - (5 + wl), y: p.y - 40,
        width: 10 + wl * 3, height: 80,
        dx: 0, dy: -25,
        damage: 3 + wl * 2, color: WEAPON_COLORS.LASER, isEnemy: false
      });
    } else if (p.weaponType === WeaponType.PROTON) {
      const count = 3 + Math.floor(wl / 2) * 2;
      for (let i = 0; i < count; i++) {
        const angle = (i - (count - 1) / 2) * 0.45;
        bulletsRef.current.push({
          x: p.x + p.width / 2, y: p.y,
          width: 14, height: 14,
          dx: Math.sin(angle + Math.sin(frameCountRef.current * 0.12)) * 10, dy: -11,
          damage: 2 + wl * 0.2, color: WEAPON_COLORS.PROTON, isEnemy: false
        });
      }
    }
  };

  const update = () => {
    if (isPaused) return;
    frameCountRef.current++;

    const p = playerRef.current;
    
    if (keysRef.current['ArrowLeft'] || keysRef.current['a']) p.x -= p.speed;
    if (keysRef.current['ArrowRight'] || keysRef.current['d']) p.x += p.speed;
    if (keysRef.current['ArrowUp'] || keysRef.current['w']) p.y -= p.speed;
    if (keysRef.current['ArrowDown'] || keysRef.current['s']) p.y += p.speed;
    
    p.x = Math.max(0, Math.min(CANVAS_WIDTH - p.width, p.x));
    p.y = Math.max(0, Math.min(CANVAS_HEIGHT - p.height, p.y));

    if (keysRef.current[' '] || keysRef.current['j']) fireWeapon();
    if (keysRef.current['k'] || keysRef.current['x']) useBomb();

    if (p.isInvulnerable) {
      p.invulnerableTimer--;
      if (p.invulnerableTimer <= 0) p.isInvulnerable = false;
    }

    backgroundOffsetRef.current = (backgroundOffsetRef.current + 3) % 40;

    bulletsRef.current = bulletsRef.current.filter(b => {
      b.x += b.dx; b.y += b.dy;
      return b.y > -150 && b.y < CANVAS_HEIGHT + 150 && b.x > -150 && b.x < CANVAS_WIDTH + 150;
    });

    if (!bossActiveRef.current) {
      // Fixed spawn rate as requested
      const spawnInterval = 45; 
      if (frameCountRef.current % spawnInterval === 0) spawnEnemy();
      if (scoreRef.current >= level.scoreToBoss && enemiesRef.current.length === 0) {
        spawnEnemy('boss');
      }
    }
    
    enemiesRef.current = enemiesRef.current.filter(e => {
      if (e.type === 'boss') {
        e.y = Math.min(120, e.y + 0.8);
        e.x = CANVAS_WIDTH / 2 - e.width / 2 + Math.sin(frameCountRef.current * 0.008) * 120;
        const now = Date.now();
        if (now - e.lastShot > e.fireRate) {
          e.lastShot = now;
          const bulletCount = 16 + (levelIndex * 2);
          for (let i = 0; i < bulletCount; i++) {
            const angle = (i / bulletCount) * Math.PI * 2 + (frameCountRef.current * 0.05);
            bulletsRef.current.push({
              x: e.x + e.width / 2, y: e.y + e.height / 2,
              width: 14, height: 14,
              dx: Math.cos(angle) * (5 + levelIndex * 0.5), dy: Math.sin(angle) * (5 + levelIndex * 0.5),
              damage: 1, color: '#ff2222', isEnemy: true
            });
          }
        }
      } else {
        if (e.pattern === 'straight') e.y += e.speed;
        else if (e.pattern === 'sine') {
          e.y += e.speed;
          e.x += Math.sin(frameCountRef.current * e.frequency! + e.phase!) * 3.5;
        }

        const now = Date.now();
        if (now - e.lastShot > e.fireRate) {
          e.lastShot = now;
          // Targeted bullet in later levels
          let dx = 0;
          let dy = 6 + levelIndex * 0.5;
          if (levelIndex > 3) {
             const angle = Math.atan2(p.y - e.y, p.x - e.x);
             dx = Math.cos(angle) * dy;
             dy = Math.sin(angle) * dy;
          }
          bulletsRef.current.push({
            x: e.x + e.width / 2, y: e.y + e.height,
            width: 10, height: 10, dx, dy,
            damage: 1, color: '#ff6666', isEnemy: true
          });
        }
      }

      if (!p.isInvulnerable && checkCollision(p, e)) {
        p.health--;
        p.isInvulnerable = true;
        p.invulnerableTimer = 150;
        createExplosion(p.x + p.width / 2, p.y + p.height / 2, '#fff', 40);
        if (p.health <= 0) onGameOver(scoreRef.current);
        onStatsUpdate(p.health, p.bombs, p.weaponType, p.weaponLevel);
        return false;
      }
      return e.y < CANVAS_HEIGHT + 150;
    });

    bulletsRef.current = bulletsRef.current.filter(b => {
      let collided = false;
      if (b.isEnemy) {
        if (!p.isInvulnerable && checkCollision(p, b)) {
          p.health--; p.isInvulnerable = true; p.invulnerableTimer = 150;
          createExplosion(p.x + p.width/2, p.y + p.height/2, '#fff', 25);
          onStatsUpdate(p.health, p.bombs, p.weaponType, p.weaponLevel);
          if (p.health <= 0) onGameOver(scoreRef.current);
          return false;
        }
      } else {
        for (let e of enemiesRef.current) {
          if (checkCollision(e, b)) {
            e.health -= b.damage;
            createExplosion(b.x, b.y, b.color, 3);
            if (e.health <= 0) {
              scoreRef.current += e.scoreValue;
              onScoreUpdate(scoreRef.current);
              createExplosion(e.x + e.width / 2, e.y + e.height / 2, '#ffcc00', 18);
              if (e.type === 'boss') { bossActiveRef.current = false; onLevelComplete(); }
              if (Math.random() < 0.25) {
                const isBomb = Math.random() < 0.18;
                powerUpsRef.current.push({
                  x: e.x, y: e.y, width: 38, height: 38,
                  type: isBomb ? 'BOMB' : WeaponType.VULCAN,
                  speed: 2.0
                });
              }
            }
            collided = true;
            break;
          }
        }
      }
      return !collided;
    });

    enemiesRef.current = enemiesRef.current.filter(e => e.health > 0);

    const cycleSpeed = 100;
    powerUpsRef.current = powerUpsRef.current.filter(pu => {
      pu.y += pu.speed;
      if (pu.type !== 'BOMB' && pu.type !== 'HEALTH') {
        if (frameCountRef.current % cycleSpeed === 0) {
          if (pu.type === WeaponType.VULCAN) pu.type = WeaponType.LASER;
          else if (pu.type === WeaponType.LASER) pu.type = WeaponType.PROTON;
          else pu.type = WeaponType.VULCAN;
        }
      }
      if (checkCollision(p, pu)) {
        if (pu.type === 'BOMB') p.bombs = Math.min(5, p.bombs + 1);
        else {
          const pickedType = pu.type as WeaponType;
          if (p.weaponType === pickedType) {
            p.weaponLevel = Math.min(MAX_WEAPON_LEVEL, p.weaponLevel + 1);
          } else {
            p.weaponType = pickedType;
          }
        }
        onStatsUpdate(p.health, p.bombs, p.weaponType, p.weaponLevel);
        return false;
      }
      return pu.y < CANVAS_HEIGHT;
    });

    particlesRef.current.forEach(pt => { pt.x += pt.dx; pt.y += pt.dy; pt.life++; });
    particlesRef.current = particlesRef.current.filter(pt => pt.life < pt.maxLife);
  };

  const checkCollision = (a: GameObject, b: GameObject) => {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = level.background;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Stars/Debris
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    for (let i = 0; i < 60; i++) {
      const x = (i * 153) % CANVAS_WIDTH;
      const y = (i * 556 + backgroundOffsetRef.current * (1 + (i % 4))) % CANVAS_HEIGHT;
      ctx.fillRect(x, y, 2, 2);
    }

    ctx.strokeStyle = level.gridColor;
    ctx.lineWidth = 1;
    for (let x = 0; x < CANVAS_WIDTH; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_HEIGHT); ctx.stroke(); }
    for (let y = (backgroundOffsetRef.current % 40); y < CANVAS_HEIGHT; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_WIDTH, y); ctx.stroke(); }

    enemiesRef.current.forEach(e => {
      ctx.save();
      if (e.domain === EnemyDomain.LAND) {
        ctx.fillStyle = '#4a4a4a';
        ctx.fillRect(e.x, e.y, e.width, e.height);
        ctx.strokeStyle = '#6a6a6a';
        ctx.strokeRect(e.x+2, e.y+2, e.width-4, e.height-4);
      } else if (e.domain === EnemyDomain.SEA) {
        ctx.fillStyle = '#102040';
        ctx.fillRect(e.x, e.y, e.width, e.height);
        ctx.fillStyle = '#204070';
        ctx.beginPath(); ctx.moveTo(e.x, e.y + e.height); ctx.lineTo(e.x + e.width / 2, e.y); ctx.lineTo(e.x + e.width, e.y + e.height); ctx.fill();
      } else {
        ctx.fillStyle = e.type === 'boss' ? '#a00' : '#555';
        ctx.beginPath(); ctx.roundRect(e.x, e.y, e.width, e.height, 6); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.stroke();
      }
      if (e.maxHealth > 1) {
        ctx.fillStyle = '#400'; ctx.fillRect(e.x, e.y - 12, e.width, 6);
        ctx.fillStyle = '#f00'; ctx.fillRect(e.x, e.y - 12, (e.health / e.maxHealth) * e.width, 6);
      }
      ctx.restore();
    });

    bulletsRef.current.forEach(b => {
      ctx.fillStyle = b.color;
      ctx.shadowBlur = b.isEnemy ? 4 : 15;
      ctx.shadowColor = b.color;
      ctx.fillRect(b.x, b.y, b.width, b.height);
      ctx.shadowBlur = 0;
    });

    const p = playerRef.current;
    if (!p.isInvulnerable || frameCountRef.current % 10 < 5) {
      ctx.fillStyle = '#ff4444';
      ctx.beginPath();
      ctx.moveTo(p.x + p.width / 2, p.y);
      ctx.lineTo(p.x, p.y + p.height);
      ctx.lineTo(p.x + p.width, p.y + p.height);
      ctx.fill();
      ctx.fillStyle = 'rgba(0, 255, 255, 0.7)';
      ctx.fillRect(p.x + 5, p.y + p.height, 10, 6 + Math.random() * 12);
      ctx.fillRect(p.x + p.width - 15, p.y + p.height, 10, 6 + Math.random() * 12);
    }

    powerUpsRef.current.forEach(pu => {
      let color = pu.type === 'BOMB' ? '#f44' : (pu.type === WeaponType.VULCAN ? WEAPON_COLORS.VULCAN : (pu.type === WeaponType.LASER ? WEAPON_COLORS.LASER : WEAPON_COLORS.PROTON));
      ctx.save();
      ctx.shadowBlur = 12; ctx.shadowColor = color;
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.roundRect(pu.x, pu.y, pu.width, pu.height, 10); ctx.fill();
      ctx.fillStyle = 'white'; ctx.font = 'bold 20px Orbitron'; ctx.textAlign = 'center';
      ctx.fillText(pu.type[0], pu.x + pu.width / 2, pu.y + pu.height / 2 + 8);
      ctx.restore();
    });
    particlesRef.current.forEach(pt => { ctx.fillStyle = pt.color; ctx.globalAlpha = 1 - (pt.life/pt.maxLife); ctx.fillRect(pt.x, pt.y, pt.width, pt.height); ctx.globalAlpha = 1; });
  };

  const loop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    update();
    draw(ctx);
    requestRef.current = requestAnimationFrame(loop);
  }, [isPaused, difficulty, levelIndex]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [loop]);

  return (
    <div className="relative border-4 border-blue-900 rounded-lg overflow-hidden shadow-2xl shadow-blue-500/30">
      <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} className="bg-black cursor-crosshair" />
      {bossActiveRef.current && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-3/4">
          <div className="text-center text-red-500 font-black text-sm mb-1 uppercase tracking-tighter drop-shadow-md">{level.bossName}</div>
          <div className="h-3 bg-red-950/60 rounded-full border-2 border-red-500/60 overflow-hidden">
             <div className="h-full bg-red-600 shadow-[0_0_10px_#f00] transition-all duration-300" style={{ width: `${(enemiesRef.current.find(e => e.type === 'boss')?.health || 0) / (ENEMY_TYPES.boss.health * (1 + levelIndex * 0.25)) * 100}%` }}></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameCanvas;

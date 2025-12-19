
import { EnemyDomain, LevelConfig } from './types';

export const CANVAS_WIDTH = 600;
export const CANVAS_HEIGHT = 800;

export const PLAYER_SIZE = 40;
export const PLAYER_SPEED = 5;
export const PLAYER_INITIAL_BOMBS = 3;

export const WEAPON_COLORS = {
  VULCAN: '#f59e0b', // Amber
  LASER: '#3b82f6',  // Blue
  PROTON: '#a855f7'  // Purple
};

export const ENEMY_TYPES = {
  scout: { domain: EnemyDomain.AIR, width: 30, height: 30, health: 1.5, speed: 3, score: 100, fireRate: 2200 },
  interceptor: { domain: EnemyDomain.AIR, width: 35, height: 35, health: 2.5, speed: 4.5, score: 250, fireRate: 1500 },
  heavy_bomber: { domain: EnemyDomain.AIR, width: 60, height: 50, health: 10, speed: 1.5, score: 600, fireRate: 2000 },
  
  tank: { domain: EnemyDomain.LAND, width: 45, height: 45, health: 7, speed: 1.2, score: 400, fireRate: 2000 },
  turret: { domain: EnemyDomain.LAND, width: 40, height: 40, health: 5, speed: 1.0, score: 300, fireRate: 1800 },
  mobile_artillery: { domain: EnemyDomain.LAND, width: 50, height: 50, health: 12, speed: 0.8, score: 700, fireRate: 2500 },
  
  gunboat: { domain: EnemyDomain.SEA, width: 40, height: 70, health: 8, speed: 1.0, score: 500, fireRate: 2200 },
  destroyer: { domain: EnemyDomain.SEA, width: 70, height: 130, health: 25, speed: 0.6, score: 1200, fireRate: 2800 },
  carrier: { domain: EnemyDomain.SEA, width: 100, height: 180, health: 50, speed: 0.4, score: 2500, fireRate: 3000 },
  
  boss: { domain: EnemyDomain.AIR, width: 240, height: 160, health: 250, speed: 0.5, score: 30000, fireRate: 800 }
};

export const LEVELS: LevelConfig[] = [
  {
    name: "Valley of Winds",
    background: "#0a1a0a",
    gridColor: "rgba(34, 197, 94, 0.1)",
    enemyPool: ['scout', 'tank', 'turret'],
    bossName: "Iron Talon",
    scoreToBoss: 4000
  },
  {
    name: "Submerged Ruins",
    background: "#0a1a2a",
    gridColor: "rgba(59, 130, 246, 0.1)",
    enemyPool: ['scout', 'gunboat', 'interceptor'],
    bossName: "Tidal Ravager",
    scoreToBoss: 9000
  },
  {
    name: "Iron Fortress",
    background: "#1a1a1a",
    gridColor: "rgba(239, 68, 68, 0.1)",
    enemyPool: ['tank', 'turret', 'mobile_artillery', 'heavy_bomber'],
    bossName: "Steel Colossus",
    scoreToBoss: 15000
  },
  {
    name: "Cloud City Siege",
    background: "#2a3a4a",
    gridColor: "rgba(255, 255, 255, 0.05)",
    enemyPool: ['interceptor', 'heavy_bomber', 'scout'],
    bossName: "Sky Sovereign",
    scoreToBoss: 22000
  },
  {
    name: "Arctic Convoy",
    background: "#1a2a3a",
    gridColor: "rgba(0, 255, 255, 0.1)",
    enemyPool: ['destroyer', 'gunboat', 'interceptor', 'heavy_bomber'],
    bossName: "Frostbite Dreadnought",
    scoreToBoss: 30000
  },
  {
    name: "Volcanic Base",
    background: "#2a0a0a",
    gridColor: "rgba(255, 69, 0, 0.1)",
    enemyPool: ['tank', 'mobile_artillery', 'turret', 'heavy_bomber'],
    bossName: "Magma Core",
    scoreToBoss: 40000
  },
  {
    name: "Stellar Gate",
    background: "#050510",
    gridColor: "rgba(168, 85, 247, 0.1)",
    enemyPool: ['interceptor', 'heavy_bomber', 'scout', 'turret'],
    bossName: "Dimensional Warp",
    scoreToBoss: 55000
  },
  {
    name: "Final Reckoning",
    background: "#000000",
    gridColor: "rgba(255, 255, 0, 0.1)",
    enemyPool: ['carrier', 'destroyer', 'heavy_bomber', 'interceptor', 'mobile_artillery'],
    bossName: "Omega Raiden",
    scoreToBoss: 75000
  }
];

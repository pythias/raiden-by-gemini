
export enum WeaponType {
  VULCAN = 'VULCAN',
  LASER = 'LASER',
  PROTON = 'PROTON'
}

export enum Difficulty {
  EASY = 'EASY',
  NORMAL = 'NORMAL',
  HARD = 'HARD',
  HELL = 'HELL'
}

export enum EnemyDomain {
  AIR = 'AIR',
  LAND = 'LAND',
  SEA = 'SEA'
}

export interface GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Player extends GameObject {
  health: number;
  maxHealth: number;
  speed: number;
  weaponType: WeaponType;
  weaponLevel: number;
  bombs: number;
  isInvulnerable: boolean;
  invulnerableTimer: number;
}

export interface Bullet extends GameObject {
  dx: number;
  dy: number;
  damage: number;
  color: string;
  isEnemy: boolean;
}

export interface Enemy extends GameObject {
  id: string;
  type: 'scout' | 'tank' | 'interceptor' | 'ship' | 'turret' | 'boss';
  domain: EnemyDomain;
  health: number;
  maxHealth: number;
  speed: number;
  scoreValue: number;
  lastShot: number;
  fireRate: number;
  pattern: 'straight' | 'sine' | 'aimed' | 'boss_circle' | 'boss_sweep';
  amplitude?: number;
  frequency?: number;
  phase?: number;
}

export interface Particle extends GameObject {
  dx: number;
  dy: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface PowerUp extends GameObject {
  type: WeaponType | 'BOMB' | 'HEALTH';
  speed: number;
}

export interface LevelConfig {
  name: string;
  background: string;
  gridColor: string;
  enemyPool: (keyof typeof import('./constants').ENEMY_TYPES)[];
  bossName: string;
  scoreToBoss: number;
}

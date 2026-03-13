import type { GameState, Character, Obstacle, Coin, Cloud, Mountain, Tree } from './types';

const GRAVITY = 0.7;
const JUMP_FORCE = -13;
const GROUND_OFFSET = 0.75; // groundY = canvas.height * GROUND_OFFSET
const INITIAL_SPEED = 4;
const MAX_SPEED = 12;
const SPEED_INCREMENT = 0.002;

export function createInitialState(): GameState {
  return { status: 'ready', score: 0, speed: INITIAL_SPEED, frameCount: 0 };
}

export function createMaleCharacter(canvasW: number, canvasH: number): Character {
  const groundY = canvasH * GROUND_OFFSET;
  const h = 65;
  return {
    x: canvasW * 0.35,
    y: groundY - h,
    width: 30,
    height: h,
    velocityY: 0,
    isJumping: false,
    isDucking: false,
    animFrame: 0,
    animTimer: 0,
  };
}

export function createFemaleCharacter(canvasW: number, canvasH: number): Character {
  const groundY = canvasH * GROUND_OFFSET;
  const h = 60;
  return {
    x: canvasW * 0.12,
    y: groundY - h,
    width: 30,
    height: h,
    velocityY: 0,
    isJumping: false,
    isDucking: false,
    animFrame: 0,
    animTimer: 0,
  };
}

export function generateClouds(canvasW: number, canvasH: number): Cloud[] {
  const clouds: Cloud[] = [];
  for (let i = 0; i < 6; i++) {
    clouds.push({
      x: Math.random() * canvasW * 1.5,
      y: 50 + Math.random() * (canvasH * 0.25),
      width: 60 + Math.random() * 80,
      speed: 0.3 + Math.random() * 0.5,
    });
  }
  return clouds;
}

export function generateMountains(canvasW: number, canvasH: number): Mountain[] {
  const mountains: Mountain[] = [];
  const groundY = canvasH * GROUND_OFFSET;
  for (let i = 0; i < 5; i++) {
    mountains.push({
      x: i * (canvasW / 3) + Math.random() * 100,
      height: 80 + Math.random() * 100,
      width: 150 + Math.random() * 100,
    });
  }
  return mountains;
}

export function generateTrees(canvasW: number, canvasH: number): Tree[] {
  const trees: Tree[] = [];
  for (let i = 0; i < 8; i++) {
    trees.push({
      x: i * (canvasW / 4) + Math.random() * 80,
      height: 50 + Math.random() * 40,
      width: 30 + Math.random() * 20,
    });
  }
  return trees;
}

export function jump(char: Character) {
  if (!char.isJumping && !char.isDucking) {
    char.velocityY = JUMP_FORCE;
    char.isJumping = true;
  }
}


export function updateCharacter(char: Character, canvasH: number, isRunning: boolean) {
  const groundY = canvasH * GROUND_OFFSET;

  if (char.isJumping) {
    char.velocityY += GRAVITY;
    char.y += char.velocityY;
    if (char.y >= groundY - char.height) {
      char.y = groundY - char.height;
      char.velocityY = 0;
      char.isJumping = false;
    }
  }

  if (isRunning) {
    char.animFrame++;
  }
}

export function spawnObstacle(canvasW: number, canvasH: number): Obstacle {
  const groundY = canvasH * GROUND_OFFSET;
  const types: Array<'rock' | 'log' | 'crate'> = ['rock', 'log', 'crate'];
  const type = types[Math.floor(Math.random() * types.length)];
  const w = type === 'log' ? 50 : 30 + Math.random() * 15;
  const h = type === 'log' ? 25 : 30 + Math.random() * 20;
  return { x: canvasW + 50, y: groundY - h, width: w, height: h, type };
}

export function spawnCoin(canvasW: number, canvasH: number): Coin {
  const groundY = canvasH * GROUND_OFFSET;
  return {
    x: canvasW + 50 + Math.random() * 200,
    y: groundY - 40 - Math.random() * 60,
    radius: 12,
    collected: false,
    animFrame: Math.random() * 100,
  };
}

export function updateObstacles(obstacles: Obstacle[], speed: number): Obstacle[] {
  return obstacles
    .map(o => ({ ...o, x: o.x - speed }))
    .filter(o => o.x + o.width > -50);
}

export function updateCoins(coins: Coin[], speed: number): Coin[] {
  return coins
    .map(c => ({ ...c, x: c.x - speed, animFrame: c.animFrame + 1 }))
    .filter(c => c.x + c.radius > -50 && !c.collected);
}

export function updateClouds(clouds: Cloud[], canvasW: number): Cloud[] {
  return clouds.map(c => {
    let x = c.x - c.speed;
    if (x + c.width < -50) x = canvasW + 100 + Math.random() * 200;
    return { ...c, x };
  });
}

export function updateMountains(mountains: Mountain[], speed: number, canvasW: number): Mountain[] {
  return mountains.map(m => {
    let x = m.x - speed * 0.2;
    if (x + m.width / 2 < -100) x = canvasW + 100 + Math.random() * 200;
    return { ...m, x };
  });
}

export function updateTrees(trees: Tree[], speed: number, canvasW: number): Tree[] {
  return trees.map(t => {
    let x = t.x - speed * 0.6;
    if (x + t.width < -50) x = canvasW + 50 + Math.random() * 200;
    return { ...t, x };
  });
}

export function checkCollision(char: Character, obs: Obstacle): boolean {
  const padding = 5;
  return (
    char.x + char.width - padding > obs.x + padding &&
    char.x + padding < obs.x + obs.width - padding &&
    char.y + char.height - padding > obs.y + padding &&
    char.y + padding < obs.y + obs.height - padding
  );
}

export function checkCoinCollection(char: Character, coin: Coin): boolean {
  if (coin.collected) return false;
  const cx = char.x + char.width / 2;
  const cy = char.y + char.height / 2;
  const dist = Math.sqrt((cx - coin.x) ** 2 + (cy - coin.y) ** 2);
  return dist < coin.radius + 20;
}

export function updateSpeed(state: GameState): number {
  return Math.min(state.speed + SPEED_INCREMENT, MAX_SPEED);
}

export interface GameState {
  status: 'ready' | 'running' | 'gameover';
  score: number;
  speed: number;
  frameCount: number;
}

export interface Character {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityY: number;
  isJumping: boolean;
  isDucking: boolean;
  animFrame: number;
  animTimer: number;
}

export interface Obstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'rock' | 'log' | 'crate';
}

export interface Coin {
  x: number;
  y: number;
  radius: number;
  collected: boolean;
  animFrame: number;
}

export interface Cloud {
  x: number;
  y: number;
  width: number;
  speed: number;
}

export interface Mountain {
  x: number;
  height: number;
  width: number;
}

export interface Tree {
  x: number;
  height: number;
  width: number;
}

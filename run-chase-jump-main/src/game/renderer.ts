import type { Character, Obstacle, Coin, Cloud, Mountain, Tree, GameState } from './types';

const COLORS = {
  sky: '#87CEEB',
  grass: '#4ADE80',
  grassDark: '#166534',
  coin: '#FACC15',
  coinStroke: '#EA580C',
  obstacle: '#78350F',
  obstacleLight: '#A16207',
  cloud: '#FFFFFF',
  mountain: '#6B7280',
  mountainDark: '#4B5563',
  mountainSnow: '#E5E7EB',
  treeTrunk: '#78350F',
  treeLeaves: '#166534',
  treeLeavesLight: '#22C55E',
  ground: '#92400E',
  maleShirt: '#3B82F6',
  malePants: '#1E3A5F',
  maleSkin: '#FBBF68',
  maleHair: '#1C1917',
  femaleShirt: '#EC4899',
  femaleSari: '#A855F7',
  femaleSkin: '#FBBF68',
  femaleHair: '#1C1917',
  bamboo: '#65A30D',
  bambooLight: '#84CC16',
};

export function drawSky(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const gradient = ctx.createLinearGradient(0, 0, 0, h * 0.7);
  gradient.addColorStop(0, '#5BB8E8');
  gradient.addColorStop(1, COLORS.sky);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
}

export function drawClouds(ctx: CanvasRenderingContext2D, clouds: Cloud[]) {
  ctx.fillStyle = COLORS.cloud;
  for (const c of clouds) {
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, c.width * 0.5, c.width * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(c.x - c.width * 0.25, c.y + 5, c.width * 0.3, c.width * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(c.x + c.width * 0.25, c.y + 3, c.width * 0.35, c.width * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

export function drawMountains(ctx: CanvasRenderingContext2D, mountains: Mountain[], groundY: number) {
  for (const m of mountains) {
    // Mountain body
    ctx.fillStyle = COLORS.mountain;
    ctx.beginPath();
    ctx.moveTo(m.x - m.width / 2, groundY);
    ctx.lineTo(m.x, groundY - m.height);
    ctx.lineTo(m.x + m.width / 2, groundY);
    ctx.closePath();
    ctx.fill();

    // Snow cap
    ctx.fillStyle = COLORS.mountainSnow;
    ctx.beginPath();
    ctx.moveTo(m.x - m.width * 0.08, groundY - m.height + m.height * 0.15);
    ctx.lineTo(m.x, groundY - m.height);
    ctx.lineTo(m.x + m.width * 0.08, groundY - m.height + m.height * 0.15);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawTrees(ctx: CanvasRenderingContext2D, trees: Tree[], groundY: number) {
  for (const t of trees) {
    // Trunk
    ctx.fillStyle = COLORS.treeTrunk;
    ctx.fillRect(t.x - 4, groundY - t.height * 0.4, 8, t.height * 0.4);
    // Leaves layers
    ctx.fillStyle = COLORS.treeLeaves;
    ctx.beginPath();
    ctx.moveTo(t.x - t.width * 0.5, groundY - t.height * 0.35);
    ctx.lineTo(t.x, groundY - t.height);
    ctx.lineTo(t.x + t.width * 0.5, groundY - t.height * 0.35);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = COLORS.treeLeavesLight;
    ctx.beginPath();
    ctx.moveTo(t.x - t.width * 0.4, groundY - t.height * 0.55);
    ctx.lineTo(t.x, groundY - t.height * 0.95);
    ctx.lineTo(t.x + t.width * 0.4, groundY - t.height * 0.55);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawGround(ctx: CanvasRenderingContext2D, w: number, groundY: number, h: number, offset: number) {
  // Grass
  ctx.fillStyle = COLORS.grass;
  ctx.fillRect(0, groundY, w, h - groundY);
  
  // Dark grass line
  ctx.fillStyle = COLORS.grassDark;
  ctx.fillRect(0, groundY, w, 4);
  
  // Ground pattern
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, groundY + 20, w, h - groundY - 20);
  
  // Ground lines
  ctx.strokeStyle = '#7C2D12';
  ctx.lineWidth = 1;
  for (let i = 0; i < w + 40; i += 40) {
    const x = ((i - offset * 3) % (w + 40) + w + 40) % (w + 40) - 20;
    ctx.beginPath();
    ctx.moveTo(x, groundY + 25);
    ctx.lineTo(x + 15, groundY + 25);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 10, groundY + 35);
    ctx.lineTo(x + 30, groundY + 35);
    ctx.stroke();
  }
}

function drawStickFigure(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  char: Character,
  isMale: boolean,
  animFrame: number,
  isRunning: boolean
) {
  const scale = char.height / 60;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const skinColor = isMale ? COLORS.maleSkin : COLORS.femaleSkin;
  const hairColor = isMale ? COLORS.maleHair : COLORS.femaleHair;
  const topColor = isMale ? COLORS.maleShirt : COLORS.femaleShirt;
  const bottomColor = isMale ? COLORS.malePants : COLORS.femaleSari;

  if (char.isDucking) {
    // Duck-slide pose — character crouches low, knees bent, head ducked, same full size
    const slideAnim = isRunning ? Math.sin(animFrame * 0.2) * 2 : 0;

    // Head (ducked down low)
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.arc(5, -28 + slideAnim, 9, 0, Math.PI * 2);
    ctx.fill();
    // Hair
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.arc(5, -31 + slideAnim, 9, Math.PI, Math.PI * 2);
    ctx.fill();
    if (!isMale) {
      ctx.fillRect(-3, -33 + slideAnim, 4, 18);
      ctx.fillRect(10, -33 + slideAnim, 3, 13);
    }
    // Eyes (looking forward)
    ctx.fillStyle = '#000';
    ctx.fillRect(10, -30 + slideAnim, 2, 2);

    // Body — hunched forward
    ctx.save();
    ctx.translate(2, -24 + slideAnim);
    ctx.rotate(0.4); // lean forward
    ctx.fillStyle = topColor;
    ctx.fillRect(-6, 0, 12, 16);
    ctx.restore();

    // Arms — tucked in front
    ctx.fillStyle = skinColor;
    ctx.save();
    ctx.translate(8, -18 + slideAnim);
    ctx.rotate(0.6);
    ctx.fillRect(-2, 0, 4, 12);
    ctx.restore();
    ctx.save();
    ctx.translate(-2, -16 + slideAnim);
    ctx.rotate(0.3);
    ctx.fillRect(-2, 0, 4, 10);
    ctx.restore();

    // Legs — bent at knees, feet sliding forward
    ctx.fillStyle = bottomColor;
    // Front leg — extended forward
    ctx.save();
    ctx.translate(6, -8);
    ctx.rotate(1.2);
    ctx.fillRect(-3, 0, 6, 16);
    ctx.fillStyle = '#000';
    ctx.fillRect(-3, 14, 6, 3);
    ctx.restore();
    // Back leg — tucked under
    ctx.save();
    ctx.translate(-2, -8);
    ctx.rotate(0.5);
    ctx.fillStyle = bottomColor;
    ctx.fillRect(-3, 0, 6, 14);
    ctx.fillStyle = '#000';
    ctx.fillRect(-3, 12, 6, 3);
    ctx.restore();

    // Dust/slide trail
    ctx.fillStyle = 'rgba(180, 160, 120, 0.4)';
    for (let i = 0; i < 5; i++) {
      const dx = -10 - Math.random() * 25;
      const dy = -2 + Math.random() * 6;
      ctx.beginPath();
      ctx.arc(dx, dy, 2 + Math.random() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Running / standing pose
    const legSwing = isRunning ? Math.sin(animFrame * 0.3) * 15 : 0;
    const armSwing = isRunning ? Math.sin(animFrame * 0.3) * 20 : 0;
    const bobY = isRunning ? Math.abs(Math.sin(animFrame * 0.3)) * 3 : 0;

    // Head
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.arc(0, -48 + bobY, 9, 0, Math.PI * 2);
    ctx.fill();
    // Hair
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.arc(0, -51 + bobY, 9, Math.PI, Math.PI * 2);
    ctx.fill();
    if (!isMale) {
      // Long hair
      ctx.fillRect(-8, -52 + bobY, 4, 20);
      ctx.fillRect(5, -52 + bobY, 3, 15);
    }
    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(3, -50 + bobY, 2, 2);
    // Mouth
    if (isMale && isRunning) {
      ctx.beginPath();
      ctx.arc(5, -44 + bobY, 2, 0, Math.PI);
      ctx.stroke();
    }

    // Body
    ctx.fillStyle = topColor;
    ctx.fillRect(-6, -38 + bobY, 12, 18);

    // Arms
    ctx.save();
    ctx.translate(5, -35 + bobY);
    ctx.rotate((armSwing * Math.PI) / 180);
    ctx.fillStyle = skinColor;
    ctx.fillRect(-2, 0, 4, 16);
    ctx.restore();

    ctx.save();
    ctx.translate(-5, -35 + bobY);
    ctx.rotate((-armSwing * Math.PI) / 180);
    ctx.fillStyle = skinColor;
    ctx.fillRect(-2, 0, 4, 16);

    // Female bamboo in left hand
    if (!isMale) {
      ctx.fillStyle = COLORS.bamboo;
      const bambooSwing = Math.sin(animFrame * 0.4) * 10;
      ctx.save();
      ctx.rotate((-30 + bambooSwing) * Math.PI / 180);
      ctx.fillRect(-2, 10, 4, 35);
      ctx.fillStyle = COLORS.bambooLight;
      ctx.fillRect(-1, 10, 2, 35);
      ctx.restore();
    }
    ctx.restore();

    // Legs
    ctx.save();
    ctx.translate(3, -20 + bobY);
    ctx.rotate((legSwing * Math.PI) / 180);
    ctx.fillStyle = bottomColor;
    ctx.fillRect(-3, 0, 6, 18);
    ctx.fillStyle = '#000';
    ctx.fillRect(-3, 16, 6, 3);
    ctx.restore();

    ctx.save();
    ctx.translate(-3, -20 + bobY);
    ctx.rotate((-legSwing * Math.PI) / 180);
    ctx.fillStyle = bottomColor;
    ctx.fillRect(-3, 0, 6, 18);
    ctx.fillStyle = '#000';
    ctx.fillRect(-3, 16, 6, 3);
    ctx.restore();
  }

  ctx.restore();
}

export function drawMaleCharacter(ctx: CanvasRenderingContext2D, char: Character, isRunning: boolean) {
  drawStickFigure(ctx, char.x, char.y + char.height, char, true, char.animFrame, isRunning);
}

export function drawFemaleCharacter(ctx: CanvasRenderingContext2D, char: Character, isRunning: boolean) {
  drawStickFigure(ctx, char.x, char.y + char.height, char, false, char.animFrame, isRunning);
}

export function drawObstacle(ctx: CanvasRenderingContext2D, obs: Obstacle) {
  ctx.fillStyle = COLORS.obstacle;
  
  if (obs.type === 'rock') {
    ctx.beginPath();
    ctx.moveTo(obs.x, obs.y + obs.height);
    ctx.lineTo(obs.x + obs.width * 0.2, obs.y);
    ctx.lineTo(obs.x + obs.width * 0.8, obs.y);
    ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#9CA3AF';
    ctx.beginPath();
    ctx.moveTo(obs.x + obs.width * 0.3, obs.y + obs.height * 0.3);
    ctx.lineTo(obs.x + obs.width * 0.5, obs.y + obs.height * 0.1);
    ctx.lineTo(obs.x + obs.width * 0.7, obs.y + obs.height * 0.3);
    ctx.closePath();
    ctx.fill();
  } else if (obs.type === 'log') {
    ctx.fillStyle = COLORS.obstacle;
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    ctx.fillStyle = COLORS.obstacleLight;
    ctx.beginPath();
    ctx.ellipse(obs.x + obs.width, obs.y + obs.height / 2, obs.height / 2, obs.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(obs.x + obs.width, obs.y + obs.height / 2, obs.height * 0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(obs.x + obs.width, obs.y + obs.height / 2, obs.height * 0.15, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Crate
    ctx.fillStyle = COLORS.obstacleLight;
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    ctx.strokeStyle = COLORS.obstacle;
    ctx.lineWidth = 2;
    ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
    ctx.beginPath();
    ctx.moveTo(obs.x, obs.y);
    ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
    ctx.moveTo(obs.x + obs.width, obs.y);
    ctx.lineTo(obs.x, obs.y + obs.height);
    ctx.stroke();
  }
}

export function drawCoin(ctx: CanvasRenderingContext2D, coin: Coin) {
  if (coin.collected) return;
  const wobble = Math.sin(coin.animFrame * 0.1) * 0.2 + 0.8;
  
  ctx.save();
  ctx.translate(coin.x, coin.y);
  ctx.scale(wobble, 1);
  
  // Glow
  ctx.shadowColor = COLORS.coin;
  ctx.shadowBlur = 8;
  
  ctx.fillStyle = COLORS.coin;
  ctx.strokeStyle = COLORS.coinStroke;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, coin.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  
  ctx.shadowBlur = 0;
  
  // $ sign
  ctx.fillStyle = COLORS.coinStroke;
  ctx.font = `bold ${coin.radius}px 'Press Start 2P', monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$', 0, 1);
  
  ctx.restore();
}

export function drawUI(ctx: CanvasRenderingContext2D, state: GameState, w: number) {
  // Title
  ctx.font = "bold 28px 'Baloo Da 2', cursive";
  ctx.fillStyle = '#EF4444';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;
  ctx.fillText('দৌড়াও CR দৌড়াও...', w / 2, 40);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // Score
  ctx.font = "14px 'Press Start 2P', monospace";
  ctx.fillStyle = COLORS.coin;
  ctx.textAlign = 'right';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 2;
  ctx.fillText(`🪙 ${state.score}`, w - 20, 35);
  ctx.shadowBlur = 0;
}

export function drawReadyScreen(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(0, 0, w, h);
  
  ctx.font = "bold 36px 'Baloo Da 2', cursive";
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 6;
  ctx.fillText('Tap to Start!', w / 2, h / 2);
  
  ctx.font = "16px 'Baloo Da 2', cursive";
  ctx.fillText('Tap to Jump!', w / 2, h / 2 + 40);
  ctx.shadowBlur = 0;
}

export function drawGameOver(ctx: CanvasRenderingContext2D, w: number, h: number, score: number) {
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 0, w, h);
  
  ctx.font = "bold 48px 'Baloo Da 2', cursive";
  ctx.fillStyle = '#EF4444';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 6;
  ctx.fillText('Game Over!', w / 2, h / 2 - 30);
  
  ctx.font = "24px 'Press Start 2P', monospace";
  ctx.fillStyle = COLORS.coin;
  ctx.fillText(`Score: ${score}`, w / 2, h / 2 + 20);
  
  ctx.font = "20px 'Baloo Da 2', cursive";
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('Tap to Restart', w / 2, h / 2 + 60);
  ctx.shadowBlur = 0;
}

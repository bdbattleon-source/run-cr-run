import { useRef, useEffect, useCallback } from 'react'; // tap-only controls
import type { GameState, Character, Obstacle, Coin, Cloud, Mountain, Tree } from '../game/types';
import {
  createInitialState, createMaleCharacter, createFemaleCharacter,
  generateClouds, generateMountains, generateTrees,
  jump, updateCharacter, spawnObstacle, spawnCoin,
  updateObstacles, updateCoins, updateClouds, updateMountains, updateTrees,
  checkCollision, checkCoinCollection, updateSpeed,
} from '../game/engine';
import {
  drawSky, drawClouds, drawMountains, drawTrees, drawGround,
  drawMaleCharacter, drawFemaleCharacter, drawObstacle, drawCoin,
  drawUI, drawReadyScreen, drawGameOver,
} from '../game/renderer';

const GameCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(createInitialState());
  const maleRef = useRef<Character | null>(null);
  const femaleRef = useRef<Character | null>(null);
  const obstaclesRef = useRef<Obstacle[]>([]);
  const coinsRef = useRef<Coin[]>([]);
  const cloudsRef = useRef<Cloud[]>([]);
  const mountainsRef = useRef<Mountain[]>([]);
  const treesRef = useRef<Tree[]>([]);
  const animRef = useRef<number>(0);
  const scrollOffsetRef = useRef<number>(0);
  const obstacleTimerRef = useRef<number>(0);
  const coinTimerRef = useRef<number>(0);

  const initGame = useCallback((w: number, h: number) => {
    stateRef.current = createInitialState();
    maleRef.current = createMaleCharacter(w, h);
    femaleRef.current = createFemaleCharacter(w, h);
    obstaclesRef.current = [];
    coinsRef.current = [];
    cloudsRef.current = generateClouds(w, h);
    mountainsRef.current = generateMountains(w, h);
    treesRef.current = generateTrees(w, h);
    scrollOffsetRef.current = 0;
    obstacleTimerRef.current = 0;
    coinTimerRef.current = 0;
  }, []);

  const handleTap = useCallback(() => {
    const state = stateRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (state.status === 'gameover') {
      initGame(canvas.width, canvas.height);
      return;
    }

    if (state.status === 'ready') {
      state.status = 'running';
      return;
    }

    if (maleRef.current) {
      jump(maleRef.current);
    }
  }, [initGame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (stateRef.current.status === 'ready') {
        initGame(canvas.width, canvas.height);
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const gameLoop = () => {
      const w = canvas.width;
      const h = canvas.height;
      const state = stateRef.current;
      const male = maleRef.current;
      const female = femaleRef.current;
      const groundY = h * 0.75;

      if (!male || !female) { animRef.current = requestAnimationFrame(gameLoop); return; }

      // Clear & draw background
      drawSky(ctx, w, h);
      
      const isRunning = state.status === 'running';

      if (isRunning) {
        state.frameCount++;
        scrollOffsetRef.current += state.speed;
        state.speed = updateSpeed(state);

        // Spawn obstacles
        obstacleTimerRef.current++;
        if (obstacleTimerRef.current > 90 + Math.random() * 60) {
          obstaclesRef.current.push(spawnObstacle(w, h));
          obstacleTimerRef.current = 0;
        }

        // Spawn coins
        coinTimerRef.current++;
        if (coinTimerRef.current > 50 + Math.random() * 40) {
          coinsRef.current.push(spawnCoin(w, h));
          coinTimerRef.current = 0;
        }

        // Update world
        cloudsRef.current = updateClouds(cloudsRef.current, w);
        mountainsRef.current = updateMountains(mountainsRef.current, state.speed, w);
        treesRef.current = updateTrees(treesRef.current, state.speed, w);
        obstaclesRef.current = updateObstacles(obstaclesRef.current, state.speed);
        coinsRef.current = updateCoins(coinsRef.current, state.speed);

        // Update characters
        updateCharacter(male, h, true);
        updateCharacter(female, h, true);
        female.animFrame = male.animFrame;

        // Check collisions
        for (const obs of obstaclesRef.current) {
          if (checkCollision(male, obs)) {
            state.status = 'gameover';
          }
        }

        // Check coin collection
        for (const coin of coinsRef.current) {
          if (checkCoinCollection(male, coin)) {
            coin.collected = true;
            state.score += 10;
          }
        }
      }

      // Draw layers (back to front)
      drawClouds(ctx, cloudsRef.current);
      drawMountains(ctx, mountainsRef.current, groundY);
      drawTrees(ctx, treesRef.current, groundY);
      drawGround(ctx, w, groundY, h, scrollOffsetRef.current);

      // Draw game objects
      for (const obs of obstaclesRef.current) drawObstacle(ctx, obs);
      for (const coin of coinsRef.current) drawCoin(ctx, coin);

      // Draw characters
      drawFemaleCharacter(ctx, female, isRunning);
      drawMaleCharacter(ctx, male, isRunning);

      // Draw UI
      drawUI(ctx, state, w);

      if (state.status === 'ready') drawReadyScreen(ctx, w, h);
      if (state.status === 'gameover') drawGameOver(ctx, w, h, state.score);

      animRef.current = requestAnimationFrame(gameLoop);
    };

    animRef.current = requestAnimationFrame(gameLoop);

    const handleClick = () => handleTap();
    const handleTouch = (e: TouchEvent) => { e.preventDefault(); handleTap(); };
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        handleTap();
      }
    };

    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('touchstart', handleTouch, { passive: false });
    window.addEventListener('keydown', handleKey);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('click', handleClick);
      canvas.removeEventListener('touchstart', handleTouch);
      window.removeEventListener('keydown', handleKey);
    };
  }, [initGame, handleTap]);

  return (
    <canvas
      ref={canvasRef}
      className="block w-full h-full cursor-pointer"
      style={{ touchAction: 'manipulation' }}
    />
  );
};

export default GameCanvas;

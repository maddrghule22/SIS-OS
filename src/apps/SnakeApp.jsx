import React, { useState, useEffect, useRef } from 'react';
import { Gamepad2, RotateCcw, Play, Pause } from 'lucide-react';

export const SnakeApp = () => {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('SIS_SNAKE_HIGH')) || 0);
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const snakeRef = useRef([{ x: 10, y: 10 }]);
  const foodRef = useRef({ x: 15, y: 15 });
  const dirRef = useRef({ x: 1, y: 0 });

  const GRID_SIZE = 20;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isPlaying) return;
      if (e.key === 'ArrowUp' || e.key === 'w') {
        if (dirRef.current.y === 0) dirRef.current = { x: 0, y: -1 };
      } else if (e.key === 'ArrowDown' || e.key === 's') {
        if (dirRef.current.y === 0) dirRef.current = { x: 0, y: 1 };
      } else if (e.key === 'ArrowLeft' || e.key === 'a') {
        if (dirRef.current.x === 0) dirRef.current = { x: -1, y: 0 };
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        if (dirRef.current.x === 0) dirRef.current = { x: 1, y: 0 };
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const interval = setInterval(() => {
      const snake = [...snakeRef.current];
      const head = {
        x: snake[0].x + dirRef.current.x,
        y: snake[0].y + dirRef.current.y
      };

      // Wall collision check
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        setGameOver(true);
        setIsPlaying(false);
        return;
      }

      // Self collision check
      if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        setGameOver(true);
        setIsPlaying(false);
        return;
      }

      snake.unshift(head);

      // Food collision check
      if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
        setScore(prev => {
          const next = prev + 10;
          if (next > highScore) {
            setHighScore(next);
            localStorage.setItem('SIS_SNAKE_HIGH', String(next));
          }
          return next;
        });
        foodRef.current = {
          x: Math.floor(Math.random() * GRID_SIZE),
          y: Math.floor(Math.random() * GRID_SIZE)
        };
      } else {
        snake.pop();
      }

      snakeRef.current = snake;
      drawGame();
    }, 120);

    return () => clearInterval(interval);
  }, [isPlaying, gameOver, highScore]);

  const drawGame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cellSize = canvas.width / GRID_SIZE;

    // Clear grid background
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw snake
    snakeRef.current.forEach((segment, i) => {
      ctx.fillStyle = i === 0 ? '#00f2fe' : '#4facfe';
      ctx.fillRect(segment.x * cellSize + 1, segment.y * cellSize + 1, cellSize - 2, cellSize - 2);
    });

    // Draw food
    ctx.fillStyle = '#ff0055';
    ctx.beginPath();
    ctx.arc(
      foodRef.current.x * cellSize + cellSize / 2,
      foodRef.current.y * cellSize + cellSize / 2,
      cellSize / 2 - 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
  };

  const handleStart = () => {
    snakeRef.current = [{ x: 10, y: 10 }];
    foodRef.current = { x: 15, y: 15 };
    dirRef.current = { x: 1, y: 0 };
    setScore(0);
    setGameOver(false);
    setIsPlaying(true);
    setTimeout(drawGame, 50);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', background: '#070a12', padding: '16px', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', width: '320px', fontSize: '14px', fontWeight: 'bold' }}>
        <span style={{ color: 'var(--accent-color)' }}>Score: {score}</span>
        <span style={{ color: 'var(--text-muted)' }}>High Score: {highScore}</span>
      </div>

      <div style={{ position: 'relative', width: 320, height: 320 }}>
        <canvas
          ref={canvasRef}
          width={320}
          height={320}
          style={{ border: '2px solid var(--glass-border)', borderRadius: 'var(--radius-md)' }}
        />

        {(!isPlaying || gameOver) && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(7, 10, 18, 0.85)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              borderRadius: 'var(--radius-md)'
            }}
          >
            <Gamepad2 size={42} color="var(--accent-color)" />
            <h3 style={{ fontSize: '18px', fontWeight: 'bold' }}>
              {gameOver ? 'Game Over!' : 'Retro Snake Arcade'}
            </h3>
            <button
              onClick={handleStart}
              style={{
                padding: '10px 20px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--accent-color)',
                color: '#000',
                fontWeight: 'bold',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              {gameOver ? <RotateCcw size={16} /> : <Play size={16} />}
              {gameOver ? 'Try Again' : 'Play Game'}
            </button>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Use WASD or Arrow Keys to Move</span>
          </div>
        )}
      </div>
    </div>
  );
};

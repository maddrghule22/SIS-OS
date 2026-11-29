import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, RotateCcw, Volume2, VolumeX, Map as MapIcon } from 'lucide-react';

// 1 = Steel Tech Wall, 2 = Hell Brick, 3 = Hazard Gate, 4 = Exit Portal
const MAP_E1M1 = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 4, 1],
  [1, 0, 0, 0, 0, 0, 3, 0, 0, 2, 2, 0, 2, 0, 0, 1],
  [1, 0, 0, 2, 2, 0, 1, 0, 0, 2, 0, 0, 2, 0, 0, 1],
  [1, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 2, 0, 1],
  [1, 1, 3, 1, 0, 0, 1, 1, 0, 0, 2, 2, 2, 2, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 2, 2, 0, 0, 0, 3, 0, 0, 1, 1, 0, 1, 1, 1],
  [1, 0, 2, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 2, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1, 0, 0, 2, 0, 1],
  [1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 2, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
];

const INITIAL_ENEMIES = [
  { id: 1, x: 4.5, y: 4.5, hp: 60, maxHp: 60, alive: true, hitFlash: 0, type: 'imp' },
  { id: 2, x: 8.5, y: 3.5, hp: 60, maxHp: 60, alive: true, hitFlash: 0, type: 'imp' },
  { id: 3, x: 11.5, y: 4.5, hp: 90, maxHp: 90, alive: true, hitFlash: 0, type: 'demon' },
  { id: 4, x: 5.5, y: 10.5, hp: 60, maxHp: 60, alive: true, hitFlash: 0, type: 'imp' },
  { id: 5, x: 12.5, y: 11.5, hp: 90, maxHp: 90, alive: true, hitFlash: 0, type: 'demon' },
  { id: 6, x: 13.5, y: 2.5, hp: 120, maxHp: 120, alive: true, hitFlash: 0, type: 'baron' }
];

const INITIAL_PICKUPS = [
  { id: 'p1', x: 2.5, y: 8.5, kind: 'ammo', amount: 12, collected: false },
  { id: 'p2', x: 9.5, y: 7.5, kind: 'medkit', amount: 25, collected: false },
  { id: 'p3', x: 11.5, y: 13.5, kind: 'ammo', amount: 16, collected: false }
];

export const DoomApp = () => {
  const canvasRef = useRef(null);
  const [hud, setHud] = useState({
    health: 100,
    armor: 50,
    ammo: 32,
    kills: 0,
    totalEnemies: INITIAL_ENEMIES.length,
    status: 'playing', // 'playing' | 'victory' | 'dead'
    message: 'E1M1: SIS HANGAR — ELIMINATE HOSTILES & REACH EXIT'
  });
  const [muted, setMuted] = useState(false);
  const [showMinimap, setShowMinimap] = useState(true);

  const gameRef = useRef(null);

  const playSound = (freq, duration, type = 'sawtooth', gainVal = 0.08) => {
    if (muted || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * 0.25), ctx.currentTime + duration);
      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (_) {}
  };

  const resetGame = () => {
    gameRef.current = {
      px: 2.2,
      py: 2.2,
      pa: 0.4, // angle in radians
      health: 100,
      armor: 50,
      ammo: 32,
      kills: 0,
      muzzleFlash: 0,
      weaponBob: 0,
      damageFlash: 0,
      keys: {},
      enemies: JSON.parse(JSON.stringify(INITIAL_ENEMIES)),
      pickups: JSON.parse(JSON.stringify(INITIAL_PICKUPS)),
      status: 'playing',
      lastDamageTick: 0
    };
    setHud({
      health: 100,
      armor: 50,
      ammo: 32,
      kills: 0,
      totalEnemies: INITIAL_ENEMIES.length,
      status: 'playing',
      message: 'E1M1: SIS HANGAR — ELIMINATE HOSTILES & REACH EXIT'
    });
  };

  const fireWeapon = () => {
    const g = gameRef.current;
    if (!g || g.status !== 'playing') return;
    if (g.ammo <= 0) {
      playSound(180, 0.08, 'square', 0.04);
      setHud(h => ({ ...h, message: 'OUT OF AMMO! FIND SHELLS!' }));
      return;
    }

    g.ammo -= 1;
    g.muzzleFlash = 6;
    playSound(150, 0.18, 'sawtooth', 0.12);

    // Hitscan check along center ray (+/- 0.14 rad cone)
    let bestEnemy = null;
    let bestDist = Infinity;

    for (const enemy of g.enemies) {
      if (!enemy.alive) continue;
      const dx = enemy.x - g.px;
      const dy = enemy.y - g.py;
      const dist = Math.hypot(dx, dy);
      let angleDiff = Math.atan2(dy, dx) - g.pa;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

      if (Math.abs(angleDiff) < 0.16 && dist < bestDist) {
        // Check wall occlusion
        let blocked = false;
        const steps = Math.floor(dist * 10);
        for (let s = 1; s < steps; s++) {
          const cx = Math.floor(g.px + (dx * s) / steps);
          const cy = Math.floor(g.py + (dy * s) / steps);
          if (MAP_E1M1[cy]?.[cx] > 0) {
            blocked = true;
            break;
          }
        }
        if (!blocked) {
          bestDist = dist;
          bestEnemy = enemy;
        }
      }
    }

    if (bestEnemy) {
      const dmg = Math.max(20, Math.round(55 - bestDist * 3));
      bestEnemy.hp -= dmg;
      bestEnemy.hitFlash = 8;
      playSound(95, 0.14, 'square', 0.08);
      if (bestEnemy.hp <= 0) {
        bestEnemy.alive = false;
        g.kills += 1;
      }
    }

    setHud(h => ({
      ...h,
      ammo: g.ammo,
      kills: g.kills,
      message: bestEnemy
        ? (bestEnemy.alive ? 'DIRECT HIT!' : 'HOSTILE ELIMINATED!')
        : h.message
    }));
  };

  useEffect(() => {
    resetGame();

    const onKeyDown = (e) => {
      if (!gameRef.current) return;
      const k = e.key.toLowerCase();
      gameRef.current.keys[k] = true;
      if (k === ' ' || k === 'f') {
        e.preventDefault();
        fireWeapon();
      } else if (k === 'm') {
        setShowMinimap(prev => !prev);
      } else if (k === 'r') {
        resetGame();
      }
    };

    const onKeyUp = (e) => {
      if (!gameRef.current) return;
      gameRef.current.keys[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let animId = null;
    const FOV = Math.PI / 3;
    const WIDTH = 640;
    const HEIGHT = 360;

    const loop = (now) => {
      const canvas = canvasRef.current;
      const g = gameRef.current;
      if (!canvas || !g) {
        animId = requestAnimationFrame(loop);
        return;
      }
      const ctx = canvas.getContext('2d');

      if (g.status === 'playing') {
        const moveSpeed = 0.055;
        const rotSpeed = 0.045;
        let moved = false;

        if (g.keys['arrowleft'] || g.keys['a']) g.pa -= rotSpeed;
        if (g.keys['arrowright'] || g.keys['d']) g.pa += rotSpeed;

        let nx = g.px;
        let ny = g.py;
        if (g.keys['w'] || g.keys['arrowup']) {
          nx += Math.cos(g.pa) * moveSpeed;
          ny += Math.sin(g.pa) * moveSpeed;
          moved = true;
        }
        if (g.keys['s'] || g.keys['arrowdown']) {
          nx -= Math.cos(g.pa) * moveSpeed;
          ny -= Math.sin(g.pa) * moveSpeed;
          moved = true;
        }
        if (g.keys['q']) {
          nx += Math.cos(g.pa - Math.PI / 2) * moveSpeed;
          ny += Math.sin(g.pa - Math.PI / 2) * moveSpeed;
          moved = true;
        }
        if (g.keys['e']) {
          nx += Math.cos(g.pa + Math.PI / 2) * moveSpeed;
          ny += Math.sin(g.pa + Math.PI / 2) * moveSpeed;
          moved = true;
        }

        // Collision check
        const tileX = MAP_E1M1[Math.floor(g.py)]?.[Math.floor(nx)];
        const tileY = MAP_E1M1[Math.floor(ny)]?.[Math.floor(g.px)];
        if (tileX === 0) g.px = nx;
        if (tileY === 0) g.py = ny;

        // Check exit portal (tile 4 nearby)
        if (tileX === 4 || tileY === 4 || (g.px > 13.5 && g.py < 2.2)) {
          g.status = 'victory';
          playSound(523, 0.3, 'triangle', 0.1);
          setHud(h => ({ ...h, status: 'victory', message: 'LEVEL E1M1 COMPLETE! SIS HANGAR CLEARED!' }));
        }

        if (moved) g.weaponBob += 0.22;

        // Pickups
        for (const p of g.pickups) {
          if (p.collected) continue;
          if (Math.hypot(p.x - g.px, p.y - g.py) < 0.7) {
            p.collected = true;
            playSound(660, 0.12, 'sine', 0.08);
            if (p.kind === 'ammo') g.ammo += p.amount;
            if (p.kind === 'medkit') g.health = Math.min(100, g.health + p.amount);
            setHud(h => ({ ...h, ammo: g.ammo, health: g.health, message: `PICKED UP ${p.kind.toUpperCase()} (+${p.amount})` }));
          }
        }

        // Enemy AI
        for (const enemy of g.enemies) {
          if (!enemy.alive) continue;
          if (enemy.hitFlash > 0) enemy.hitFlash--;
          const dist = Math.hypot(g.px - enemy.x, g.py - enemy.y);
          if (dist < 6.5 && dist > 0.85) {
            const ex = enemy.x + ((g.px - enemy.x) / dist) * 0.015;
            const ey = enemy.y + ((g.py - enemy.y) / dist) * 0.015;
            if (MAP_E1M1[Math.floor(ey)]?.[Math.floor(ex)] === 0) {
              enemy.x = ex;
              enemy.y = ey;
            }
          }
          if (dist <= 0.95 && now - g.lastDamageTick > 900) {
            g.lastDamageTick = now;
            g.damageFlash = 8;
            const dmg = 8;
            if (g.armor > 0) {
              g.armor = Math.max(0, g.armor - 4);
              g.health = Math.max(0, g.health - 4);
            } else {
              g.health = Math.max(0, g.health - dmg);
            }
            playSound(75, 0.15, 'sawtooth', 0.1);
            if (g.health <= 0) {
              g.status = 'dead';
              setHud(h => ({ ...h, health: 0, armor: g.armor, status: 'dead', message: 'YOU DIED — PRESS R TO RESTART' }));
            } else {
              setHud(h => ({ ...h, health: g.health, armor: g.armor }));
            }
          }
        }
      }

      if (g.muzzleFlash > 0) g.muzzleFlash--;
      if (g.damageFlash > 0) g.damageFlash--;

      // Render Ceiling & Floor
      const skyGrad = ctx.createLinearGradient(0, 0, 0, HEIGHT / 2);
      skyGrad.addColorStop(0, '#09090b');
      skyGrad.addColorStop(1, '#271216');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, WIDTH, HEIGHT / 2);

      const floorGrad = ctx.createLinearGradient(0, HEIGHT / 2, 0, HEIGHT);
      floorGrad.addColorStop(0, '#18181b');
      floorGrad.addColorStop(1, '#3f3f46');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, HEIGHT / 2, WIDTH, HEIGHT / 2);

      // Raycasting Walls (Z-buffer stored for sprites)
      const zBuffer = new Float32Array(WIDTH);
      for (let x = 0; x < WIDTH; x++) {
        const rayAngle = g.pa - FOV / 2 + (x / WIDTH) * FOV;
        const cos = Math.cos(rayAngle);
        const sin = Math.sin(rayAngle);

        let dist = 0;
        let hitWall = 0;
        let side = 0;
        let rx = g.px;
        let ry = g.py;

        while (dist < 20) {
          dist += 0.03;
          rx = g.px + cos * dist;
          ry = g.py + sin * dist;
          const mx = Math.floor(rx);
          const my = Math.floor(ry);
          const cell = MAP_E1M1[my]?.[mx];
          if (cell > 0) {
            hitWall = cell;
            // Determine horizontal vs vertical face for directional shading
            const fracX = rx - mx;
            const fracY = ry - my;
            side = (Math.min(fracX, 1 - fracX) < Math.min(fracY, 1 - fracY)) ? 1 : 0;
            break;
          }
        }

        const correctedDist = Math.max(0.1, dist * Math.cos(rayAngle - g.pa));
        zBuffer[x] = correctedDist;
        const wallHeight = Math.min(HEIGHT * 2, HEIGHT / correctedDist);
        const top = (HEIGHT - wallHeight) / 2;

        const shade = Math.max(0.18, 1 - correctedDist / 12) * (side ? 0.72 : 1);
        let r = 120, gr = 130, b = 145;
        if (hitWall === 2) { r = 175; gr = 55; b = 45; }
        else if (hitWall === 3) { r = 210; gr = 165; b = 30; }
        else if (hitWall === 4) { r = 30; gr = 220; b = 130; }

        // Procedural brick/panel stripe
        const texX = Math.floor(((side ? ry : rx) * 8) % 2);
        const stripe = texX === 0 ? 1 : 0.9;

        ctx.fillStyle = `rgb(${Math.floor(r * shade * stripe)}, ${Math.floor(gr * shade * stripe)}, ${Math.floor(b * shade * stripe)})`;
        ctx.fillRect(x, top, 1, wallHeight);
      }

      // Sort & Render Sprites (Pickups + Enemies)
      const sprites = [
        ...g.pickups.filter(p => !p.collected).map(p => ({ ...p, spriteKind: 'pickup' })),
        ...g.enemies.filter(e => e.alive).map(e => ({ ...e, spriteKind: 'enemy' }))
      ].map(s => ({
        ...s,
        dist: Math.hypot(s.x - g.px, s.y - g.py)
      })).sort((a, b) => b.dist - a.dist);

      for (const s of sprites) {
        let angle = Math.atan2(s.y - g.py, s.x - g.px) - g.pa;
        while (angle > Math.PI) angle -= Math.PI * 2;
        while (angle < -Math.PI) angle += Math.PI * 2;
        if (Math.abs(angle) > FOV * 0.7) continue;

        const screenX = Math.floor((0.5 + angle / FOV) * WIDTH);
        const size = Math.min(HEIGHT, HEIGHT / Math.max(0.2, s.dist));
        const startX = Math.floor(screenX - size / 4);
        const endX = Math.floor(screenX + size / 4);

        // Visibility check at center column
        if (screenX >= 0 && screenX < WIDTH && s.dist < zBuffer[screenX]) {
          if (s.spriteKind === 'pickup') {
            const topY = HEIGHT / 2 + size * 0.15;
            ctx.fillStyle = s.kind === 'medkit' ? '#22c55e' : '#eab308';
            ctx.fillRect(screenX - size * 0.12, topY, size * 0.24, size * 0.24);
            ctx.fillStyle = '#fff';
            ctx.fillRect(screenX - size * 0.03, topY + size * 0.04, size * 0.06, size * 0.16);
          } else {
            const topY = (HEIGHT - size * 0.8) / 2 + size * 0.1;
            const bodyW = Math.max(4, endX - startX);
            const bodyH = size * 0.72;
            ctx.fillStyle = s.hitFlash > 0
              ? '#ffffff'
              : (s.type === 'baron' ? '#db2777' : s.type === 'demon' ? '#dc2626' : '#ea580c');
            ctx.fillRect(startX, topY, bodyW, bodyH);
            // Glowing demon eyes
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(screenX - bodyW * 0.25, topY + bodyH * 0.18, Math.max(2, bodyW * 0.15), Math.max(2, bodyH * 0.08));
            ctx.fillRect(screenX + bodyW * 0.1, topY + bodyH * 0.18, Math.max(2, bodyW * 0.15), Math.max(2, bodyH * 0.08));
          }
        }
      }

      // Draw Weapon (Doom Shotgun)
      const bobX = Math.sin(g.weaponBob) * 8;
      const bobY = Math.abs(Math.cos(g.weaponBob)) * 8 + (g.muzzleFlash > 0 ? 10 : 0);
      const wx = WIDTH / 2 - 22 + bobX;
      const wy = HEIGHT - 96 + bobY;

      if (g.muzzleFlash > 0) {
        ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
        ctx.beginPath();
        ctx.arc(WIDTH / 2 + bobX, wy - 8, 28, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#334155';
      ctx.fillRect(wx + 8, wy, 28, 70);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(wx + 12, wy - 14, 20, 26);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(wx + 4, wy + 55, 36, 48);

      // Crosshair
      ctx.strokeStyle = 'rgba(0, 242, 254, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(WIDTH / 2 - 7, HEIGHT / 2);
      ctx.lineTo(WIDTH / 2 + 7, HEIGHT / 2);
      ctx.moveTo(WIDTH / 2, HEIGHT / 2 - 7);
      ctx.lineTo(WIDTH / 2, HEIGHT / 2 + 7);
      ctx.stroke();

      // Damage Flash
      if (g.damageFlash > 0) {
        ctx.fillStyle = 'rgba(220, 38, 38, 0.35)';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
      }

      // Optional Minimap
      if (showMinimap) {
        const scale = 6;
        const ox = WIDTH - 16 * scale - 10;
        const oy = 10;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(ox - 2, oy - 2, 16 * scale + 4, 16 * scale + 4);
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const c = MAP_E1M1[y][x];
            if (c > 0) {
              ctx.fillStyle = c === 4 ? '#10b981' : c === 2 ? '#b91c1c' : '#64748b';
              ctx.fillRect(ox + x * scale, oy + y * scale, scale - 0.5, scale - 0.5);
            }
          }
        }
        for (const e of g.enemies) {
          if (!e.alive) continue;
          ctx.fillStyle = '#f97316';
          ctx.fillRect(ox + e.x * scale - 1.5, oy + e.y * scale - 1.5, 3, 3);
        }
        ctx.fillStyle = '#00f2fe';
        ctx.fillRect(ox + g.px * scale - 2, oy + g.py * scale - 2, 4, 4);
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [muted, showMinimap]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#050505', color: '#fff', userSelect: 'none' }}>
      {/* Top Toolbar */}
      <div style={{ padding: '6px 12px', background: '#18181b', borderBottom: '1px solid #27272a', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f87171', fontWeight: 700 }}>
          <Crosshair size={15} /> DOOM (SIS-OS E1M1 ENGINE)
        </div>
        <div style={{ color: '#fbbf24', fontFamily: 'monospace', fontSize: '11px' }}>{hud.message}</div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setShowMinimap(m => !m)} title="Toggle Map (M)" style={{ background: '#27272a', border: 'none', color: '#cbd5e1', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}>
            <MapIcon size={12} /> Map
          </button>
          <button onClick={() => setMuted(m => !m)} title="Toggle Sound" style={{ background: '#27272a', border: 'none', color: '#cbd5e1', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}>
            {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>
          <button onClick={resetGame} title="Restart (R)" style={{ background: '#dc2626', border: 'none', color: '#fff', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}>
            <RotateCcw size={12} /> Restart
          </button>
        </div>
      </div>

      {/* 3D Viewport */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#000', overflow: 'hidden', position: 'relative' }}>
        <canvas
          ref={canvasRef}
          width={640}
          height={360}
          onClick={fireWeapon}
          style={{ width: '100%', height: '100%', objectFit: 'contain', cursor: 'crosshair' }}
        />
        {hud.status !== 'playing' && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.72)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
            <div style={{ fontSize: '28px', fontWeight: 900, color: hud.status === 'victory' ? '#10b981' : '#ef4444', letterSpacing: '2px' }}>
              {hud.status === 'victory' ? 'E1M1 HANGAR CLEARED!' : 'YOU WERE FRAGGED'}
            </div>
            <div style={{ fontSize: '14px', color: '#cbd5e1' }}>Kills: {hud.kills} / {hud.totalEnemies}</div>
            <button onClick={resetGame} style={{ padding: '8px 20px', background: '#dc2626', border: 'none', borderRadius: '6px', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
              Play Again (R)
            </button>
          </div>
        )}
      </div>

      {/* Classic DOOM Status Bar */}
      <div style={{ height: '54px', background: '#27272a', borderTop: '2px solid #52525b', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', alignItems: 'center', textAlign: 'center', fontFamily: 'monospace' }}>
        <div>
          <div style={{ fontSize: '10px', color: '#a1a1aa' }}>AMMO</div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: '#facc15' }}>{hud.ammo}</div>
        </div>
        <div>
          <div style={{ fontSize: '10px', color: '#a1a1aa' }}>HEALTH</div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: hud.health > 30 ? '#ef4444' : '#fca5a5' }}>{hud.health}%</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontSize: '18px' }}>{hud.health > 60 ? '😎' : hud.health > 25 ? '😤' : '🤕'}</div>
          <div style={{ fontSize: '9px', color: '#a1a1aa' }}>WASD / SPACE</div>
        </div>
        <div>
          <div style={{ fontSize: '10px', color: '#a1a1aa' }}>ARMOR</div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: '#38bdf8' }}>{hud.armor}%</div>
        </div>
        <div>
          <div style={{ fontSize: '10px', color: '#a1a1aa' }}>KILLS</div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: '#4ade80' }}>{hud.kills}/{hud.totalEnemies}</div>
        </div>
      </div>
    </div>
  );
};

export default DoomApp;

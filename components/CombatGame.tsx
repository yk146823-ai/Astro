
import React, { useEffect, useRef, useState } from 'react';

interface Point {
  x: number;
  y: number;
}

interface GameObject extends Point {
  radius: number;
  color: string;
  vx: number;
  vy: number;
  hp: number;
}

interface Particle extends Point {
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

interface CombatGameProps {
  onClose: (score: number) => void;
}

const CombatGame: React.FC<CombatGameProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  
  // Game State Refs (for loop performance)
  const gameState = useRef({
    player: { x: 0, y: 0, radius: 20, angle: 0, hp: 100, maxHp: 100 },
    bullets: [] as GameObject[],
    enemies: [] as GameObject[],
    particles: [] as Particle[],
    input: { x: 0, y: 0, firing: false },
    lastShot: 0,
    lastSpawn: 0,
    score: 0,
    isRunning: true,
    camShake: { x: 0, y: 0, intensity: 0 }
  });

  // Joystick State
  const joystickRef = useRef<HTMLDivElement>(null);
  const [joystickPos, setJoystickPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  // --- GAME ENGINE ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize handling
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      // Reset player to center if just starting
      if (gameState.current.player.x === 0) {
        gameState.current.player.x = canvas.width / 2;
        gameState.current.player.y = canvas.height / 2;
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    let animationFrameId: number;

    const render = (timestamp: number) => {
      if (!gameState.current.isRunning) return;

      const state = gameState.current;
      const { width, height } = canvas;

      // Clear & Background
      ctx.fillStyle = '#050510';
      ctx.fillRect(0, 0, width, height);

      // Draw Grid (Cyberpunk effect)
      ctx.strokeStyle = 'rgba(0, 112, 209, 0.1)';
      ctx.lineWidth = 1;
      const gridSize = 50;
      const offsetX = state.camShake.x;
      const offsetY = state.camShake.y;

      ctx.beginPath();
      for (let x = 0; x <= width; x += gridSize) {
        ctx.moveTo(x + offsetX, 0 + offsetY);
        ctx.lineTo(x + offsetX, height + offsetY);
      }
      for (let y = 0; y <= height; y += gridSize) {
        ctx.moveTo(0 + offsetX, y + offsetY);
        ctx.lineTo(width + offsetX, y + offsetY);
      }
      ctx.stroke();

      // Update Player Position
      const speed = 5;
      state.player.x += state.input.x * speed;
      state.player.y += state.input.y * speed;

      // Bounds checking
      state.player.x = Math.max(20, Math.min(width - 20, state.player.x));
      state.player.y = Math.max(20, Math.min(height - 20, state.player.y));

      // Calculate Player Angle (based on movement or facing right default)
      if (state.input.x !== 0 || state.input.y !== 0) {
        state.player.angle = Math.atan2(state.input.y, state.input.x);
      }

      // --- SHOOTING ---
      if (state.input.firing && timestamp - state.lastShot > 150) {
        state.bullets.push({
          x: state.player.x + Math.cos(state.player.angle) * 25,
          y: state.player.y + Math.sin(state.player.angle) * 25,
          vx: Math.cos(state.player.angle) * 12,
          vy: Math.sin(state.player.angle) * 12,
          radius: 4,
          color: '#00FFFF',
          hp: 1
        });
        state.lastShot = timestamp;
        // Recoil shake
        state.camShake.intensity = 2;
      }

      // --- SPAWN ENEMIES ---
      if (timestamp - state.lastSpawn > 1000) { // Spawn every second
        const edge = Math.floor(Math.random() * 4); // 0: top, 1: right, 2: bottom, 3: left
        let ex = 0, ey = 0;
        if (edge === 0) { ex = Math.random() * width; ey = -30; }
        else if (edge === 1) { ex = width + 30; ey = Math.random() * height; }
        else if (edge === 2) { ex = Math.random() * width; ey = height + 30; }
        else { ex = -30; ey = Math.random() * height; }

        state.enemies.push({
          x: ex,
          y: ey,
          vx: 0,
          vy: 0,
          radius: 15 + Math.random() * 10,
          color: '#FF0055',
          hp: 20
        });
        state.lastSpawn = timestamp;
      }

      // --- UPDATE ENTITIES ---
      
      // Bullets
      for (let i = state.bullets.length - 1; i >= 0; i--) {
        const b = state.bullets[i];
        b.x += b.vx;
        b.y += b.vy;
        
        // Remove if off screen
        if (b.x < 0 || b.x > width || b.y < 0 || b.y > height) {
          state.bullets.splice(i, 1);
          continue;
        }

        // Draw Bullet
        ctx.beginPath();
        ctx.arc(b.x + offsetX, b.y + offsetY, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.shadowBlur = 10;
        ctx.shadowColor = b.color;
      }
      ctx.shadowBlur = 0;

      // Enemies
      for (let i = state.enemies.length - 1; i >= 0; i--) {
        const e = state.enemies[i];
        // Move towards player
        const angle = Math.atan2(state.player.y - e.y, state.player.x - e.x);
        e.x += Math.cos(angle) * 2;
        e.y += Math.sin(angle) * 2;

        // Collision with Bullets
        for (let j = state.bullets.length - 1; j >= 0; j--) {
          const b = state.bullets[j];
          const dx = e.x - b.x;
          const dy = e.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < e.radius + b.radius) {
            // Hit!
            state.enemies.splice(i, 1);
            state.bullets.splice(j, 1);
            state.score += 100;
            setScore(state.score);
            
            // Spawn particles
            for(let p=0; p<8; p++) {
              state.particles.push({
                x: e.x,
                y: e.y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 1.0,
                color: '#FF0055',
                size: Math.random() * 4
              });
            }
            state.camShake.intensity = 5;
            break; // Break bullet loop, continuing enemy loop might be unsafe if we spliced enemy, but we spliced enemy so we need to break enemy loop logic essentially. 
            // Actually since we spliced enemy `i`, we must stop processing this enemy.
          }
        }
        if (state.enemies.indexOf(e) === -1) continue; // Enemy died

        // Collision with Player
        const dx = e.x - state.player.x;
        const dy = e.y - state.player.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < e.radius + state.player.radius) {
           state.player.hp -= 1;
           state.camShake.intensity = 8;
           // Push back enemy
           e.x -= Math.cos(angle) * 20;
           e.y -= Math.sin(angle) * 20;
           
           if (state.player.hp <= 0) {
             state.isRunning = false;
             setGameOver(true);
           }
        }

        // Draw Enemy
        ctx.beginPath();
        ctx.rect(e.x - e.radius + offsetX, e.y - e.radius + offsetY, e.radius * 2, e.radius * 2);
        ctx.fillStyle = e.color;
        ctx.fill();
        // Glitch effect
        if (Math.random() > 0.9) {
           ctx.fillStyle = '#FFFFFF';
           ctx.fillRect(e.x - e.radius + offsetX + 5, e.y - e.radius + offsetY, e.radius * 2, 2);
        }
      }

      // Particles
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.05;
        
        if (p.life <= 0) {
          state.particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x + offsetX, p.y + offsetY, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      }

      // --- DRAW PLAYER (ASTRO) ---
      const px = state.player.x + offsetX;
      const py = state.player.y + offsetY;

      // Glow
      ctx.shadowColor = '#0070D1';
      ctx.shadowBlur = 20;
      
      // Body
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(px, py, state.player.radius, 0, Math.PI * 2);
      ctx.fill();

      // Eyes (Visor)
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.roundRect(px - 12, py - 8, 24, 12, 4);
      ctx.fill();

      // Blue Eyes
      ctx.fillStyle = '#00FFFF';
      ctx.shadowColor = '#00FFFF';
      ctx.shadowBlur = 5;
      
      // Animated eyes blinking
      if (Math.random() > 0.05) {
        ctx.beginPath();
        ctx.arc(px - 5, py - 2, 3, 0, Math.PI * 2);
        ctx.arc(px + 5, py - 2, 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Blink
        ctx.fillRect(px - 8, py - 3, 6, 1);
        ctx.fillRect(px + 2, py - 3, 6, 1);
      }
      ctx.shadowBlur = 0;

      // HP Bar above player
      const hpPct = state.player.hp / state.player.maxHp;
      ctx.fillStyle = '#333';
      ctx.fillRect(px - 20, py - 35, 40, 4);
      ctx.fillStyle = hpPct > 0.5 ? '#00FF00' : '#FF0000';
      ctx.fillRect(px - 20, py - 35, 40 * hpPct, 4);

      // Camera Shake Decay
      if (state.camShake.intensity > 0) {
         state.camShake.x = (Math.random() - 0.5) * state.camShake.intensity;
         state.camShake.y = (Math.random() - 0.5) * state.camShake.intensity;
         state.camShake.intensity *= 0.9;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render(0);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // --- INPUT HANDLERS ---

  // Joystick logic
  const handleJoystickStart = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    updateJoystick(e);
  };

  const handleJoystickMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    updateJoystick(e);
  };

  const handleJoystickEnd = () => {
    setIsDragging(false);
    setJoystickPos({ x: 0, y: 0 });
    gameState.current.input.x = 0;
    gameState.current.input.y = 0;
  };

  const updateJoystick = (e: React.MouseEvent | React.TouchEvent) => {
    if (!joystickRef.current) return;
    
    const rect = joystickRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const distance = Math.min(Math.sqrt(dx * dx + dy * dy), 40); // Max radius 40
    const angle = Math.atan2(dy, dx);

    const jx = Math.cos(angle) * distance;
    const jy = Math.sin(angle) * distance;

    setJoystickPos({ x: jx, y: jy });

    // Normalize input -1 to 1
    gameState.current.input.x = jx / 40;
    gameState.current.input.y = jy / 40;
  };

  // Button handlers
  const startFiring = () => gameState.current.input.firing = true;
  const stopFiring = () => gameState.current.input.firing = false;

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center font-tech text-white overflow-hidden select-none">
      {/* Canvas Layer */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full cursor-crosshair"
      />

      {/* UI HUD */}
      <div className="absolute top-4 left-4 bg-blue-900/50 px-4 py-2 rounded border border-blue-500">
        <div className="text-sm text-blue-300">SCORE</div>
        <div className="text-2xl font-bold">{score}</div>
      </div>

      <button 
        onClick={() => onClose(score)}
        className="absolute top-4 right-4 bg-red-900/80 hover:bg-red-700 text-white px-3 py-1 rounded text-xs border border-red-500 z-50"
      >
        EXIT SIMULATION
      </button>

      {/* CONTROLS OVERLAY */}
      <div className="absolute inset-0 pointer-events-none">
        
        {/* Left Joystick Zone */}
        <div className="absolute bottom-8 left-8 w-32 h-32 pointer-events-auto"
             onTouchStart={handleJoystickStart}
             onTouchMove={handleJoystickMove}
             onTouchEnd={handleJoystickEnd}
             onMouseDown={handleJoystickStart}
             onMouseMove={handleJoystickMove}
             onMouseUp={handleJoystickEnd}
             onMouseLeave={handleJoystickEnd}
        >
           {/* Joystick Visual */}
           <div 
             ref={joystickRef}
             className="relative w-full h-full rounded-full bg-white/10 border-2 border-white/30 backdrop-blur-sm flex items-center justify-center"
           >
              <div 
                className="w-12 h-12 rounded-full bg-blue-500 shadow-[0_0_15px_#0070D1]"
                style={{ transform: `translate(${joystickPos.x}px, ${joystickPos.y}px)` }}
              ></div>
           </div>
        </div>

        {/* Right Action Buttons */}
        <div className="absolute bottom-8 right-8 flex gap-4 pointer-events-auto">
           <button 
             onMouseDown={startFiring}
             onMouseUp={stopFiring}
             onMouseLeave={stopFiring}
             onTouchStart={(e) => { e.preventDefault(); startFiring(); }}
             onTouchEnd={(e) => { e.preventDefault(); stopFiring(); }}
             className="w-20 h-20 rounded-full bg-red-500/20 border-2 border-red-500 active:bg-red-500/80 flex items-center justify-center shadow-[0_0_20px_rgba(255,0,85,0.4)]"
           >
             <span className="text-xs font-bold">FIRE</span>
           </button>
        </div>

        {/* Helper Text */}
        <div className="absolute bottom-4 w-full text-center text-white/30 text-xs">
           USE JOYSTICK TO MOVE • TAP BUTTON TO SHOOT
        </div>
      </div>

      {/* Game Over Screen */}
      {gameOver && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center animate-in fade-in zoom-in duration-300 z-50">
          <h2 className="text-5xl font-bold text-red-500 mb-4 shadow-red-500 drop-shadow-lg">MISSION FAILED</h2>
          <p className="text-xl mb-8">Astro took too much damage!</p>
          <div className="text-2xl mb-8">FINAL SCORE: {score}</div>
          <div className="flex gap-4">
            <button 
              onClick={() => window.location.reload()} // Simple reload for retry
              className="px-8 py-3 bg-white text-black font-bold rounded hover:scale-105 transition-transform"
            >
              RETRY
            </button>
            <button 
              onClick={() => onClose(score)}
              className="px-8 py-3 bg-blue-600 text-white font-bold rounded hover:scale-105 transition-transform"
            >
              RETURN TO BASE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CombatGame;

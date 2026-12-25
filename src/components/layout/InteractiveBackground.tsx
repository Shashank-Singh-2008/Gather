'use client';

import React, { useEffect, useRef } from 'react';
import { useTheme } from '@/components/theme/ThemeProvider';

interface GridNode {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface ConstellationParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  alpha: number;
  pulsePhase: number;
  pulseSpeed: number;
  hueType: 'lime' | 'purple' | 'cyan' | 'white';
}

interface TrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

interface ShockwavePulse {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;
  thickness: number;
}

export default function InteractiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Smooth cursor interpolation
    const mouse = {
      x: width * 0.5,
      y: height * 0.35,
      targetX: width * 0.5,
      targetY: height * 0.35,
      prevX: width * 0.5,
      prevY: height * 0.35,
      speed: 0,
      isHovered: false,
      hasInteracted: false,
    };

    let gridNodes: GridNode[] = [];
    let particles: ConstellationParticle[] = [];
    const trailSparks: TrailSpark[] = [];
    const shockwaves: ShockwavePulse[] = [];

    // Aurora plasma orbs for ambient chromatic background flow
    const auroraOrbs = [
      {
        baseXRatio: 0.15,
        baseYRatio: 0.25,
        radiusRatio: 0.38,
        speedX: 0.0007,
        speedY: 0.0009,
        phase: 0,
        darkColor: 'rgba(207, 255, 63, 0.075)', // Electric lime
        lightColor: 'rgba(185, 230, 25, 0.09)',
      },
      {
        baseXRatio: 0.82,
        baseYRatio: 0.35,
        radiusRatio: 0.42,
        speedX: 0.0008,
        speedY: 0.0006,
        phase: Math.PI * 0.6,
        darkColor: 'rgba(114, 9, 183, 0.095)', // Ultraviolet
        lightColor: 'rgba(130, 35, 200, 0.085)',
      },
      {
        baseXRatio: 0.55,
        baseYRatio: 0.78,
        radiusRatio: 0.46,
        speedX: 0.0006,
        speedY: 0.0008,
        phase: Math.PI * 1.3,
        darkColor: 'rgba(0, 229, 255, 0.065)', // Cyan
        lightColor: 'rgba(14, 165, 233, 0.075)',
      },
      {
        baseXRatio: 0.32,
        baseYRatio: 0.88,
        radiusRatio: 0.35,
        speedX: 0.0009,
        speedY: 0.0007,
        phase: Math.PI * 1.8,
        darkColor: 'rgba(255, 183, 3, 0.045)', // Warm amber
        lightColor: 'rgba(245, 158, 11, 0.06)',
      },
    ];

    const initScene = () => {
      // 1. Grid Nodes Setup
      gridNodes = [];
      const spacing = width < 640 ? 44 : width >= 1400 ? 60 : 50;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;

      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const x = c * spacing;
          const y = r * spacing;
          gridNodes.push({
            baseX: x,
            baseY: y,
            x,
            y,
            vx: 0,
            vy: 0,
          });
        }
      }

      // 2. Constellation Particles Setup
      particles = [];
      const count = prefersReducedMotion
        ? (width < 640 ? 16 : 28)
        : Math.min(Math.max(Math.floor((width * height) / 24000), 28), width >= 1400 ? 68 : 52);

      const hues: ('lime' | 'purple' | 'cyan' | 'white')[] = ['lime', 'lime', 'purple', 'cyan', 'white', 'white'];

      for (let i = 0; i < count; i++) {
        const hueType = hues[Math.floor(Math.random() * hues.length)];
        const isAccent = hueType === 'lime' || hueType === 'cyan';
        const baseR = isAccent 
          ? (width < 640 ? 1.6 : 2.2) 
          : (width < 640 ? 1.1 : 1.5);

        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          radius: baseR,
          baseAlpha: isAccent ? 0.75 : 0.4,
          alpha: isAccent ? 0.75 : 0.4,
          pulsePhase: Math.random() * Math.PI * 2,
          pulseSpeed: 0.02 + Math.random() * 0.03,
          hueType,
        });
      }
    };

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
      initScene();
    };

    handleResize();

    const onMouseMove = (e: MouseEvent) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      mouse.isHovered = true;
      mouse.hasInteracted = true;

      // Spawn subtle stardust trail sparks on movement
      if (!prefersReducedMotion && Math.random() < 0.35 && trailSparks.length < 24) {
        trailSparks.push({
          x: e.clientX + (Math.random() - 0.5) * 14,
          y: e.clientY + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 0.8,
          vy: (Math.random() - 0.5) * 0.8,
          life: 1,
          maxLife: 35 + Math.random() * 25,
          size: 1 + Math.random() * 1.5,
        });
      }
    };

    const onMouseEnter = () => {
      mouse.isHovered = true;
    };

    const onMouseLeave = () => {
      mouse.isHovered = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouse.targetX = e.touches[0].clientX;
        mouse.targetY = e.touches[0].clientY;
        mouse.isHovered = true;
        mouse.hasInteracted = true;
      }
    };

    const onTouchEnd = () => {
      mouse.isHovered = false;
    };

    const onClick = (e: MouseEvent) => {
      // Radiate dual-ring sonar shockwaves on click
      shockwaves.push({
        x: e.clientX,
        y: e.clientY,
        radius: 8,
        maxRadius: Math.min(width, height) * 0.42,
        alpha: 0.65,
        speed: 5.5,
        thickness: 1.5,
      });

      shockwaves.push({
        x: e.clientX,
        y: e.clientY,
        radius: 4,
        maxRadius: Math.min(width, height) * 0.25,
        alpha: 0.45,
        speed: 3.2,
        thickness: 1,
      });

      // Spawn burst of micro-sparks on click
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
        const spd = 1.2 + Math.random() * 2.2;
        trailSparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          life: 1,
          maxLife: 40,
          size: 1.8,
        });
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseenter', onMouseEnter, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    window.addEventListener('resize', handleResize);

    let time = 0;

    const render = () => {
      time += 1;

      // Silky cursor damping
      mouse.prevX = mouse.x;
      mouse.prevY = mouse.y;
      mouse.x += (mouse.targetX - mouse.x) * 0.085;
      mouse.y += (mouse.targetY - mouse.y) * 0.085;
      mouse.speed = Math.hypot(mouse.x - mouse.prevX, mouse.y - mouse.prevY);

      ctx.clearRect(0, 0, width, height);

      const isDark = resolvedTheme === 'dark';

      // =========================================================================
      // 1. LAYER 1: AMBIENT DRIFTING CHROMATIC AURORA GLOWS
      // =========================================================================
      for (let i = 0; i < auroraOrbs.length; i++) {
        const orb = auroraOrbs[i];
        const driftX = Math.sin(time * orb.speedX + orb.phase) * (width * 0.12);
        const driftY = Math.cos(time * orb.speedY + orb.phase * 0.8) * (height * 0.1);
        const cx = width * orb.baseXRatio + driftX;
        const cy = height * orb.baseYRatio + driftY;
        const r = Math.min(width, height) * orb.radiusRatio;

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        grad.addColorStop(0, isDark ? orb.darkColor : orb.lightColor);
        grad.addColorStop(0.5, isDark ? orb.darkColor.replace(/[\d\.]+\)$/, '0.02)') : orb.lightColor.replace(/[\d\.]+\)$/, '0.025)'));
        grad.addColorStop(1, 'transparent');

        ctx.fillStyle = grad;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      }

      // =========================================================================
      // 2. LAYER 2: INTERACTIVE CURSOR SPOTLIGHT
      // =========================================================================
      if (mouse.hasInteracted || mouse.isHovered) {
        const baseSpot = width < 640 ? 220 : width >= 1400 ? 460 : 340;
        const maxSpot = width < 640 ? 300 : width >= 1400 ? 580 : 440;
        const spotRadius = Math.min(baseSpot + mouse.speed * 4, maxSpot);

        const spotGrad = ctx.createRadialGradient(
          mouse.x,
          mouse.y,
          0,
          mouse.x,
          mouse.y,
          spotRadius
        );

        if (isDark) {
          spotGrad.addColorStop(0, 'rgba(207, 255, 63, 0.085)');
          spotGrad.addColorStop(0.3, 'rgba(207, 255, 63, 0.035)');
          spotGrad.addColorStop(0.65, 'rgba(114, 9, 183, 0.018)');
          spotGrad.addColorStop(1, 'transparent');
        } else {
          spotGrad.addColorStop(0, 'rgba(185, 230, 25, 0.11)');
          spotGrad.addColorStop(0.3, 'rgba(185, 230, 25, 0.045)');
          spotGrad.addColorStop(0.65, 'rgba(130, 35, 200, 0.02)');
          spotGrad.addColorStop(1, 'transparent');
        }

        ctx.fillStyle = spotGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // =========================================================================
      // 3. LAYER 3: CLICK SHOCKWAVE PULSES
      // =========================================================================
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += sw.speed;
        sw.alpha *= 0.96;

        ctx.strokeStyle = isDark
          ? `rgba(207, 255, 63, ${sw.alpha})`
          : `rgba(160, 215, 20, ${sw.alpha * 1.1})`;
        ctx.lineWidth = sw.thickness;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (sw.alpha < 0.015 || sw.radius > sw.maxRadius) {
          shockwaves.splice(i, 1);
        }
      }

      // =========================================================================
      // 4. LAYER 4: KINETIC UNDULATING ARCHITECTURAL GRID
      // =========================================================================
      const hoverRadius = width < 640 ? 140 : width >= 1400 ? 260 : 200;
      const closestNodesForHairline: { x: number; y: number; dist: number }[] = [];

      for (let i = 0; i < gridNodes.length; i++) {
        const node = gridNodes[i];

        // Ambient gentle wave undulation
        const ambientWaveX = Math.sin(node.baseY * 0.007 + time * 0.018) * 1.5;
        const ambientWaveY = Math.cos(node.baseX * 0.007 + time * 0.016) * 1.5;

        // Interaction with cursor
        const dx = mouse.x - (node.baseX + ambientWaveX);
        const dy = mouse.y - (node.baseY + ambientWaveY);
        const dist = Math.hypot(dx, dy);

        if (dist < hoverRadius && mouse.isHovered && !prefersReducedMotion) {
          const factor = Math.pow(1 - dist / hoverRadius, 2);
          const pull = factor * 14;
          const angle = Math.atan2(dy, dx);

          const targetX = node.baseX + ambientWaveX + Math.cos(angle) * pull;
          const targetY = node.baseY + ambientWaveY + Math.sin(angle) * pull;

          node.vx += (targetX - node.x) * 0.14;
          node.vy += (targetY - node.y) * 0.14;

          if (dist < 120) {
            closestNodesForHairline.push({ x: node.x, y: node.y, dist });
          }
        } else {
          node.vx += (node.baseX + ambientWaveX - node.x) * 0.07;
          node.vy += (node.baseY + ambientWaveY - node.y) * 0.07;
        }

        // Pulse wave reaction
        for (const sw of shockwaves) {
          const pDist = Math.hypot(node.x - sw.x, node.y - sw.y);
          if (Math.abs(pDist - sw.radius) < 30) {
            const pAngle = Math.atan2(node.y - sw.y, node.x - sw.x);
            node.vx += Math.cos(pAngle) * 2.2;
            node.vy += Math.sin(pAngle) * 2.2;
          }
        }

        node.x += node.vx;
        node.y += node.vy;
        node.vx *= 0.82;
        node.vy *= 0.82;

        // Render precision intersection dot
        let dotAlpha = isDark ? 0.08 : 0.11;
        let dotRadius = 1;
        let dotColor = isDark ? '255, 255, 255' : '30, 30, 30';

        if (dist < hoverRadius && mouse.isHovered) {
          const proximity = 1 - dist / hoverRadius;
          dotAlpha += proximity * (isDark ? 0.55 : 0.45);
          dotRadius += proximity * 1.2;

          if (dist < 95) {
            dotColor = isDark ? '207, 255, 63' : '140, 195, 10';
          }
        }

        ctx.fillStyle = `rgba(${dotColor}, ${dotAlpha})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // =========================================================================
      // 5. LAYER 5: CURSOR TARGETING CAD RAYS & CROSSHAIR
      // =========================================================================
      if (mouse.isHovered && !prefersReducedMotion && closestNodesForHairline.length > 0) {
        closestNodesForHairline.sort((a, b) => a.dist - b.dist);
        const topConnections = closestNodesForHairline.slice(0, 4);

        for (const conn of topConnections) {
          const lineAlpha = (1 - conn.dist / 120) * (isDark ? 0.35 : 0.28);
          ctx.strokeStyle = isDark
            ? `rgba(207, 255, 63, ${lineAlpha})`
            : `rgba(145, 195, 15, ${lineAlpha})`;
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(conn.x, conn.y);
          ctx.stroke();
        }

        // Animated rotating crosshair at cursor focal point
        ctx.save();
        ctx.translate(mouse.x, mouse.y);
        ctx.rotate((time * 0.02) % (Math.PI * 2));
        ctx.strokeStyle = isDark
          ? 'rgba(207, 255, 63, 0.45)'
          : 'rgba(145, 195, 15, 0.5)';
        ctx.lineWidth = 0.85;

        // Outer reticle circle
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.stroke();

        // 4 cross tick marks
        const cross = 11;
        ctx.beginPath();
        ctx.moveTo(-cross, 0); ctx.lineTo(-4, 0);
        ctx.moveTo(4, 0); ctx.lineTo(cross, 0);
        ctx.moveTo(0, -cross); ctx.lineTo(0, -4);
        ctx.moveTo(0, 4); ctx.lineTo(0, cross);
        ctx.stroke();
        ctx.restore();
      }

      // =========================================================================
      // 6. LAYER 6: CONSTELLATION WEB & PARTICLES
      // =========================================================================
      const linkDist = width < 640 ? 95 : 125;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Motion update
        p.x += p.vx;
        p.y += p.vy;

        // Boundary wrap with padding
        if (p.x < -15) p.x = width + 15;
        if (p.x > width + 15) p.x = -15;
        if (p.y < -15) p.y = height + 15;
        if (p.y > height + 15) p.y = -15;

        p.pulsePhase += p.pulseSpeed;
        const pulse = Math.sin(p.pulsePhase) * 0.2;
        p.alpha = Math.max(0.1, Math.min(1, p.baseAlpha + pulse));

        // Connect to neighboring particles within linkDist
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const cdx = p.x - p2.x;
          const cdy = p.y - p2.y;
          const cdist = Math.hypot(cdx, cdy);

          if (cdist < linkDist) {
            const linkAlpha = (1 - cdist / linkDist) * (isDark ? 0.22 : 0.16);
            ctx.strokeStyle = isDark
              ? `rgba(207, 255, 63, ${linkAlpha})`
              : `rgba(145, 195, 15, ${linkAlpha})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }

        // Particle color selection
        let pColor = '255, 255, 255';
        if (p.hueType === 'lime') pColor = isDark ? '207, 255, 63' : '150, 205, 20';
        else if (p.hueType === 'purple') pColor = isDark ? '180, 90, 245' : '120, 40, 190';
        else if (p.hueType === 'cyan') pColor = isDark ? '0, 229, 255' : '14, 165, 233';

        ctx.fillStyle = `rgba(${pColor}, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        // Delicate outer glow ring on accent particles
        if (p.hueType === 'lime' || p.hueType === 'cyan') {
          ctx.strokeStyle = `rgba(${pColor}, ${p.alpha * 0.35})`;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 2.2, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // =========================================================================
      // 7. LAYER 7: CURSOR TRAIL STARDUST SPARKS
      // =========================================================================
      for (let i = trailSparks.length - 1; i >= 0; i--) {
        const s = trailSparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life += 1;
        const progress = s.life / s.maxLife;
        const sAlpha = (1 - progress) * (isDark ? 0.7 : 0.55);

        ctx.fillStyle = isDark
          ? `rgba(207, 255, 63, ${sAlpha})`
          : `rgba(160, 215, 20, ${sAlpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (1 - progress * 0.5), 0, Math.PI * 2);
        ctx.fill();

        if (s.life >= s.maxLife) {
          trailSparks.splice(i, 1);
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseenter', onMouseEnter);
      window.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('click', onClick);
      window.removeEventListener('resize', handleResize);
    };
  }, [resolvedTheme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 0,
        display: 'block',
      }}
    />
  );
}


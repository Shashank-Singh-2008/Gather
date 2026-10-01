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

interface AmbientNode {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  baseAlpha: number;
  speed: number;
  phase: number;
  isAccent: boolean;
}

interface SonarPulse {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;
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
      speed: 0,
      isHovered: false,
      hasInteracted: false,
    };

    let gridNodes: GridNode[] = [];
    let ambientNodes: AmbientNode[] = [];
    const pulses: SonarPulse[] = [];

    const spacing = 52; // Crisp architectural grid spacing

    const initGrid = () => {
      gridNodes = [];
      const spacing = width < 640 ? 42 : width >= 1400 ? 64 : 52;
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

      // Restrained, elegant ambient micro-particles (scaled for device size)
      ambientNodes = [];
      const particleCount = prefersReducedMotion 
        ? (width < 640 ? 8 : 12) 
        : Math.min(Math.max(Math.floor((width * height) / 45000), 14), width >= 1400 ? 38 : 28);

      const baseR = width < 640 ? 1.2 : width >= 1400 ? 2.4 : 1.8;
      const dimR = width < 640 ? 0.8 : width >= 1400 ? 1.5 : 1.2;

      for (let i = 0; i < particleCount; i++) {
        const isAccent = Math.random() < 0.25;
        ambientNodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: isAccent ? baseR : dimR,
          alpha: isAccent ? 0.6 : 0.25,
          baseAlpha: isAccent ? 0.6 : 0.25,
          speed: 0.006 + Math.random() * 0.008,
          phase: Math.random() * Math.PI * 2,
          isAccent,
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
      initGrid();
    };

    handleResize();

    const onMouseMove = (e: MouseEvent) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      mouse.isHovered = true;
      mouse.hasInteracted = true;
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
      pulses.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: Math.min(width, height) * 0.32,
        alpha: 0.5,
        speed: 4,
      });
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

      // Silky smooth cursor damping
      const prevX = mouse.x;
      const prevY = mouse.y;
      mouse.x += (mouse.targetX - mouse.x) * 0.085;
      mouse.y += (mouse.targetY - mouse.y) * 0.085;
      mouse.speed = Math.hypot(mouse.x - prevX, mouse.y - prevY);

      ctx.clearRect(0, 0, width, height);

      const isDark = resolvedTheme === 'dark';

      // 1. REFINED ATMOSPHERIC CURSOR SPOTLIGHT (Device-aware radius)
      if (mouse.hasInteracted || mouse.isHovered) {
        const baseSpot = width < 640 ? 190 : width >= 1400 ? 400 : 280;
        const maxSpot = width < 640 ? 270 : width >= 1400 ? 520 : 380;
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
          spotGrad.addColorStop(0, 'rgba(207, 255, 63, 0.055)');
          spotGrad.addColorStop(0.35, 'rgba(207, 255, 63, 0.015)');
          spotGrad.addColorStop(0.7, 'rgba(207, 255, 63, 0.003)');
          spotGrad.addColorStop(1, 'transparent');
        } else {
          spotGrad.addColorStop(0, 'rgba(185, 230, 25, 0.08)');
          spotGrad.addColorStop(0.35, 'rgba(185, 230, 25, 0.025)');
          spotGrad.addColorStop(0.7, 'rgba(185, 230, 25, 0.005)');
          spotGrad.addColorStop(1, 'transparent');
        }

        ctx.fillStyle = spotGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. SONAR PULSES (Clean, high-frequency refraction on click)
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.radius += p.speed;
        p.alpha *= 0.95;

        ctx.strokeStyle = isDark
          ? `rgba(207, 255, 63, ${p.alpha * 0.4})`
          : `rgba(160, 215, 20, ${p.alpha * 0.45})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (p.alpha < 0.01 || p.radius > p.maxRadius) {
          pulses.splice(i, 1);
        }
      }

      // 3. ARCHITECTURAL GRID PHYSICS & RENDERING (Responsive hover radius)
      const hoverRadius = width < 640 ? 130 : width >= 1400 ? 240 : 180;
      const closestNodesForHairline: { x: number; y: number; dist: number }[] = [];

      for (let i = 0; i < gridNodes.length; i++) {
        const node = gridNodes[i];

        // Interaction with cursor (subtle surface tension flex)
        const dx = mouse.x - node.baseX;
        const dy = mouse.y - node.baseY;
        const dist = Math.hypot(dx, dy);

        if (dist < hoverRadius && mouse.isHovered && !prefersReducedMotion) {
          const factor = Math.pow(1 - dist / hoverRadius, 2);
          const pull = factor * 10; // Restrained, precise displacement
          const angle = Math.atan2(dy, dx);

          const targetX = node.baseX + Math.cos(angle) * pull;
          const targetY = node.baseY + Math.sin(angle) * pull;

          node.vx += (targetX - node.x) * 0.12;
          node.vy += (targetY - node.y) * 0.12;

          if (dist < 110) {
            closestNodesForHairline.push({ x: node.x, y: node.y, dist });
          }
        } else {
          // Smooth return to base
          node.vx += (node.baseX - node.x) * 0.06;
          node.vy += (node.baseY - node.y) * 0.06;
        }

        // Pulse wave effect
        for (const pulse of pulses) {
          const pDist = Math.hypot(node.x - pulse.x, node.y - pulse.y);
          if (Math.abs(pDist - pulse.radius) < 25) {
            const pAngle = Math.atan2(node.y - pulse.y, node.x - pulse.x);
            node.vx += Math.cos(pAngle) * 1.2;
            node.vy += Math.sin(pAngle) * 1.2;
          }
        }

        node.x += node.vx;
        node.y += node.vy;
        node.vx *= 0.82;
        node.vy *= 0.82;

        // Render precision intersection dot
        let dotAlpha = isDark ? 0.06 : 0.08;
        let dotRadius = 1;
        let dotColor = isDark ? '255, 255, 255' : '21, 21, 21';

        if (dist < hoverRadius && mouse.isHovered) {
          const proximity = 1 - dist / hoverRadius;
          dotAlpha += proximity * (isDark ? 0.45 : 0.35);
          dotRadius += proximity * 0.8;

          if (dist < 90) {
            dotColor = isDark ? '207, 255, 63' : '140, 195, 10';
          }
        }

        ctx.fillStyle = `rgba(${dotColor}, ${dotAlpha})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. PRECISION HAIRLINE CAD RAYS (Connects cursor to closest 3 grid points)
      if (mouse.isHovered && !prefersReducedMotion && closestNodesForHairline.length > 0) {
        closestNodesForHairline.sort((a, b) => a.dist - b.dist);
        const topConnections = closestNodesForHairline.slice(0, 3);

        for (const conn of topConnections) {
          const lineAlpha = (1 - conn.dist / 110) * (isDark ? 0.28 : 0.22);
          ctx.strokeStyle = isDark
            ? `rgba(207, 255, 63, ${lineAlpha})`
            : `rgba(145, 195, 15, ${lineAlpha})`;
          ctx.lineWidth = 0.65;
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(conn.x, conn.y);
          ctx.stroke();
        }

        // Tiny crosshair indicator at cursor focal point
        ctx.strokeStyle = isDark
          ? 'rgba(207, 255, 63, 0.4)'
          : 'rgba(145, 195, 15, 0.45)';
        ctx.lineWidth = 0.75;
        const cross = 4;
        ctx.beginPath();
        ctx.moveTo(mouse.x - cross, mouse.y);
        ctx.lineTo(mouse.x + cross, mouse.y);
        ctx.moveTo(mouse.x, mouse.y - cross);
        ctx.lineTo(mouse.x, mouse.y + cross);
        ctx.stroke();
      }

      // 5. CALM AMBIENT NODES (Subtle micro-twinkle drift)
      for (let i = 0; i < ambientNodes.length; i++) {
        const node = ambientNodes[i];
        node.phase += node.speed;

        const driftX = Math.sin(node.phase + time * 0.005) * 0.25;
        const driftY = Math.cos(node.phase * 0.8 + time * 0.004) * 0.25;

        node.x += driftX;
        node.y += driftY;

        // Wrap around bounds
        if (node.x < -10) node.x = width + 10;
        if (node.x > width + 10) node.x = -10;
        if (node.y < -10) node.y = height + 10;
        if (node.y > height + 10) node.y = -10;

        // Render delicate micro-node
        const currentAlpha = node.baseAlpha + Math.sin(node.phase * 2) * 0.15;
        ctx.fillStyle = node.isAccent
          ? (isDark
              ? `rgba(207, 255, 63, ${currentAlpha})`
              : `rgba(145, 195, 15, ${currentAlpha * 0.9})`)
          : (isDark
              ? `rgba(245, 245, 242, ${currentAlpha * 0.5})`
              : `rgba(21, 21, 21, ${currentAlpha * 0.4})`);

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fill();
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

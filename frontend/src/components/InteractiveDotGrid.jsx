import { useEffect, useRef } from "react";

const SPACING = 22;
const BASE_RADIUS = 1.2;
const ACTIVE_RADIUS = 2.6;
const INFLUENCE_RADIUS = 145;
const MAX_SCATTER = 9;
const LERP_FACTOR = 0.14;

// Deterministic pseudo-random in [-1, 1] per grid coordinate so the scatter
// pattern inside the cursor circle feels organic without jittering each frame.
function hash2d(x, y, seed) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return (n - Math.floor(n)) * 2 - 1;
}

export default function InteractiveDotGrid() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -9999, y: -9999, active: false };
    let dots = [];
    let width = 0;
    let height = 0;
    let rafId = 0;

    const buildGrid = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.ceil(width / SPACING) + 1;
      const rows = Math.ceil(height / SPACING) + 1;
      const offsetX = ((width - (cols - 1) * SPACING) / 2);
      const offsetY = ((height - (rows - 1) * SPACING) / 2);

      const nextDots = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const homeX = offsetX + c * SPACING;
          const homeY = offsetY + r * SPACING;
          const angle = hash2d(c, r, 1) * Math.PI;
          const mag = 0.45 + Math.abs(hash2d(c, r, 2)) * 0.55;
          nextDots.push({
            homeX,
            homeY,
            x: homeX,
            y: homeY,
            radius: BASE_RADIUS,
            alpha: 0.2,
            scatterX: Math.cos(angle) * MAX_SCATTER * mag,
            scatterY: Math.sin(angle) * MAX_SCATTER * mag,
          });
        }
      }
      dots = nextDots;
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "rgba(35, 95, 52, 0.2)";
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        ctx.beginPath();
        ctx.arc(d.homeX, d.homeY, BASE_RADIUS, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let targetX = d.homeX;
        let targetY = d.homeY;
        let targetRadius = BASE_RADIUS;
        let targetAlpha = 0.2;

        if (pointer.active) {
          const dx = d.homeX - pointer.x;
          const dy = d.homeY - pointer.y;
          const dist = Math.hypot(dx, dy);

          if (dist < INFLUENCE_RADIUS) {
            const norm = 1 - dist / INFLUENCE_RADIUS;
            const eased = norm * norm * (3 - 2 * norm); // smoothstep

            // Subtle outward lens push combined with organic scatter inside the circle
            const invDist = dist > 0.001 ? 1 / dist : 0;
            const push = eased * 5.5;
            targetX = d.homeX + dx * invDist * push + d.scatterX * eased;
            targetY = d.homeY + dy * invDist * push + d.scatterY * eased;
            targetRadius = BASE_RADIUS + (ACTIVE_RADIUS - BASE_RADIUS) * eased;
            targetAlpha = 0.2 + 0.72 * eased;
          }
        }

        d.x += (targetX - d.x) * LERP_FACTOR;
        d.y += (targetY - d.y) * LERP_FACTOR;
        d.radius += (targetRadius - d.radius) * LERP_FACTOR;
        d.alpha += (targetAlpha - d.alpha) * LERP_FACTOR;

        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(35, 95, 52, ${d.alpha.toFixed(3)})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(animate);
    };

    const handlePointerMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    buildGrid();
    window.addEventListener("resize", buildGrid);

    if (reducedMotion) {
      drawStatic();
    } else {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerleave", handlePointerLeave);
      window.addEventListener("blur", handlePointerLeave);
      rafId = window.requestAnimationFrame(animate);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", buildGrid);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}

import { sfx } from "../audio/sfx";

type Shape = "rect" | "circle" | "heart" | "spark";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  size: number;
  color: string;
  age: number;
  life: number;
  rotation: number;
  spin: number;
  flutter: number;
  shape: Shape;
};

export type ConfettiOptions = {
  count?: number;
  spread?: number;
  angle?: number;
  power?: number;
};

const CONFETTI_COLORS = ["#f4b6c2", "#e9899a", "#c4a574", "#f6efe6", "#ffd98a", "#ff8fab"];
const FIREWORK_COLORS = ["#ffd98a", "#f4b6c2", "#ff8fab", "#fff1d6", "#c4a574", "#e9899a"];

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let particles: Particle[] = [];
let frame = 0;
let lastTime = 0;
let width = 0;
let height = 0;

const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

const canAnimate = () =>
  typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function resize() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function ensureCanvas() {
  if (canvas) return;
  canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "90",
  });
  document.body.appendChild(canvas);
  ctx = canvas.getContext("2d");
  resize();
  window.addEventListener("resize", resize);
}

function teardown() {
  window.removeEventListener("resize", resize);
  canvas?.remove();
  canvas = null;
  ctx = null;
  frame = 0;
}

function drawHeart(c: CanvasRenderingContext2D, size: number) {
  c.beginPath();
  c.moveTo(0, size * 0.35);
  c.bezierCurveTo(-size * 0.9, -size * 0.2, -size * 0.45, -size * 0.9, 0, -size * 0.35);
  c.bezierCurveTo(size * 0.45, -size * 0.9, size * 0.9, -size * 0.2, 0, size * 0.35);
  c.fill();
}

function tick(now: number) {
  if (!ctx || !canvas) return;
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  ctx.clearRect(0, 0, width, height);

  particles = particles.filter((p) => p.age < p.life && p.y < height + 80);

  for (const p of particles) {
    p.age += dt;
    const damping = Math.exp(-p.drag * dt);
    p.vx *= damping;
    p.vy = p.vy * damping + p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rotation += p.spin * dt;
    p.flutter += dt * 9;

    const remaining = 1 - p.age / p.life;
    ctx.globalAlpha = Math.max(0, Math.min(1, remaining * 2.4));
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.color;

    if (p.shape === "spark") {
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = Math.max(1, p.size * remaining);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.globalCompositeOperation = "source-over";
      continue;
    }

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    if (p.shape === "rect") {
      ctx.scale(1, Math.cos(p.flutter));
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    } else if (p.shape === "circle") {
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawHeart(ctx, p.size);
    }
    ctx.restore();
  }

  ctx.globalAlpha = 1;

  if (particles.length === 0) {
    teardown();
    return;
  }
  frame = requestAnimationFrame(tick);
}

function start() {
  ensureCanvas();
  if (!frame) {
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  }
}

export function confettiBurst(x: number, y: number, options: ConfettiOptions = {}) {
  if (!canAnimate()) return;
  const { count = 40, spread = Math.PI * 0.95, angle = -Math.PI / 2, power = 1 } = options;
  sfx.confettiPop();

  for (let i = 0; i < count; i += 1) {
    const direction = angle + (Math.random() - 0.5) * spread;
    const speed = (360 + Math.random() * 560) * power;
    particles.push({
      x,
      y,
      vx: Math.cos(direction) * speed,
      vy: Math.sin(direction) * speed,
      gravity: 900,
      drag: 1.7,
      size: 7 + Math.random() * 8,
      color: pick(CONFETTI_COLORS),
      age: 0,
      life: 1.8 + Math.random() * 1.1,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 14,
      flutter: Math.random() * Math.PI * 2,
      shape: pick<Shape>(["rect", "rect", "circle", "heart"]),
    });
  }

  start();
}

/** Little hearts that drift upward, like a cute "love tap". */
export function floatingHearts(x: number, y: number, count = 7) {
  if (!canAnimate()) return;
  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: x + (Math.random() - 0.5) * 36,
      y,
      vx: (Math.random() - 0.5) * 90,
      vy: -(110 + Math.random() * 120),
      gravity: -40,
      drag: 0.9,
      size: 9 + Math.random() * 9,
      color: pick(["#ff8fab", "#f4b6c2", "#e9899a", "#ffd98a"]),
      age: -Math.random() * 0.25,
      life: 1.6 + Math.random() * 0.8,
      rotation: (Math.random() - 0.5) * 0.6,
      spin: (Math.random() - 0.5) * 1.4,
      flutter: 0,
      shape: "heart",
    });
  }
  start();
}

export function fireworkBurst(x: number, y: number) {
  if (!canAnimate()) return;
  const color = pick(FIREWORK_COLORS);
  const accent = pick(FIREWORK_COLORS);
  sfx.firework();

  const spawn = (count: number, minSpeed: number, maxSpeed: number, tint: string) => {
    for (let i = 0; i < count; i += 1) {
      const direction = (Math.PI * 2 * i) / count + Math.random() * 0.12;
      const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
      particles.push({
        x,
        y,
        vx: Math.cos(direction) * speed,
        vy: Math.sin(direction) * speed,
        gravity: 240,
        drag: 2.1,
        size: 2.4,
        color: tint,
        age: 0,
        life: 1.1 + Math.random() * 0.6,
        rotation: 0,
        spin: 0,
        flutter: 0,
        shape: "spark",
      });
    }
  };

  spawn(64, 220, 520, color);
  spawn(28, 90, 240, accent);
  start();
}

export function fireworksShow(bursts = 5) {
  if (!canAnimate()) return;
  for (let i = 0; i < bursts; i += 1) {
    window.setTimeout(() => {
      fireworkBurst(
        window.innerWidth * (0.16 + Math.random() * 0.68),
        window.innerHeight * (0.14 + Math.random() * 0.3),
      );
    }, i * 380 + Math.random() * 160);
  }
}

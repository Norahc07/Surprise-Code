import { Application, Container, FederatedPointerEvent, Graphics } from "pixi.js";

type Petal = {
  node: Graphics;
  closedRot: number;
  openRot: number;
  baseScale: number;
  lift: number;
};

type Tulip = {
  root: Container;
  bloom: Container;
  petals: Petal[];
  glow: Graphics;
  heart: Graphics;
  bud: Graphics;
  sheaths: Graphics[];
  bloomValue: number;
  bloomTarget: number;
  lean: number;
  phase: number;
  sparked: boolean;
};

type Mote = {
  node: Graphics;
  vx: number;
  vy: number;
  life: number;
  max: number;
};

export type GardenHandle = {
  destroy: () => void;
  setPaused: (paused: boolean) => void;
  bloomAll: () => void;
};

type GardenOptions = {
  reducedMotion: boolean;
  startBloomed: boolean;
  onReady: () => void;
  onFirstPointer: () => void;
};

const PALETTES = [
  { outer: 0xd46d84, mid: 0xf0a8b8, inner: 0xfbe4ea, stem: 0x6e9468, leaf: 0x7d9a78 },
  { outer: 0xe07b90, mid: 0xf4b6c2, inner: 0xfff1f4, stem: 0x5f855c, leaf: 0x8eae86 },
  { outer: 0xc96b86, mid: 0xee9aab, inner: 0xf8d5de, stem: 0x75986c, leaf: 0x6f9468 },
];

function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function makePetal(color: number, width: number, height: number) {
  const petal = new Graphics();
  petal
    .moveTo(0, 0)
    .bezierCurveTo(width, -height * 0.15, width * 0.55, -height * 0.72, width * 0.16, -height)
    .bezierCurveTo(0, -height * 1.04, 0, -height * 1.04, -width * 0.16, -height)
    .bezierCurveTo(-width * 0.55, -height * 0.72, -width, -height * 0.15, 0, 0)
    .fill({ color });
  return petal;
}

function flowerCount(width: number, height: number) {
  if (height < 560) return 8;
  if (width < 700) return 12;
  if (width < 1100) return 18;
  return 26;
}

function createTulip(index: number, bloomed: boolean): Tulip {
  const palette = PALETTES[index % PALETTES.length];
  const stemLength = 150 + hash(index + 4) * 70;
  const root = new Container();
  const bloom = new Container();

  const stem = new Graphics();
  const bend = (hash(index + 2) - 0.5) * 18;
  stem
    .moveTo(0, 0)
    .quadraticCurveTo(bend, -stemLength * 0.55, 0, -stemLength)
    .stroke({ width: 3.4, color: palette.stem, cap: "round" });
  root.addChild(stem);

  const leafA = new Graphics();
  leafA.ellipse(0, 0, 22, 7).fill({ color: palette.leaf });
  leafA.position.set(-4, -stemLength * 0.42);
  leafA.rotation = -1.05;
  root.addChild(leafA);

  const leafB = new Graphics();
  leafB.ellipse(0, 0, 16, 5.5).fill({ color: palette.stem });
  leafB.position.set(6, -stemLength * 0.58);
  leafB.rotation = 0.95;
  root.addChild(leafB);

  const shadow = new Graphics();
  shadow.ellipse(0, 6, 16, 5).fill({ color: 0x140c10, alpha: 0.28 });
  root.addChildAt(shadow, 0);

  bloom.position.set(0, -stemLength);
  root.addChild(bloom);

  const glow = new Graphics();
  glow.circle(0, -18, 34).fill({ color: 0xf4b6c2, alpha: 0.22 });
  glow.circle(0, -10, 16).fill({ color: 0xfff4ea, alpha: 0.16 });
  bloom.addChild(glow);

  const petals: Petal[] = [];
  const layers = [
    { color: palette.outer, scale: 1, height: 58, width: 16, rots: [-0.62, 0.05, 0.66] },
    { color: palette.mid, scale: 0.82, height: 50, width: 13, rots: [-0.34, 0.28] },
    { color: palette.inner, scale: 0.68, height: 42, width: 11, rots: [0.02, 0.4] },
  ];

  for (const layer of layers) {
    for (const rot of layer.rots) {
      const node = makePetal(layer.color, layer.width, layer.height);
      bloom.addChild(node);
      petals.push({
        node,
        closedRot: rot * 0.08,
        openRot: rot,
        baseScale: layer.scale,
        lift: -6 * layer.scale,
      });
    }
  }

  const heart = new Graphics();
  heart.circle(0, -10, 3.2).fill({ color: 0xf6e7a4 });
  heart.circle(-3.2, -6, 2.1).fill({ color: 0xf0d56e });
  heart.circle(3, -5.5, 1.8).fill({ color: 0xfff6cf });
  bloom.addChild(heart);

  const bud = new Graphics();
  bud
    .moveTo(0, 4)
    .bezierCurveTo(15, -4, 12, -38, 0, -54)
    .bezierCurveTo(-12, -38, -15, -4, 0, 4)
    .fill({ color: 0x89a67a });
  bud
    .moveTo(0, -2)
    .bezierCurveTo(6, -12, 5, -34, 0, -48)
    .bezierCurveTo(-5, -34, -6, -12, 0, -2)
    .fill({ color: 0xf3a8b8 });
  bloom.addChild(bud);

  const sheaths: Graphics[] = [];
  for (const side of [-1, 1]) {
    const sheath = makePetal(0x7f9a72, 12, 46);
    sheath.rotation = side * 0.18;
    bloom.addChild(sheath);
    sheaths.push(sheath);
  }

  const tulip: Tulip = {
    root,
    bloom,
    petals,
    glow,
    heart,
    bud,
    sheaths,
    bloomValue: bloomed ? 1 : 0.04,
    bloomTarget: bloomed ? 1 : 0,
    lean: 0,
    phase: hash(index + 11) * Math.PI * 2,
    sparked: bloomed,
  };
  applyBloom(tulip, tulip.bloomValue);
  return tulip;
}

function applyBloom(tulip: Tulip, amount: number) {
  const t = amount * amount * (3 - 2 * amount);
  for (const petal of tulip.petals) {
    petal.node.rotation = petal.closedRot + (petal.openRot - petal.closedRot) * t;
    const scale = petal.baseScale * (0.28 + 0.72 * t);
    petal.node.scale.set(scale, scale);
    petal.node.position.y = petal.lift * t;
    petal.node.alpha = Math.min(1, Math.max(0, (t - 0.08) / 0.28));
  }
  tulip.glow.scale.set(0.25 + t * 1.15);
  tulip.glow.alpha = 0.15 + t * 0.85;
  tulip.heart.alpha = Math.max(0, t - 0.35) / 0.65;
  tulip.heart.scale.set(0.4 + t * 0.6);
  tulip.bud.alpha = 1 - Math.min(1, t / 0.45);
  tulip.bud.scale.set(1 - t * 0.1);
  tulip.sheaths.forEach((sheath) => {
    sheath.alpha = 0;
  });
}

export async function createGarden(
  host: HTMLElement,
  options: GardenOptions,
): Promise<GardenHandle> {
  const app = new Application();
  await app.init({
    resizeTo: host,
    backgroundAlpha: 0,
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
  });

  app.canvas.style.display = "block";
  app.canvas.style.width = "100%";
  app.canvas.style.height = "100%";
  app.canvas.style.touchAction = "none";
  host.appendChild(app.canvas);

  const field = new Container();
  app.stage.addChild(field);
  app.stage.eventMode = "static";

  let tulips: Tulip[] = [];
  let motes: Mote[] = [];
  let drifts: Graphics[] = [];
  let time = 0;
  let assist = 0;
  let invited = false;
  let readySent = options.startBloomed;
  let paused = false;
  let pointed = false;
  let alive = true;

  const bloomAll = () => {
    for (const tulip of tulips) tulip.bloomTarget = 1;
  };

  const clearField = () => {
    field.removeChildren();
    for (const tulip of tulips) tulip.root.destroy({ children: true });
    for (const mote of motes) mote.node.destroy();
    for (const drift of drifts) drift.destroy();
    tulips = [];
    motes = [];
    drifts = [];
  };

  const layout = () => {
    if (!alive) return;
    const width = app.screen.width;
    const height = app.screen.height;
    if (width < 20 || height < 20) return;

    const keepOpen = readySent || options.startBloomed || options.reducedMotion;
    clearField();

    const count = flowerCount(width, height);
    const columns = count <= 8 ? 4 : count <= 12 ? 4 : count <= 18 ? 6 : 8;
    const rows = Math.ceil(count / columns);

    for (let index = 0; index < count; index += 1) {
      const tulip = createTulip(index, keepOpen);
      const column = index % columns;
      const row = Math.floor(index / columns);
      const depth = rows <= 1 ? 0.7 : row / (rows - 1);
      const cell = width / columns;
      const x = (column + 0.5) * cell + (hash(index + 5) - 0.5) * cell * 0.55;
      let baseY = height * 0.72 + depth * height * 0.24 + (hash(index + 8) - 0.5) * 16;
      const scale = 0.64 + depth * 0.42 + (height < 700 ? -0.06 : 0);
      const stemReach = 148 * scale;
      const minHead = height * 0.68;
      if (baseY - stemReach < minHead) baseY += minHead - (baseY - stemReach);

      tulip.root.position.set(Math.min(width - 20, Math.max(20, x)), Math.min(height - 8, baseY));
      tulip.root.scale.set(scale);
      field.addChild(tulip.root);
      tulips.push(tulip);
    }

    tulips.sort((a, b) => a.root.y - b.root.y);
    field.removeChildren();
    for (const tulip of tulips) field.addChild(tulip.root);

    const dustCount = width < 700 ? 14 : 26;
    for (let index = 0; index < dustCount; index += 1) {
      const dust = new Graphics();
      const radius = 1.1 + hash(index + 20) * 1.8;
      dust.circle(0, 0, radius).fill({ color: index % 3 === 0 ? 0xfff6ea : 0xf4b6c2, alpha: 0.35 });
      dust.position.set(hash(index + 2) * width, hash(index + 6) * height);
      field.addChild(dust);
      drifts.push(dust);
    }

    app.stage.hitArea = app.screen;
    if (options.reducedMotion) bloomAll();
  };

  const spawnMotes = (tulip: Tulip) => {
    if (motes.length > 90) return;
    const point = tulip.bloom.getGlobalPosition();
    for (let index = 0; index < 6; index += 1) {
      const node = new Graphics();
      node.circle(0, 0, 1.4 + hash(index + time) * 1.8).fill({
        color: index % 2 === 0 ? 0xf8c3ce : 0xfff4ea,
        alpha: 0.9,
      });
      node.position.set(point.x, point.y);
      app.stage.addChild(node);
      const angle = hash(index + 4) * Math.PI * 2;
      motes.push({
        node,
        vx: Math.cos(angle) * (12 + hash(index) * 22),
        vy: -18 - hash(index + 3) * 28,
        life: 0,
        max: 1.4 + hash(index + 7),
      });
    }
  };

  const influence = (x: number, y: number, radius: number) => {
    for (const tulip of tulips) {
      const head = tulip.bloom.getGlobalPosition();
      const dx = x - head.x;
      const dy = y - head.y;
      const dist = Math.hypot(dx, dy);
      if (dist < radius) {
        tulip.bloomTarget = 1;
        tulip.lean = (dx / radius) * 0.24 * (1 - dist / radius);
      }
    }
  };

  const onPointer = (event: FederatedPointerEvent, radius: number) => {
    if (!pointed) {
      pointed = true;
      options.onFirstPointer();
    }
    influence(event.global.x, event.global.y, radius);
  };

  app.stage.on("pointermove", (event) => onPointer(event, app.screen.width < 700 ? 150 : 120));
  app.stage.on("pointerdown", (event) => onPointer(event, app.screen.width < 700 ? 210 : 170));

  app.ticker.add((ticker) => {
    if (!alive) return;
    const dt = Math.min(0.05, ticker.deltaMS / 1000);
    time += dt;
    const follow = 1 - Math.exp(-4.6 * dt);
    let openCount = 0;

    if (!readySent && !options.reducedMotion && !options.startBloomed) {
      assist += dt;
      const wait = invited ? 2.35 : 1.5;
      if (assist >= wait) {
        assist = 0;
        invited = true;
        const next = tulips.find((tulip) => tulip.bloomTarget < 1);
        if (next) next.bloomTarget = 1;
      }
    }

    for (const tulip of tulips) {
      tulip.bloomValue += (tulip.bloomTarget - tulip.bloomValue) * follow;
      if (tulip.bloomValue > 0.9) openCount += 1;
      if (!tulip.sparked && tulip.bloomValue > 0.72) {
        tulip.sparked = true;
        spawnMotes(tulip);
      }
      applyBloom(tulip, tulip.bloomValue);
      tulip.lean *= Math.exp(-2.4 * dt);
      const wind = Math.sin(time * 0.85 + tulip.phase) * 0.055;
      tulip.root.rotation = wind + tulip.lean;
    }

    const width = app.screen.width;
    const height = app.screen.height;
    drifts.forEach((dust, index) => {
      dust.y -= 8 * dt + index * 0.02;
      dust.x += Math.sin(time * 0.6 + index) * 8 * dt;
      if (dust.y < -8) {
        dust.y = height + 8;
        dust.x = hash(index + time) * width;
      }
    });

    for (let index = motes.length - 1; index >= 0; index -= 1) {
      const mote = motes[index];
      mote.life += dt;
      mote.node.x += mote.vx * dt;
      mote.node.y += mote.vy * dt;
      mote.vy -= 8 * dt;
      mote.node.alpha = Math.max(0, 1 - mote.life / mote.max);
      if (mote.life >= mote.max) {
        mote.node.destroy();
        motes.splice(index, 1);
      }
    }

    if (!readySent && tulips.length > 0 && openCount >= Math.ceil(tulips.length * 0.65)) {
      readySent = true;
      options.onReady();
    }
  });

  const onResize = () => layout();
  app.renderer.on("resize", onResize);
  layout();

  const onVis = () => {
    if (!alive) return;
    if (document.hidden || paused) app.ticker.stop();
    else app.ticker.start();
  };
  document.addEventListener("visibilitychange", onVis);

  return {
    bloomAll,
    setPaused(next) {
      paused = next;
      if (!alive) return;
      if (next || document.hidden) app.ticker.stop();
      else app.ticker.start();
    },
    destroy() {
      if (!alive) return;
      alive = false;
      document.removeEventListener("visibilitychange", onVis);
      app.renderer.off("resize", onResize);
      app.destroy(true, { children: true });
    },
  };
}

import { sound } from './sound.js';

// Standard Rubik's Cube Move Definitions (CSS 3D: +X Right, +Y Down, +Z Front)
// Default orientation: U = Yellow (Y), D = White (W), F = Green (G), B = Blue (B), R = Red (R), L = Orange (O)
const MOVE_DEFS = {
  R: {
    axis: 'X',
    angle: 90,
    match: (c) => c.x === 1,
    rotPos: (c) => ({ x: c.x, y: -c.z, z: c.y }),
    rotFaces: (f) => ({ U: f.F, B: f.U, D: f.B, F: f.D, R: f.R, L: f.L }),
  },
  L: {
    axis: 'X',
    angle: -90,
    match: (c) => c.x === -1,
    rotPos: (c) => ({ x: c.x, y: c.z, z: -c.y }),
    rotFaces: (f) => ({ F: f.U, D: f.F, B: f.D, U: f.B, R: f.R, L: f.L }),
  },
  U: {
    axis: 'Y',
    angle: -90,
    match: (c) => c.y === -1,
    rotPos: (c) => ({ x: -c.z, y: c.y, z: c.x }),
    rotFaces: (f) => ({ L: f.F, B: f.L, R: f.B, F: f.R, U: f.U, D: f.D }),
  },
  D: {
    axis: 'Y',
    angle: 90,
    match: (c) => c.y === 1,
    rotPos: (c) => ({ x: c.z, y: c.y, z: -c.x }),
    rotFaces: (f) => ({ R: f.F, B: f.R, L: f.B, F: f.L, U: f.U, D: f.D }),
  },
  F: {
    axis: 'Z',
    angle: 90,
    match: (c) => c.z === 1,
    rotPos: (c) => ({ x: -c.y, y: c.x, z: c.z }),
    rotFaces: (f) => ({ R: f.U, D: f.R, L: f.D, U: f.L, F: f.F, B: f.B }),
  },
  B: {
    axis: 'Z',
    angle: -90,
    match: (c) => c.z === -1,
    rotPos: (c) => ({ x: c.y, y: -c.x, z: c.z }),
    rotFaces: (f) => ({ L: f.U, D: f.L, R: f.D, U: f.R, F: f.F, B: f.B }),
  },
};

export function parseMoves(str) {
  if (!str) return [];
  return str
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function invertMove(move) {
  if (move.endsWith('2')) return move;
  if (move.endsWith("'")) return move.slice(0, -1);
  return `${move}'`;
}

export function invertAlgorithm(algStr) {
  return parseMoves(algStr).reverse().map(invertMove).join(' ');
}

const CUBIE_STEP = 56; // 54px cubie + 2px crisp gap

export class RubiksCube3D {
  constructor(mountEl, options = {}) {
    this.mountEl = mountEl;
    this.mini = Boolean(options.mini);
    this.animMs = options.animMs || 280;
    this.onStickerClick = options.onStickerClick || null;
    this.interactiveStickers = Boolean(options.interactiveStickers);

    // Camera rotation
    this.rotX = options.rotX ?? -26;
    this.rotY = options.rotY ?? -34;
    this.defaultRotX = this.rotX;
    this.defaultRotY = this.rotY;

    // Mask/Highlight filters
    this.maskFn = null;      // (cubie, faceKey, color) => boolean (true = full color, false = dimmed)
    this.highlightFn = null; // (cubie, faceKey, color) => boolean (true = glowing white pulse)

    this.queue = [];
    this.animating = false;
    this.cubies = [];

    this._buildDOM();
    this._bindOrbit();
    this.resetSolved();
  }

  _buildDOM() {
    this.mountEl.innerHTML = '';
    this.scene = document.createElement('div');
    this.scene.className = `cube-scene${this.mini ? ' mini' : ''}`;

    this.world = document.createElement('div');
    this.world.className = 'cube-world';

    this.pivot = document.createElement('div');
    this.pivot.className = 'cube-pivot';

    this.world.appendChild(this.pivot);
    this.scene.appendChild(this.world);
    this.mountEl.appendChild(this.scene);
    this._applyCamera();
  }

  _bindOrbit() {
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;

    this.mountEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
      startX = e.clientX;
      startY = e.clientY;
      this.rotY += dx * 0.55;
      this.rotX = Math.max(-85, Math.min(85, this.rotX - dy * 0.55));
      this._applyCamera();
    });

    window.addEventListener('pointerup', () => {
      dragging = false;
      setTimeout(() => { this._justDragged = false; }, 30);
      if (moved) this._justDragged = true;
    });
  }

  _applyCamera() {
    this.world.style.transform = `rotateX(${this.rotX}deg) rotateY(${this.rotY}deg)`;
  }

  setCamera(rotX, rotY) {
    this.rotX = rotX;
    this.rotY = rotY;
    this._applyCamera();
  }

  resetCamera() {
    this.setCamera(this.defaultRotX, this.defaultRotY);
  }

  setVisualFilters({ maskFn = null, highlightFn = null, interactiveStickers = false } = {}) {
    this.maskFn = maskFn;
    this.highlightFn = highlightFn;
    this.interactiveStickers = interactiveStickers;
    this._renderAll();
  }

  resetSolved() {
    this.queue = [];
    this.animating = false;
    this.cubies = [];

    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          if (x === 0 && y === 0 && z === 0) continue;
          const faces = {
            U: y === -1 ? 'Y' : null,
            D: y === 1 ? 'W' : null,
            F: z === 1 ? 'G' : null,
            B: z === -1 ? 'B' : null,
            R: x === 1 ? 'R' : null,
            L: x === -1 ? 'O' : null,
          };
          const colorCount = Object.values(faces).filter(Boolean).length;
          const pieceType = colorCount === 1 ? 'center' : colorCount === 2 ? 'edge' : 'corner';
          this.cubies.push({
            id: `${x},${y},${z}`,
            homeX: x,
            homeY: y,
            homeZ: z,
            x,
            y,
            z,
            faces,
            pieceType,
            el: null,
          });
        }
      }
    }
    this._renderAll();
  }

  // Instantly apply a sequence of moves (no animation) to set up a lesson state
  applyInstant(algStr) {
    const moves = Array.isArray(algStr) ? algStr : parseMoves(algStr);
    for (const m of moves) {
      const base = m[0];
      const def = MOVE_DEFS[base];
      if (!def) continue;
      const times = m.endsWith('2') ? 2 : m.endsWith("'") ? 3 : 1;
      for (let t = 0; t < times; t++) {
        this._applyLogicalQuarterTurn(def);
      }
    }
    this._renderAll();
  }

  _applyLogicalQuarterTurn(def) {
    for (const c of this.cubies) {
      if (def.match(c)) {
        const nextPos = def.rotPos(c);
        c.x = nextPos.x;
        c.y = nextPos.y;
        c.z = nextPos.z;
        c.faces = def.rotFaces(c.faces);
      }
    }
  }

  _renderAll() {
    // Clear world except pivot
    this.world.innerHTML = '';
    this.pivot.innerHTML = '';
    this.pivot.style.transition = 'none';
    this.pivot.style.transform = 'none';
    this.world.appendChild(this.pivot);

    for (const c of this.cubies) {
      const el = document.createElement('div');
      el.className = 'cubie';
      el.style.transform = `translate3d(${c.x * CUBIE_STEP}px, ${c.y * CUBIE_STEP}px, ${c.z * CUBIE_STEP}px)`;

      for (const faceKey of ['U', 'D', 'F', 'B', 'R', 'L']) {
        const faceEl = document.createElement('div');
        faceEl.className = `cubie-face face-${faceKey}`;
        const color = c.faces[faceKey];
        if (color) {
          const st = document.createElement('div');
          const dimmed = this.maskFn ? !this.maskFn(c, faceKey, color) : false;
          const highlighted = this.highlightFn ? Boolean(this.highlightFn(c, faceKey, color)) : false;
          st.className = `sticker color-${color}${dimmed ? ' dimmed' : ''}${highlighted ? ' highlight-pulse' : ''}${this.interactiveStickers ? ' clickable' : ''}`;
          if (this.interactiveStickers) {
            st.addEventListener('click', (e) => {
              if (this._justDragged) return;
              e.stopPropagation();
              if (this.onStickerClick) {
                this.onStickerClick({ cubie: c, faceKey, color });
              }
            });
          }
          faceEl.appendChild(st);
        }
        el.appendChild(faceEl);
      }

      c.el = el;
      this.world.appendChild(el);
    }
  }

  // Queue animated move(s) and return a Promise that resolves when done
  animateMoves(algStr, { speedMs = null, silent = false } = {}) {
    const moves = Array.isArray(algStr) ? algStr : parseMoves(algStr);
    return new Promise((resolve) => {
      if (moves.length === 0) return resolve();
      moves.forEach((m, idx) => {
        this.queue.push({
          move: m,
          speedMs: speedMs || this.animMs,
          silent,
          onDone: idx === moves.length - 1 ? resolve : null,
        });
      });
      if (!this.animating) this._drainQueue();
    });
  }

  _drainQueue() {
    if (this.queue.length === 0) {
      this.animating = false;
      return;
    }
    this.animating = true;
    const item = this.queue.shift();
    const m = item.move;
    const base = m[0];
    const def = MOVE_DEFS[base];
    if (!def) {
      if (item.onDone) item.onDone();
      this._drainQueue();
      return;
    }

    const isPrime = m.endsWith("'");
    const isDouble = m.endsWith('2');
    const deg = isDouble ? def.angle * 2 : isPrime ? -def.angle : def.angle;
    const dur = isDouble ? Math.round(item.speedMs * 1.35) : item.speedMs;

    // Move matching cubies into pivot
    const moving = this.cubies.filter((c) => def.match(c));
    this.pivot.style.transition = 'none';
    this.pivot.style.transform = 'none';
    moving.forEach((c) => this.pivot.appendChild(c.el));

    // Force reflow so transition starts cleanly
    void this.pivot.offsetWidth;

    if (!item.silent) sound.playCubeTurn();

    this.pivot.style.transition = `transform ${dur}ms cubic-bezier(0.32, 0.85, 0.32, 1)`;
    this.pivot.style.transform = `rotate${def.axis}(${deg}deg)`;

    setTimeout(() => {
      const times = isDouble ? 2 : isPrime ? 3 : 1;
      for (let t = 0; t < times; t++) {
        this._applyLogicalQuarterTurn(def);
      }
      this._renderAll();
      if (item.onDone) item.onDone();
      this._drainQueue();
    }, dur + 20);
  }

  isSolved() {
    for (const c of this.cubies) {
      if (c.x !== c.homeX || c.y !== c.homeY || c.z !== c.homeZ) return false;
      if (c.y === -1 && c.faces.U !== 'Y') return false;
      if (c.y === 1 && c.faces.D !== 'W') return false;
      if (c.z === 1 && c.faces.F !== 'G') return false;
      if (c.z === -1 && c.faces.B !== 'B') return false;
      if (c.x === 1 && c.faces.R !== 'R') return false;
      if (c.x === -1 && c.faces.L !== 'O') return false;
    }
    return true;
  }
}

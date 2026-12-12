// =============================================================================
// RetroShell — presentation layer of Arcade Station (washi edition).
//  • Washi paper room with a fine grain
//  • Hanko intro (skippable, once per session)
//  • Flat ink control panel that works as a touch gamepad
//  • CRT power-off / power-on transitions on the game screen
//  • Quiet footer: hint line, frame rate and Tokyo / local time
// Zero dependencies. Games keep listening to window keydown/keyup (e.code).
// =============================================================================
import { hanko } from './icons.js';

const DIR_KEYS = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down'
};

const DIR_TO_CODE = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' };

const reducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const safeStorage = {
  get(store, k) { try { return window[store].getItem(k); } catch { return null; } },
  set(store, k, v) { try { window[store].setItem(k, v); } catch { /* private mode */ } }
};

const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html !== undefined) n.innerHTML = html;
  return n;
};

const JOYSTICK_SVG = () => `
<svg viewBox="0 0 120 120" aria-hidden="true">
  <circle cx="60" cy="60" r="54" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2"/>
  <circle cx="60" cy="60" r="30" fill="none" stroke="var(--ink)" stroke-width="1" stroke-dasharray="2 4"/>
  <g stroke="var(--ink)" stroke-width="2" stroke-linecap="square">
    <path d="M60 10v8M60 102v8M10 60h8M102 60h8"/>
  </g>
  <circle class="js-shadow" cx="60" cy="63" r="22" fill="var(--ink)" opacity="0.18"/>
  <g class="js-stick">
    <circle cx="60" cy="60" r="22" fill="var(--seal)" stroke="var(--ink)" stroke-width="2"/>
    <rect x="50" y="50" width="6" height="6" fill="var(--paper)" opacity="0.8"/>
  </g>
</svg>`;

export class RetroShell {
  /**
   * @param {object} opts
   * @param {string} opts.id          short id used for the prompt / storage (e.g. 'snake')
   * @param {string} opts.title       marquee title
   * @param {string} opts.accent      main neon color
   * @param {string} [opts.accent2]   secondary neon color
   * @param {string} [opts.year]      cabinet year
   * @param {string} [opts.repo]      GitHub repo url
   * @param {string[]} [opts.ticker]  marquee ticker messages
   * @param {object} [opts.buttons]   { A:{code,label}, B:{code,label} }
   * @param {Function} [opts.onFirstInput] called on the first user gesture (audio unlock)
   */
  constructor(opts) {
    this.opts = Object.assign({
      id: 'arcade',
      title: 'ARCADE',
      accent: '#00f5d4',
      accent2: '#ff2e88',
      year: '1984',
      repo: 'https://github.com/Jlpineda12',
      ticker: [],
      buttons: { A: { code: 'Space', label: 'A' }, B: { code: 'KeyK', label: 'B' } },
      onFirstInput: null
    }, opts);

    this.buttons = this.opts.buttons;
    this.firstInputDone = false;
    this.booting = false;
    this.fps = 60;
  }

  init() {
    const root = document.documentElement;
    root.style.setProperty('--accent', this.opts.accent);
    root.style.setProperty('--accent-2', this.opts.accent2);

    this.buildRoom();
    this.buildMarquee();
    this.buildScreenLayers();
    this.buildDeck();
    this.buildStatusBar();
    this.bindKeyboard();
    this.bindFirstInput();
    this.startMeters();

    if (!reducedMotion() && !safeStorage.get('sessionStorage', 'jlp_boot_seen')) {
      this.runBoot();
    } else {
      this.powerOn();
    }
    return this;
  }

  // ---------------------------------------------------------------------------
  // Room
  // ---------------------------------------------------------------------------
  buildRoom() {
    document.querySelectorAll('.room-perspective-bg, .sw-room').forEach(n => n.remove());
    const room = el('div', 'washi-room');
    room.setAttribute('aria-hidden', 'true');
    document.body.prepend(room);
  }

  // ---------------------------------------------------------------------------
  // Marquee
  // ---------------------------------------------------------------------------
  buildMarquee() {
    const host = document.querySelector('[data-marquee]');
    if (!host) return;
    host.classList.add('marquee');
    if (host.querySelector('.brand')) return; // already in the HTML (avoids a layout shift)
    host.innerHTML = `
      <a class="brand" href="./">
        ${hanko('駅', 'brand-seal')}
        <span class="brand-txt"><b class="marquee-title">${this.opts.title}</b><span lang="ja">${this.opts.jp || ''}</span></span>
      </a>
      <p class="top-note">Cinco juegos, una sola estación. Música generada en el navegador, sin archivos de audio.</p>
      <p class="credit" aria-hidden="true"><span lang="ja">クレジット</span> <b>01</b></p>`;
  }

  setTitle(title, accent) {
    if (accent) document.documentElement.style.setProperty('--accent', accent);
  }

  // ---------------------------------------------------------------------------
  // Screen layers (CRT overlay + glare + bezel)
  // ---------------------------------------------------------------------------
  buildScreenLayers() {
    const wrap = document.querySelector('.screen-wrapper');
    if (!wrap) return;
    this.screen = wrap;
    const old = wrap.querySelector('.lcd-dotmatrix-overlay');
    if (old) old.className = 'crt-overlay';
    else if (!wrap.querySelector('.crt-overlay')) wrap.appendChild(el('div', 'crt-overlay'));
    wrap.appendChild(el('div', 'crt-glare'));
    if (!wrap.parentElement.classList.contains('screen-bezel')) {
      const bezel = el('div', 'screen-bezel');
      wrap.parentElement.insertBefore(bezel, wrap);
      bezel.appendChild(wrap);
    }
  }

  powerOn() {
    if (!this.screen || reducedMotion()) return;
    this.screen.classList.remove('crt-off');
    this.screen.classList.add('crt-on');
    setTimeout(() => this.screen.classList.remove('crt-on'), 650);
  }

  /** CRT off → callback → CRT on. Used by the hub when swapping cartridges. */
  powerCycle(cb) {
    if (!this.screen || reducedMotion()) { cb(); return; }
    this.screen.classList.remove('crt-on');
    this.screen.classList.add('crt-off');
    setTimeout(() => {
      cb();
      this.screen.classList.remove('crt-off');
      this.powerOn();
    }, 430);
  }

  // ---------------------------------------------------------------------------
  // Control panel
  // ---------------------------------------------------------------------------
  buildDeck() {
    const deck = document.querySelector('.arcade-control-deck');
    if (!deck) return;
    deck.removeAttribute('aria-hidden');
    deck.setAttribute('aria-label', 'Panel de control: joystick y botones');
    deck.innerHTML = `
      <div class="joystick-assembly" role="group" aria-label="Joystick">${JOYSTICK_SVG()}</div>
      <div class="deck-center">
        <div class="deck-meta">
          <button class="deck-mini select" type="button" tabindex="-1" data-code="KeyC"><span class="cap"></span>SELECT</button>
          <button class="deck-mini start" type="button" tabindex="-1" data-code="Enter"><span class="cap"></span>START</button>
        </div>
      </div>
      <div class="buttons-assembly">
        <div class="arcade-btn-socket" data-btn="A"><div class="abtn btn-a"><div class="plunger"></div></div><span class="btn-tag"></span></div>
        <div class="arcade-btn-socket" data-btn="B"><div class="abtn btn-b"><div class="plunger"></div></div><span class="btn-tag"></span></div>
      </div>
      `;

    this.joystick = deck.querySelector('.joystick-assembly');
    this.btnEls = {
      A: deck.querySelector('[data-btn="A"]'),
      B: deck.querySelector('[data-btn="B"]')
    };
    this.miniEls = [...deck.querySelectorAll('.deck-mini')];
    this.setButtons(this.buttons);
    this.bindTouchDeck(deck);
  }

  recolorJoystick() { /* the ball follows --seal in CSS */ }

  /** Change what the A/B buttons send (the hub does this per cartridge). */
  setButtons(buttons) {
    this.buttons = buttons;
    ['A', 'B'].forEach(k => {
      const b = this.btnEls && this.btnEls[k];
      if (!b) return;
      const cfg = buttons[k] || { label: k };
      b.querySelector('.btn-tag').innerHTML = `${k}<em>${cfg.label && cfg.label !== k ? cfg.label : ''}</em>`;
    });
  }

  dispatchKey(type, code) {
    window.dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true }));
  }

  bindTouchDeck(deck) {
    // Joystick: drag direction → arrow keys
    let activeDir = null;
    const setDir = (dir) => {
      if (dir === activeDir) return;
      if (activeDir) this.dispatchKey('keyup', DIR_TO_CODE[activeDir]);
      activeDir = dir;
      if (dir) this.dispatchKey('keydown', DIR_TO_CODE[dir]);
    };
    const fromPointer = (e) => {
      const r = this.joystick.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.45);
      if (Math.hypot(dx, dy) < 10) return null;
      return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    };
    this.joystick.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.joystick.setPointerCapture(e.pointerId);
      this.handleFirstInput();
      setDir(fromPointer(e));
    });
    this.joystick.addEventListener('pointermove', (e) => {
      if (this.joystick.hasPointerCapture(e.pointerId)) setDir(fromPointer(e));
    });
    const release = () => setDir(null);
    this.joystick.addEventListener('pointerup', release);
    this.joystick.addEventListener('pointercancel', release);

    // Action buttons
    Object.entries(this.btnEls).forEach(([k, node]) => {
      node.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.handleFirstInput();
        const code = this.buttons[k] && this.buttons[k].code;
        if (code) this.dispatchKey('keydown', code);
      });
      const up = () => {
        const code = this.buttons[k] && this.buttons[k].code;
        if (code) this.dispatchKey('keyup', code);
      };
      node.addEventListener('pointerup', up);
      node.addEventListener('pointerleave', up);
    });

    this.miniEls.forEach(btn => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.handleFirstInput();
        this.dispatchKey('keydown', btn.dataset.code);
      });
      btn.addEventListener('pointerup', () => this.dispatchKey('keyup', btn.dataset.code));
    });
  }

  bindKeyboard() {
    const held = new Set();
    const refreshStick = () => {
      if (!this.joystick) return;
      const dirs = [...held].map(c => DIR_KEYS[c]).filter(Boolean);
      this.joystick.dataset.dir = dirs.length ? dirs[dirs.length - 1] : '';
    };
    const refreshButtons = () => {
      if (!this.btnEls) return;
      Object.entries(this.btnEls).forEach(([k, node]) => {
        const codes = this.altCodes(k);
        node.classList.toggle('is-pressed', codes.some(c => held.has(c)));
      });
      this.miniEls.forEach(b => {
        const codes = b.dataset.code === 'Enter' ? ['Enter'] : ['KeyC', 'Escape'];
        b.classList.toggle('is-pressed', codes.some(c => held.has(c)));
      });
    };
    window.addEventListener('keydown', (e) => {
      held.add(e.code);
      refreshStick();
      refreshButtons();
    }, true);
    window.addEventListener('keyup', (e) => {
      held.delete(e.code);
      refreshStick();
      refreshButtons();
    }, true);
    window.addEventListener('blur', () => { held.clear(); refreshStick(); refreshButtons(); });
  }

  altCodes(k) {
    const main = this.buttons[k] && this.buttons[k].code;
    const extra = (this.buttons[k] && this.buttons[k].alt) || [];
    return [main, ...extra].filter(Boolean);
  }

  // ---------------------------------------------------------------------------
  // First input (audio unlock) + boot sequence
  // ---------------------------------------------------------------------------
  bindFirstInput() {
    const handler = () => this.handleFirstInput();
    ['pointerdown', 'keydown', 'touchstart'].forEach(t =>
      window.addEventListener(t, handler, { capture: true, passive: true }));
  }

  handleFirstInput() {
    if (this.firstInputDone) return;
    this.firstInputDone = true;
    if (typeof this.opts.onFirstInput === 'function') this.opts.onFirstInput();
  }

  runBoot() {
    this.booting = true;
    const scr = el('div', 'boot-screen');
    scr.setAttribute('role', 'dialog');
    scr.setAttribute('aria-label', 'Pantalla de inicio');
    scr.innerHTML = `
      <div class="boot-card">
        <div class="boot-seal">${hanko('駅', 'hanko')}</div>
        <p class="boot-jp" lang="ja">アーケード駅</p>
        <h2 class="boot-title">Arcade Station</h2>
        <ol class="boot-games" lang="ja"><li>蛇</li><li>拳</li><li>宙</li><li>砕</li><li>迷</li></ol>
        <p class="boot-press"><i aria-hidden="true"></i>Pulsa cualquier tecla para entrar</p>
      </div>
      <span class="boot-skip">Esc</span>`;
    document.body.appendChild(scr);

    const finish = (e) => {
      if (!this.booting) return;
      if (e) { e.preventDefault(); e.stopImmediatePropagation(); }
      this.booting = false;
      safeStorage.set('sessionStorage', 'jlp_boot_seen', '1');
      this.handleFirstInput();
      scr.classList.add('is-leaving');
      setTimeout(() => { scr.remove(); this.powerOn(); }, 600);
      window.removeEventListener('keydown', finish, true);
    };
    window.addEventListener('keydown', finish, true);
    scr.addEventListener('pointerdown', finish);
  }

  buildStatusBar() {
    const host = document.querySelector('[data-status]');
    if (!host) return;
    const key = 'jlp_plays_' + this.opts.id;
    const plays = (parseInt(safeStorage.get('localStorage', key) || '0', 10) || 0) + 1;
    safeStorage.set('localStorage', key, String(plays));

    host.classList.add('status-bar');
    host.innerHTML = `
      <p class="hint" data-cmd aria-live="polite"></p>
      <dl class="meters">
        <div><dt>FPS</dt><dd data-fps>60</dd></div>
        <div><dt lang="ja">東京</dt><dd data-tokyo>--:--</dd></div>
        <div><dt>Aquí</dt><dd data-clock>--:--</dd></div>
        <div><dt>Visitas tuyas</dt><dd>${String(plays).padStart(3, '0')}</dd></div>
      </dl>
      <p class="sign">Diseño y código: <a href="https://github.com/Jlpineda12" target="_blank" rel="noopener">José Luis Pineda</a> · <a href="${this.opts.repo}" target="_blank" rel="noopener">Ver el código</a></p>`;
    this.cmdEl = host.querySelector('[data-cmd]');
    this.fpsEl = host.querySelector('[data-fps]');
    this.clockEl = host.querySelector('[data-clock]');
    this.tokyoEl = host.querySelector('[data-tokyo]');
  }

  /** Shows a one-line hint in the footer (the hub changes it per state). */
  typeCommand(cmd) {
    if (!this.cmdEl) return;
    this.cmdEl.textContent = cmd;
    const n = this.cmdEl;
    n.classList.remove('in');
    requestAnimationFrame(() => requestAnimationFrame(() => n.classList.add('in')));
  }

  startMeters() {
    let frames = 0;
    let last = performance.now();
    const tick = (t) => {
      frames++;
      if (t - last >= 1000) {
        this.fps = Math.round(frames * 1000 / (t - last));
        frames = 0;
        last = t;
        if (this.fpsEl) this.fpsEl.textContent = this.fps;
        if (this.clockEl) {
          const d = new Date();
          this.clockEl.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        }
        if (this.tokyoEl) {
          try {
            this.tokyoEl.textContent = new Date().toLocaleTimeString('es-CO', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', hour12: false });
          } catch { /* old browsers */ }
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

// Application Entry Point for Arcade Station Master Hub
import { SynthEngine } from './audio/SynthEngine.js';
import { HubSoundEffects } from './audio/HubSoundEffects.js';
import { HubMusic } from './audio/HubMusic.js';
import { ArcadeStation, STATION_STATES } from './hub/ArcadeStation.js';
import { RetroShell } from './shell/RetroShell.js';
import { pixelIcon, hanko } from './shell/icons.js';

const HUB_BUTTONS = {
  A: { code: 'Enter', alt: ['Space'], label: 'PLAY' },
  B: { code: 'KeyC', label: 'GUIDE' }
};

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  const synth = new SynthEngine();
  const hubSfx = new HubSoundEffects(synth);
  const hubMusic = new HubMusic(synth);
  const station = new ArcadeStation(canvas, synth, hubSfx, hubMusic);

  const startAudio = () => {
    if (!synth.initialized) {
      synth.init();
      if (station.state !== STATION_STATES.IN_GAME) hubMusic.start();
    } else {
      synth.resume();
    }
  };

  const shell = new RetroShell({
    id: 'arcade-station',
    title: 'ARCADE STATION',
    accent: '#5dac81',
    accent2: '#d9482b',
    year: '1984',
    repo: 'https://github.com/Jlpineda12/arcade-station',
    buttons: HUB_BUTTONS,
    jp: 'アーケード駅',
    onFirstInput: startAudio
  }).init();

  // Cartridge list: custom pixel icon, kanji, name and number per game
  const cartsHost = document.querySelector('[data-carts]');
  cartsHost.innerHTML = station.cartridges.map((c, i) => `
    <button class="cartridge-tab-btn" data-idx="${i}" style="--c:${c.color}" aria-pressed="false">
      <span class="ct-num" aria-hidden="true">0${c.num}</span>
      ${pixelIcon(c.icon, 'ct-icon')}
      <span class="ct-name">${c.title.replace('PIXEL ', '')}<small>${c.subtitle}</small></span>
      <span class="ct-kanji" lang="ja" aria-hidden="true">${c.kanji}</span>
    </button>`).join('');
  const pillBtns = [...cartsHost.querySelectorAll('.cartridge-tab-btn')];

  const rail = {
    num: document.querySelector('[data-numjp]'), kanji: document.querySelector('[data-kanji]'),
    kana: document.querySelector('[data-kana]'), name: document.querySelector('[data-name]'),
    seal: document.querySelector('[data-seal]'), swatch: document.querySelector('[data-swatch]')
  };
  let railKey = -1;
  // restart a CSS animation on the next frame instead of forcing a layout
  const replay = (node, cls) => { node.classList.remove(cls); requestAnimationFrame(() => requestAnimationFrame(() => node.classList.add(cls))); };
  const paintRail = (cart, idx) => {
    if (railKey === idx) return;
    railKey = idx;
    document.documentElement.style.setProperty('--game', cart.color);
    const aside = rail.kanji.parentElement;
    replay(aside, 'swap');
    rail.num.textContent = cart.num_jp;
    rail.kanji.textContent = cart.kanji;
    rail.kana.textContent = cart.kana;
    rail.name.textContent = cart.title.replace('PIXEL ', '');
    rail.seal.innerHTML = hanko(cart.kanji, 'hanko');
    replay(rail.seal, 'stamp');
    rail.swatch.innerHTML = `<i></i><span lang="ja">${cart.colorName[0]}</span> ${cart.colorName[1]} · ${cart.color}`;
  };

  // Keep marquee, joystick color, deck buttons and terminal prompt in sync
  let lastKey = '';
  station.onStateChange = (st) => {
    const cart = st.cartridges[st.selectedIndex];
    const key = `${st.state}:${st.selectedIndex}`;
    if (key === lastKey) return;
    lastKey = key;
    pillBtns.forEach((b, i) => { const on = i === st.selectedIndex; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); });
    paintRail(cart, st.selectedIndex);
    document.body.classList.toggle('in-game', st.state === STATION_STATES.IN_GAME);
    if (st.state === STATION_STATES.IN_GAME) {
      shell.setTitle(cart.title, cart.color);
      shell.setButtons(cart.buttons);
      shell.typeCommand(`Jugando ${cart.title.replace('PIXEL ', '')}. Shift + Esc para volver.`);
    } else {
      shell.setTitle('ARCADE STATION', cart.color);
      shell.setButtons(HUB_BUTTONS);
      shell.typeCommand(st.state === STATION_STATES.CONTROLS
        ? `Controles de ${cart.title.replace('PIXEL ', '')}. Enter o Esc para volver.`
        : '← → para elegir · Enter para jugar · C para ver los controles');
    }
  };
  station.requestLaunch = (launch) => shell.powerCycle(launch);
  station.onStateChange(station);

  const returnBtn = document.getElementById('btn-return-hub');
  if (returnBtn) {
    returnBtn.addEventListener('click', () => {
      returnBtn.blur();
      shell.powerCycle(() => station.returnToHub());
    });
  }

  pillBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx, 10);
      if (Number.isNaN(idx)) return;
      btn.blur(); // otherwise the next Enter/Space would re-click the tab
      startAudio();
      shell.powerCycle(() => {
        if (station.state === STATION_STATES.IN_GAME) station.cleanupActiveGame();
        station.state = STATION_STATES.CAROUSEL;
        station.selectedIndex = idx;
        station.visualIndex = idx;
        station.launchSelectedGame();
      });
    });
  });

  function loop(timestamp) {
    station.update(timestamp);
    station.render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
});

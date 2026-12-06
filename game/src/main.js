// Boot and the one loop: the world advances in fixed 1/60 s steps, the renderer paints what is
// there, and the page's dialogue bar and inventory strip — plain DOM, so the words stay crisp
// at any size — follow the world. Clicking a hotspot walks Mira to it and uses it on arrival;
// the inventory strip holds the two objects she can pick up, and a selected one is spent on
// the next hotspot it fits. ?shot=start|play|puzzle|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.

import { FLOOR_Y, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { createRandom } from './random.js';
import {
  ITEM_KEY,
  ITEM_OIL,
  SCREEN_ENDING,
  createWorld,
  inventoryOf,
  resetWorld,
  stepWorld,
} from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { createSound } from './sound.js';
import { endingLine, eventLine, keeperLine, openingLine } from './dialogue.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;
const dialogueSpeaker = document.getElementById('speaker');
const dialogueText = document.getElementById('line');
const dialogueBar = document.getElementById('dialogue');
const inventoryStrip = document.getElementById('inventory');
const endingOverlay = document.getElementById('ending');
const endingLineEl = document.getElementById('ending-line');
const status = document.getElementById('status');
const hint = document.getElementById('hint');

const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();
// Test handle only: the playtest reads the world through it; the game never writes to it.
window.__world = world;

function announce(message) {
  status.textContent = message;
}

function showLine(line) {
  if (line === null) return;
  dialogueSpeaker.textContent = line.speaker;
  dialogueText.textContent = line.text;
  dialogueBar.classList.remove('hidden');
}

function hideDialogue() {
  dialogueBar.classList.add('hidden');
}

/** Rebuild the inventory strip from the world: two slots, filled or outlined, selected or not. */
function renderInventory() {
  inventoryStrip.innerHTML = '';
  for (const item of inventoryOf(world)) {
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'slot' + (item.held ? ' held' : '') + (world.selectedItem === item.id ? ' selected' : '');
    slot.setAttribute('aria-label', `${item.label}${item.held ? '' : ' (not yet found)'}`);
    slot.disabled = !item.held;
    const glyph = document.createElement('span');
    glyph.className = 'glyph';
    glyph.setAttribute('aria-hidden', 'true');
    glyph.innerHTML =
      item.id === ITEM_KEY
        ? '<svg viewBox="0 0 32 32" width="30" height="30"><circle cx="10" cy="16" r="7" fill="none" stroke="#e8b64c" stroke-width="3"/><path d="M17 16h12M25 16v5M29 16v5" stroke="#e8b64c" stroke-width="3" fill="none"/></svg>'
        : '<svg viewBox="0 0 32 32" width="30" height="30"><rect x="7" y="10" width="16" height="16" rx="3" fill="#3d5a3a" stroke="#c9a86a" stroke-width="2"/><rect x="12" y="5" width="6" height="6" fill="#2c4630"/><path d="M23 14q6-1 5 6" fill="none" stroke="#c9a86a" stroke-width="2.5"/></svg>';
    const label = document.createElement('span');
    label.className = 'slot-label';
    label.textContent = item.label;
    slot.append(glyph, label);
    slot.addEventListener('click', () => {
      if (!item.held) return;
      world.selectedItem = world.selectedItem === item.id ? null : item.id;
      renderInventory();
      announce(world.selectedItem === null ? `${item.label} put away.` : `${item.label} selected. Click something to use it on.`);
    });
    inventoryStrip.appendChild(slot);
  }
}

function onArrived(event) {
  if (event === null) return;
  const line = eventLine(world, event);
  showLine(line);
  if (event === 'took-key' || event === 'took-oil') {
    sound.pickup();
    renderInventory();
    announce(event === 'took-key' ? 'Picked up the brass key.' : 'Picked up the oil can.');
  } else if (event === 'door-locked') {
    sound.locked();
    announce('The lamp room door is locked.');
  } else if (event === 'door-open') {
    sound.unlock();
    renderInventory();
    announce('The lamp room door stands open.');
  } else if (event === 'lamp-needs-oil') {
    announce('The lamp is dry. Select the oil can first.');
  } else if (event === 'lamp-lit') {
    sound.lamp();
    endingLineEl.textContent = endingLine().text;
    endingOverlay.classList.remove('hidden');
    announce('The lamp is lit. The boat turns for home.');
  }
  renderInventory();
}

const input = createInput(canvas, world, {
  onTalk() {
    world.talked += 1;
    showLine(keeperLine(world));
    announce('Ono speaks.');
  },
  onUsed() {
    // The use itself fires when Mira arrives; the walk is the answer.
  },
  onWalk() {
    sound.step();
  },
  onFocus(spot) {
    announce(`${spot.label}. Press Enter to walk over and use it.`);
  },
  onSelectSlot(index) {
    const item = inventoryOf(world)[index];
    if (item && item.held) {
      world.selectedItem = world.selectedItem === item.id ? null : item.id;
      renderInventory();
    }
  },
  onDeselect() {
    renderInventory();
  },
});

function runShot(name) {
  const line = stageShot(name, world);
  showLine(line);
  renderInventory();
  hint.textContent = 'Mira and the Lantern of Tides — a point and click game';
  if (world.screen === SCREEN_ENDING) {
    endingLineEl.textContent = endingLine().text;
    endingOverlay.classList.remove('hidden');
  }
  let painted = 0;
  function paint() {
    renderer.draw(world);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  showLine(openingLine());
  renderInventory();
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      const event = stepWorld(world, STEP);
      if (event !== null) onArrived(event);
      accumulator -= STEP;
    }
    renderer.draw(world);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) announce('Paused while the tab is hidden.');
  });
  endingOverlay.addEventListener('click', () => {
    resetWorld(world);
    endingOverlay.classList.add('hidden');
    showLine(openingLine());
    renderInventory();
    announce('A new evening. The lamp is dark again.');
  });
  announce('Mira and the Lantern of Tides. Click the desk, the shelf, the door — or Ono, by the fire.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

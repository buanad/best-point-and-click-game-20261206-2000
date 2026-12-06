// Input: the mouse and the keyboard, and what each click means. Hovering a hotspot lights its
// chip and turns the cursor into a pointer; clicking a hotspot walks Mira to it and uses it on
// arrival; clicking the floor walks her there; clicking the keeper starts a chat. The inventory
// strip lives in the page (index.html), so this module only reads its selection through the
// callbacks the boot code hands in. Tab cycles the hotspots, Enter uses the focused one, and
// 1 / 2 pick up the key or the oil from the strip.

import { FLOOR_Y, HOTSPOTS } from './config.js';
import { hotspotAt, keeperAt, lampAt, useHotspot, walkTo } from './world.js';

export function createInput(canvas, state, hooks) {
  let focusedIndex = -1;

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function updateHover(point) {
    const spot = hotspotAt(state, point.x, point.y);
    const overLamp = state.doorOpen && !state.lampLit && lampAt(point.x, point.y);
    const overKeeper = keeperAt(point.x, point.y);
    state.hover = spot ? spot.id : overLamp ? 'door' : null;
    canvas.style.cursor = spot || overLamp || overKeeper ? 'pointer' : 'default';
    return { spot, overLamp, overKeeper };
  }

  function clickAt(point) {
    const { spot, overLamp, overKeeper } = updateHover(point);
    if (overKeeper) {
      hooks.onTalk();
      return;
    }
    if (spot) {
      if (spot.id === 'door' && state.doorOpen && !state.lampLit) {
        // The open door's lamp is the same hotspot now: walk to it and pour.
        useHotspot(state, spot);
        hooks.onUsed(spot);
        return;
      }
      useHotspot(state, spot);
      hooks.onUsed(spot);
      return;
    }
    if (overLamp) {
      useHotspot(state, HOTSPOTS[2]);
      hooks.onUsed(HOTSPOTS[2]);
      return;
    }
    if (point.y >= FLOOR_Y - 60) {
      walkTo(state, point.x, point.y);
      hooks.onWalk();
    }
  }

  canvas.addEventListener('pointermove', (event) => {
    updateHover(toCanvas(event));
  });
  canvas.addEventListener('pointerleave', () => {
    state.hover = null;
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('click', (event) => {
    clickAt(toCanvas(event));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      focusedIndex = (focusedIndex + 1) % HOTSPOTS.length;
      state.hover = HOTSPOTS[focusedIndex].id;
      hooks.onFocus(HOTSPOTS[focusedIndex]);
    } else if ((event.key === 'Enter' || event.key === ' ') && focusedIndex >= 0) {
      event.preventDefault();
      const spot = HOTSPOTS[focusedIndex];
      useHotspot(state, spot);
      hooks.onUsed(spot);
    } else if (event.key === '1' || event.key === '2') {
      hooks.onSelectSlot(Number(event.key) - 1);
    } else if (event.key === 'Escape') {
      state.selectedItem = null;
      focusedIndex = -1;
      state.hover = null;
      hooks.onDeselect();
    }
  });

  return {
    /** The hotspot the keyboard has focused, if any, so the page can say so. */
    focused() {
      return focusedIndex >= 0 ? HOTSPOTS[focusedIndex] : null;
    },
  };
}

// The staged scenes behind ?shot=start|play|puzzle|end, so every screenshot is a real frame of
// the game's own code at a fixed moment, never a mockup. Each one sets the world to a state a
// player can really reach — the opening, both objects in the strip, the open door with the dry
// lamp, and the lamp burning — then lets the clock run a little so the fire flickers and the
// sea moves exactly as it would in play.

import { SCREEN_ENDING } from './world.js';
import { endingLine, eventLine, keeperLine, openingLine } from './dialogue.js';

function advance(state, seconds) {
  state.time += seconds;
}

/** Set `state` to the named scene and return the dialogue line the shot shows. */
export function stageShot(name, state) {
  if (name === 'play') {
    state.hasKey = true;
    state.hasOil = true;
    state.selectedItem = 'key';
    state.mira.x = 880;
    state.mira.facing = 1;
    state.mira.walking = true;
    state.mira.bob = 1.2;
    advance(state, 14);
    return keeperLine(state);
  }
  if (name === 'puzzle') {
    state.hasKey = true;
    state.hasOil = true;
    state.doorOpen = true;
    state.selectedItem = 'oil';
    state.mira.x = 1148;
    state.mira.facing = 1;
    state.hover = 'door';
    advance(state, 31);
    return eventLine(state, 'lamp-needs-oil');
  }
  if (name === 'end') {
    state.hasKey = true;
    state.hasOil = true;
    state.doorOpen = true;
    state.lampLit = true;
    state.lampOil = true;
    state.screen = SCREEN_ENDING;
    state.lampTime = 6;
    state.mira.x = 1148;
    state.mira.facing = 1;
    advance(state, 47);
    return endingLine();
  }
  // start: the opening, exactly as a player finds it.
  state.mira.x = 640;
  state.mira.facing = -1;
  advance(state, 5);
  return openingLine();
}

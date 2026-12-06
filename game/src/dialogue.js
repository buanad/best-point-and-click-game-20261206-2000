// Every line anyone speaks, picked by what the world already remembers. The keeper, Ono, is
// the game's memory: his greeting changes once Mira holds the key, again once she holds the
// oil, again once the door stands open, and once more when the lamp burns. Mira answers the
// locked door herself, and the lamp's lighting gets the game's last line.

export const SPEAKER_ONO = 'Ono, the keeper';
export const SPEAKER_MIRA = 'Mira';

/** The line Ono gives when Mira talks to him, by how far the evening has got. */
export function keeperLine(state) {
  if (state.lampLit) {
    return {
      speaker: SPEAKER_ONO,
      text: 'There she burns, Mira. The boat will see us now — you did that, not me.',
    };
  }
  if (state.doorOpen) {
    return {
      speaker: SPEAKER_ONO,
      text: 'The lamp room is open. The oil can, girl — a dry lamp is only a pretty jar.',
    };
  }
  if (state.hasOil) {
    return {
      speaker: SPEAKER_ONO,
      text: 'Oil in hand, good. The door takes the brass key — the one on my desk, where I left it.',
    };
  }
  if (state.hasKey) {
    return {
      speaker: SPEAKER_ONO,
      text: 'Key found. Now the oil can on the shelf, mind the step — and hurry, the boat is close.',
    };
  }
  return {
    speaker: SPEAKER_ONO,
    text: 'Mira — the lamp is dark and the fishing boat is coming in. Key on my desk, oil on the shelf, then light her up.',
  };
}

/** The line shown when an arrival does something, by the event the world returned. */
export function eventLine(state, event) {
  switch (event) {
    case 'took-key':
      return {
        speaker: SPEAKER_MIRA,
        text: 'Brass key — heavy, warm from the fire. This opens the lamp room door.',
      };
    case 'took-oil':
      return {
        speaker: SPEAKER_MIRA,
        text: 'Oil can, full to the brim. One lamp, one flame, one boat kept off the rocks.',
      };
    case 'door-locked':
      return {
        speaker: SPEAKER_MIRA,
        text: 'Locked fast. The brass key should fit this — I need it selected first.',
      };
    case 'door-open':
      return {
        speaker: SPEAKER_ONO,
        text: 'That is the sound of thirty years turning. In you go — the lamp waits.',
      };
    case 'lamp-needs-oil':
      return {
        speaker: SPEAKER_MIRA,
        text: 'The lamp is dry as a bone. I need the oil can selected before I pour.',
      };
    case 'lamp-lit':
      return {
        speaker: SPEAKER_ONO,
        text: 'Light the lamp, Mira — and the whole bay will know the way home.',
      };
    default:
      return null;
  }
}

/** The opening line, shown over the scene before Mira has done anything. */
export function openingLine() {
  return {
    speaker: SPEAKER_ONO,
    text: 'Mira — the lamp is dark and the fishing boat is coming in. Key on my desk, oil on the shelf, then light her up.',
  };
}

/** The ending line, shown once the lamp burns and the boat turns for home. */
export function endingLine() {
  return {
    speaker: SPEAKER_MIRA,
    text: 'The light is lit. The boat turns for home — and the bay is safe tonight.',
  };
}

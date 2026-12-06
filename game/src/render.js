// The painter: every pixel of the cottage is drawn here in code — the dusk sky and the sea
// through the window, the fire, the keeper in his chair, the desk, the shelf, the lamp room
// door, and Mira herself. No image file is loaded anywhere; the scene is canvas shapes, a
// seeded scatter of stars, and a lamp beam that only sweeps once the lamp burns.

import { FLOOR_Y, HOTSPOTS, PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

const WINDOW = { x: 440, y: 84, width: 420, height: 360 };
const FIRE = { x: 64, y: 470, width: 170, height: 150 };
const KEEPER = { x: 216, y: 470 };

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const stars = [];
  // Stars are fixed by hand-picked fractions so the sky never changes between runs.
  const starSeed = [0.12, 0.31, 0.47, 0.58, 0.66, 0.74, 0.83, 0.9, 0.22, 0.38, 0.52, 0.7, 0.95, 0.05, 0.27];
  for (let i = 0; i < starSeed.length; i += 1) {
    stars.push({ x: WINDOW.x + 24 + starSeed[i] * (WINDOW.width - 48), y: WINDOW.y + 16 + ((i * 37) % 150), r: 1 + (i % 3) * 0.6 });
  }

  function drawSkyAndSea(state) {
    const sky = ctx.createLinearGradient(0, WINDOW.y, 0, WINDOW.y + 210);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(WINDOW.x, WINDOW.y, WINDOW.width, 210);
    ctx.fillStyle = '#e8e4d8';
    for (const star of stars) {
      ctx.globalAlpha = 0.55 + 0.4 * Math.sin(state.time * 1.4 + star.x);
      ellipse(ctx, star.x, star.y, star.r, star.r);
    }
    ctx.globalAlpha = 1;
    // Low moon, upper right of the window.
    ctx.fillStyle = '#f2e8c8';
    ellipse(ctx, WINDOW.x + 330, WINDOW.y + 52, 26, 26);
    ctx.fillStyle = PALETTE.skyTop;
    ellipse(ctx, WINDOW.x + 340, WINDOW.y + 44, 22, 22);
    // The sea, with the lighthouse on its cliff at the window's right edge.
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(WINDOW.x, WINDOW.y + 210, WINDOW.width, 150);
    ctx.strokeStyle = PALETTE.seaLight;
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      const waveY = WINDOW.y + 236 + i * 24;
      const drift = Math.sin(state.time * 0.7 + i * 2.1) * 6;
      ctx.beginPath();
      ctx.moveTo(WINDOW.x + 12 + drift, waveY);
      ctx.quadraticCurveTo(WINDOW.x + 120, waveY - 5, WINDOW.x + 220 + drift, waveY);
      ctx.stroke();
    }
    // Cliff and lighthouse, seen through the glass.
    ctx.fillStyle = '#1d2438';
    ctx.beginPath();
    ctx.moveTo(WINDOW.x + 300, WINDOW.y + 360);
    ctx.lineTo(WINDOW.x + 340, WINDOW.y + 210);
    ctx.lineTo(WINDOW.x + 420, WINDOW.y + 210);
    ctx.lineTo(WINDOW.x + 420, WINDOW.y + 360);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(WINDOW.x + 356, WINDOW.y + 128, 34, 86);
    ctx.fillStyle = '#8a2f3c';
    ctx.fillRect(WINDOW.x + 356, WINDOW.y + 156, 34, 14);
    ctx.fillRect(WINDOW.x + 356, WINDOW.y + 188, 34, 14);
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(WINDOW.x + 350, WINDOW.y + 112, 46, 18);
    // The lamp room of the lighthouse: dark until Mira lights her own lamp.
    if (state.lampLit) {
      ctx.fillStyle = PALETTE.lampGlow;
      ellipse(ctx, WINDOW.x + 373, WINDOW.y + 121, 12, 8);
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = PALETTE.lampGlow;
      ctx.beginPath();
      ctx.moveTo(WINDOW.x + 373, WINDOW.y + 121);
      ctx.lineTo(WINDOW.x + 130, WINDOW.y + 60);
      ctx.lineTo(WINDOW.x + 130, WINDOW.y + 190);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = '#141824';
      ellipse(ctx, WINDOW.x + 373, WINDOW.y + 121, 10, 7);
    }
    // The fishing boat, low in the water, edging toward the rocks.
    const boatX = WINDOW.x + 96 + Math.sin(state.time * 0.05) * 8;
    const boatY = WINDOW.y + 296 + Math.sin(state.time * 0.9) * 2;
    ctx.fillStyle = '#10141f';
    ctx.beginPath();
    ctx.moveTo(boatX - 34, boatY);
    ctx.lineTo(boatX + 34, boatY);
    ctx.lineTo(boatX + 24, boatY + 12);
    ctx.lineTo(boatX - 24, boatY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(boatX - 3, boatY - 26, 5, 26);
    ctx.fillStyle = state.lampLit ? PALETTE.lampGlow : '#c9a86a';
    ellipse(ctx, boatX, boatY - 8, 4, 4);
  }

  function drawRoom() {
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, VIEW_WIDTH, FLOOR_Y);
    ctx.fillStyle = PALETTE.wallDark;
    ctx.fillRect(0, 0, VIEW_WIDTH, 10);
    ctx.fillRect(0, FLOOR_Y - 14, VIEW_WIDTH, 14);
    // Timber beams.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(0, 60, VIEW_WIDTH, 12);
    ctx.fillRect(408, 0, 14, FLOOR_Y);
    ctx.fillRect(896, 0, 14, FLOOR_Y);
    // Floor boards.
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, FLOOR_Y, VIEW_WIDTH, VIEW_HEIGHT - FLOOR_Y);
    ctx.strokeStyle = PALETTE.floorDark;
    ctx.lineWidth = 2;
    for (let y = FLOOR_Y + 22; y < VIEW_HEIGHT; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW_WIDTH, y);
      ctx.stroke();
    }
    // Round rug in the middle of the room.
    ctx.fillStyle = PALETTE.rug;
    ellipse(ctx, 640, 716, 210, 34);
    ctx.strokeStyle = PALETTE.rugTrim;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(640, 716, 178, 26, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Framed chart of the bay on the left wall.
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(300, 150, 96, 120);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(308, 158, 80, 104);
    ctx.strokeStyle = '#4d6a94';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(316, 246);
    ctx.quadraticCurveTo(348, 200, 380, 236);
    ctx.stroke();
    ctx.fillStyle = '#8a2f3c';
    ellipse(ctx, 372, 210, 4, 4);
    ctx.fillStyle = '#2c2118';
    ctx.font = '11px Georgia, serif';
    ctx.fillText('THE BAY', 322, 180);
  }

  function drawWindowFrame() {
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 12;
    ctx.strokeRect(WINDOW.x - 6, WINDOW.y - 6, WINDOW.width + 12, WINDOW.height + 12);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(WINDOW.x + WINDOW.width / 2, WINDOW.y);
    ctx.lineTo(WINDOW.x + WINDOW.width / 2, WINDOW.y + WINDOW.height);
    ctx.moveTo(WINDOW.x, WINDOW.y + 210);
    ctx.lineTo(WINDOW.x + WINDOW.width, WINDOW.y + 210);
    ctx.stroke();
  }

  function drawFireplace(state) {
    const flicker = 0.75 + 0.25 * Math.sin(state.time * 9) * Math.sin(state.time * 5.3);
    ctx.fillStyle = '#4a4038';
    ctx.fillRect(FIRE.x - 12, FIRE.y - 40, FIRE.width + 24, FIRE.height + 40);
    ctx.fillStyle = '#241a12';
    roundRect(ctx, FIRE.x, FIRE.y, FIRE.width, FIRE.height, 8);
    ctx.fill();
    // The fire burns in the left half of the opening, clear of the keeper's chair.
    ctx.globalAlpha = 0.16 * flicker;
    ctx.fillStyle = PALETTE.fire;
    ellipse(ctx, FIRE.x + 40, FIRE.y + 60, 110, 100);
    ctx.globalAlpha = 1;
    // Flames.
    ctx.fillStyle = PALETTE.fire;
    ctx.beginPath();
    ctx.moveTo(FIRE.x + 8, FIRE.y + 140);
    ctx.quadraticCurveTo(FIRE.x + 20, FIRE.y + 60 * flicker, FIRE.x + 40, FIRE.y + 140);
    ctx.quadraticCurveTo(FIRE.x + 60, FIRE.y + 70 * flicker, FIRE.x + 76, FIRE.y + 140);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.fireCore;
    ctx.beginPath();
    ctx.moveTo(FIRE.x + 24, FIRE.y + 140);
    ctx.quadraticCurveTo(FIRE.x + 32, FIRE.y + 96 * flicker, FIRE.x + 42, FIRE.y + 140);
    ctx.quadraticCurveTo(FIRE.x + 52, FIRE.y + 104 * flicker, FIRE.x + 60, FIRE.y + 140);
    ctx.closePath();
    ctx.fill();
    // Logs.
    ctx.fillStyle = '#3a2415';
    ctx.fillRect(FIRE.x + 4, FIRE.y + 128, 76, 10);
    // Mantel with a kettle and a framed miniature.
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(FIRE.x - 12, FIRE.y - 52, FIRE.width + 24, 14);
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(FIRE.x + 18, FIRE.y - 84, 12, 32);
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, FIRE.x + 118, FIRE.y - 66, 16, 12);
  }

  function drawKeeper(state) {
    // Armchair.
    ctx.fillStyle = '#5a3a5e';
    roundRect(ctx, KEEPER.x - 52, KEEPER.y + 30, 104, 92, 14);
    ctx.fill();
    ctx.fillStyle = '#6d4a70';
    roundRect(ctx, KEEPER.x - 52, KEEPER.y + 10, 104, 40, 12);
    ctx.fill();
    // Ono: robe, white beard, flat cap, a pipe that never quite goes out.
    ctx.fillStyle = PALETTE.keeperRobe;
    ctx.beginPath();
    ctx.moveTo(KEEPER.x - 26, KEEPER.y + 110);
    ctx.quadraticCurveTo(KEEPER.x - 30, KEEPER.y + 30, KEEPER.x, KEEPER.y + 22);
    ctx.quadraticCurveTo(KEEPER.x + 30, KEEPER.y + 30, KEEPER.x + 26, KEEPER.y + 110);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.miraSkin;
    ellipse(ctx, KEEPER.x, KEEPER.y, 20, 22);
    ctx.fillStyle = PALETTE.keeperBeard;
    ctx.beginPath();
    ctx.moveTo(KEEPER.x - 18, KEEPER.y + 6);
    ctx.quadraticCurveTo(KEEPER.x - 14, KEEPER.y + 40, KEEPER.x, KEEPER.y + 42);
    ctx.quadraticCurveTo(KEEPER.x + 14, KEEPER.y + 40, KEEPER.x + 18, KEEPER.y + 6);
    ctx.quadraticCurveTo(KEEPER.x, KEEPER.y + 16, KEEPER.x - 18, KEEPER.y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2c1c';
    ctx.beginPath();
    ctx.moveTo(KEEPER.x - 22, KEEPER.y - 8);
    ctx.quadraticCurveTo(KEEPER.x, KEEPER.y - 26, KEEPER.x + 22, KEEPER.y - 8);
    ctx.lineTo(KEEPER.x + 18, KEEPER.y - 2);
    ctx.lineTo(KEEPER.x - 18, KEEPER.y - 2);
    ctx.closePath();
    ctx.fill();
    // Pipe smoke, curling with the clock.
    ctx.strokeStyle = 'rgba(220, 220, 210, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(KEEPER.x + 22, KEEPER.y + 8);
    ctx.quadraticCurveTo(KEEPER.x + 34, KEEPER.y - 8 + Math.sin(state.time) * 3, KEEPER.x + 26, KEEPER.y - 26);
    ctx.stroke();
  }

  function drawDesk(state) {
    // Desk under the chart, brass key glinting on it.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(272, 540, 190, 16);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(272, 540, 190, 6);
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(282, 556, 12, 112);
    ctx.fillRect(440, 556, 12, 112);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(306, 512, 70, 28);
    ctx.strokeStyle = '#4d6a94';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(306, 512, 70, 28);
    ctx.fillStyle = '#2c2118';
    ctx.font = '10px Georgia, serif';
    ctx.fillText('TIDE TABLE', 316, 530);
    if (!state.hasKey) {
      const glint = 0.6 + 0.4 * Math.sin(state.time * 3);
      ctx.save();
      ctx.translate(336, 516);
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(30, 0);
      ctx.moveTo(24, 0);
      ctx.lineTo(24, 7);
      ctx.moveTo(29, 0);
      ctx.lineTo(29, 7);
      ctx.stroke();
      ctx.globalAlpha = glint;
      ctx.fillStyle = '#fff6c8';
      ellipse(ctx, -4, -4, 4, 2);
      ctx.restore();
    }
  }

  function drawShelf(state) {
    // Shelf on the right wall, oil can on it, a coiled rope below.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(940, 486, 160, 12);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(940, 486, 160, 5);
    if (!state.hasOil) {
      ctx.fillStyle = '#3d5a3a';
      roundRect(ctx, 984, 420, 54, 66, 8);
      ctx.fill();
      ctx.fillStyle = '#2c4630';
      ctx.fillRect(1004, 404, 14, 18);
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(1038, 436);
      ctx.quadraticCurveTo(1062, 430, 1060, 452);
      ctx.stroke();
      ctx.fillStyle = PALETTE.brass;
      ellipse(ctx, 1011, 452, 12, 6);
      ctx.fillStyle = '#e8dcc0';
      ctx.font = '11px Georgia, serif';
      ctx.fillText('OIL', 1000, 476);
    }
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(1020, 560, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(1020, 560, 16, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawDoor(state) {
    const door = { x: 1108, y: 268, width: 128, height: 400 };
    if (state.doorOpen) {
      // Open doorway: the lamp room beyond, its brass lamp waiting.
      ctx.fillStyle = '#141824';
      roundRect(ctx, door.x, door.y, door.width, door.height, 10);
      ctx.fill();
      ctx.fillStyle = state.lampLit ? PALETTE.lampGlow : '#3a2c1c';
      ellipse(ctx, 1172, 400, 26, 34);
      ctx.fillStyle = '#2c2118';
      ctx.fillRect(1166, 362, 12, 16);
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(1152, 436, 40, 8);
      if (state.lampLit) {
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = PALETTE.lampGlow;
        ellipse(ctx, 1172, 400, 90, 110);
        ctx.globalAlpha = 1;
      }
      // The door itself, swung open against the wall.
      ctx.fillStyle = PALETTE.woodLight;
      ctx.fillRect(door.x + door.width - 8, door.y, 26, door.height);
    } else {
      ctx.fillStyle = PALETTE.wood;
      roundRect(ctx, door.x, door.y, door.width, door.height, 10);
      ctx.fill();
      ctx.strokeStyle = PALETTE.woodLight;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(door.x + 20, door.y + 20);
      ctx.lineTo(door.x + 20, door.y + door.height - 20);
      ctx.moveTo(door.x + door.width - 20, door.y + 20);
      ctx.lineTo(door.x + door.width - 20, door.y + door.height - 20);
      ctx.stroke();
      // Brass lock and a small round window.
      ctx.fillStyle = PALETTE.brassDark;
      ellipse(ctx, door.x + 64, door.y + 210, 14, 14);
      ctx.fillStyle = PALETTE.brass;
      ellipse(ctx, door.x + 64, door.y + 210, 9, 9);
      ctx.fillStyle = '#2c2118';
      ctx.fillRect(door.x + 62, door.y + 206, 4, 10);
      ctx.fillStyle = '#9db8d8';
      ellipse(ctx, door.x + 64, door.y + 90, 26, 26);
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(door.x + 64, door.y + 90, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#2c2118';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText('LAMP ROOM', door.x + 14, door.y + 330);
    }
  }

  function drawMira(state) {
    const mira = state.mira;
    const bob = mira.walking ? Math.abs(Math.sin(mira.bob)) * 4 : Math.sin(state.time * 1.8) * 1.2;
    const dir = mira.facing;
    // Drawn at 1.35x around her feet so she reads by silhouette against the room.
    ctx.save();
    ctx.translate(mira.x, mira.y - bob);
    ctx.scale(1.35, 1.35);
    const x = 0;
    const y = 0;
    // Legs, stepping while she walks.
    const stepSwing = mira.walking ? Math.sin(mira.bob) * 10 : 0;
    ctx.strokeStyle = '#2c2118';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 34);
    ctx.lineTo(x - 8 + stepSwing, y);
    ctx.moveTo(x + 4, y - 34);
    ctx.lineTo(x + 8 - stepSwing, y);
    ctx.stroke();
    // Teal coat.
    ctx.fillStyle = PALETTE.miraCoat;
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 34);
    ctx.quadraticCurveTo(x - 20, y - 84, x, y - 88);
    ctx.quadraticCurveTo(x + 20, y - 84, x + 16, y - 34);
    ctx.closePath();
    ctx.fill();
    // Red scarf, trailing behind her facing.
    ctx.fillStyle = PALETTE.miraScarf;
    ctx.beginPath();
    ctx.moveTo(x - 10 * dir, y - 84);
    ctx.quadraticCurveTo(x - 26 * dir, y - 78, x - 34 * dir, y - 66 + Math.sin(state.time * 2 + 1) * 3);
    ctx.lineTo(x - 22 * dir, y - 62);
    ctx.quadraticCurveTo(x - 14 * dir, y - 72, x - 6 * dir, y - 76);
    ctx.closePath();
    ctx.fill();
    // Head, hair bun, and a determined little face.
    ctx.fillStyle = PALETTE.miraSkin;
    ellipse(ctx, x, y - 100, 15, 16);
    ctx.fillStyle = PALETTE.miraHair;
    ctx.beginPath();
    ctx.arc(x, y - 104, 15, Math.PI, 0);
    ctx.fill();
    ellipse(ctx, x - 4 * dir, y - 118, 7, 7);
    ctx.fillStyle = '#2c2118';
    ellipse(ctx, x + 6 * dir, y - 100, 1.8, 2.4);
    // Arm reaching toward what she is about to use.
    ctx.strokeStyle = PALETTE.miraCoat;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 8 * dir, y - 76);
    ctx.lineTo(x + 18 * dir, y - 58);
    ctx.stroke();
    ctx.restore();
  }

  function drawHotspotMarks(state) {
    for (const spot of HOTSPOTS) {
      const taken = (spot.id === 'key' && state.hasKey) || (spot.id === 'oil' && state.hasOil);
      if (taken) continue;
      const pulse = 0.45 + 0.35 * Math.sin(state.time * 3 + spot.rect.x);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, spot.rect.x - 6, spot.rect.y - 6, spot.rect.width + 12, spot.rect.height + 12, 10);
      ctx.stroke();
      ctx.restore();
      if (state.hover === spot.id) {
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(20, 16, 10, 0.88)';
        const label = spot.id === 'door' && state.doorOpen ? 'The Lamp' : spot.label;
        ctx.font = 'bold 15px Georgia, serif';
        const width = ctx.measureText(label).width + 22;
        const chipX = Math.max(8, Math.min(VIEW_WIDTH - width - 8, spot.rect.x + spot.rect.width / 2 - width / 2));
        const chipY = spot.rect.y - 40;
        roundRect(ctx, chipX, chipY, width, 28, 8);
        ctx.fill();
        ctx.fillStyle = '#ffe9a8';
        ctx.fillText(label, chipX + 11, chipY + 19);
        ctx.restore();
      }
    }
    if (state.doorOpen && !state.lampLit) {
      const pulse = 0.45 + 0.35 * Math.sin(state.time * 3 + 400);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, 1124, 324, 94, 152, 10);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawEndingBeam(state) {
    if (!state.lampLit) return;
    const sweep = Math.sin(state.lampTime * 0.5) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.beginPath();
    ctx.moveTo(1172, 400);
    ctx.lineTo(700 + sweep * 220, 120);
    ctx.lineTo(700 + sweep * 220, 620);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.restore();
  }

  function draw(state) {
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    drawRoom();
    drawSkyAndSea(state);
    drawWindowFrame();
    drawFireplace(state);
    drawKeeper(state);
    drawDesk(state);
    drawShelf(state);
    drawDoor(state);
    drawMira(state);
    drawHotspotMarks(state);
    drawEndingBeam(state);
  }

  return { draw };
}

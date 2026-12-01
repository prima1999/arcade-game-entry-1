// Canvas drawing: the starfield, the HUD bar, the ship, the pickups and
// hazards, the overlays for title, pause and game over.

import { VIEW, SHIP } from './config.js';

export function drawBackground(ctx, stars, time) {
  const grad = ctx.createRadialGradient(480, 260, 40, 480, 300, 620);
  grad.addColorStop(0, '#0d1338');
  grad.addColorStop(0.55, '#080d24');
  grad.addColorStop(1, '#04060f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  ctx.save();
  ctx.globalAlpha = 0.5;
  const neb1 = ctx.createRadialGradient(180, 140, 10, 180, 140, 220);
  neb1.addColorStop(0, 'rgba(90, 60, 180, 0.20)');
  neb1.addColorStop(1, 'rgba(90, 60, 180, 0)');
  ctx.fillStyle = neb1;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const neb2 = ctx.createRadialGradient(800, 480, 10, 800, 480, 240);
  neb2.addColorStop(0, 'rgba(20, 140, 160, 0.16)');
  neb2.addColorStop(1, 'rgba(20, 140, 160, 0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.restore();

  for (const star of stars) {
    const tw = 0.55 + 0.45 * Math.sin(time * 2 + star.twinkle);
    ctx.globalAlpha = tw * star.depth;
    ctx.fillStyle = '#cfe4ff';
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;
}

function drawShipIcon(ctx, x, y, size, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(size, 0);
  ctx.lineTo(-size * 0.7, size * 0.62);
  ctx.lineTo(-size * 0.35, 0);
  ctx.lineTo(-size * 0.7, -size * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(4, 8, 20, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.hudHeight);
  ctx.fillStyle = 'rgba(110, 200, 255, 0.35)';
  ctx.fillRect(0, VIEW.hudHeight, VIEW.width, 2);

  // Lives in the top-left corner.
  for (let i = 0; i < state.lives; i++) {
    drawShipIcon(ctx, 30 + i * 30, 27, 11, '#5ee6ff');
  }
  ctx.fillStyle = '#8fa8c8';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('LIVES', 30 + state.lives * 30 + 12, 27);

  // Score across the top centre.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(String(state.score).padStart(6, '0'), VIEW.width / 2, 26);
  ctx.fillStyle = '#8fa8c8';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('SCORE', VIEW.width / 2, 48);

  // Wave number in the top-right corner.
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('WAVE ' + state.wave, VIEW.width - 24, 24);
  ctx.fillStyle = '#8fa8c8';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(state.podsCollected + ' PODS', VIEW.width - 24, 44);

  // Combo multiplier under the score, and tractor energy bar.
  if (state.combo > 1) {
    ctx.fillStyle = '#ffb703';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('COMBO x' + state.combo, VIEW.width / 2, 76);
  }
  const barW = 150;
  const barX = (VIEW.width - barW) / 2;
  const barY = VIEW.height - 22;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(barX, barY, barW, 8);
  ctx.fillStyle = state.energy > 34 ? '#3ee6a8' : '#e65c5c';
  ctx.fillRect(barX, barY, barW * (state.energy / 100), 8);
  ctx.fillStyle = '#8fa8c8';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('TRACTOR  [SPACE]', VIEW.width / 2, barY - 8);
}

export function drawShip(ctx, ship, time) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  if (ship.shield > 0) {
    const blink = 0.35 + 0.25 * Math.sin(time * 18);
    ctx.globalAlpha = blink;
    ctx.strokeStyle = '#5ee6ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, ship.radius + 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.rotate(ship.angle + Math.PI / 2);
  const flame = ship.thrust > 0.1 ? 10 + Math.random() * 8 : 4;
  ctx.fillStyle = '#ff9f1c';
  ctx.beginPath();
  ctx.moveTo(-6, 12);
  ctx.lineTo(0, 12 + flame);
  ctx.lineTo(6, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#37e0ff';
  ctx.strokeStyle = '#0b2a4a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(13, 12);
  ctx.lineTo(5, 7);
  ctx.lineTo(-5, 7);
  ctx.lineTo(-13, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#eafcff';
  ctx.beginPath();
  ctx.arc(0, -4, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPod(ctx, pod, time) {
  const glow = 0.75 + 0.25 * Math.sin(time * 5 + pod.bob);
  ctx.save();
  ctx.translate(pod.x, pod.y);
  ctx.globalAlpha = 0.28 * glow;
  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.arc(0, 0, pod.radius + 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.rotate(pod.spin);
  ctx.fillStyle = '#ffc94d';
  ctx.strokeStyle = '#7a5200';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const px = Math.cos(a) * pod.radius;
    const py = Math.sin(a) * pod.radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawRock(ctx, rock) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.rotate(rock.spin);
  ctx.fillStyle = '#6b7280';
  ctx.strokeStyle = '#2e3440';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const n = rock.bumps.length;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = rock.radius * rock.bumps[i];
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.arc(-rock.radius * 0.25, -rock.radius * 0.3, rock.radius * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawMine(ctx, mine, time) {
  const pulse = 0.6 + 0.4 * Math.sin(time * 6 + mine.pulse);
  ctx.save();
  ctx.translate(mine.x, mine.y);
  ctx.globalAlpha = 0.3 * pulse;
  ctx.fillStyle = '#ff3b30';
  ctx.beginPath();
  ctx.arc(0, 0, mine.radius + 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#c81e1e';
  ctx.strokeStyle = '#5c0a0a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, mine.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#ff6b60';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * mine.radius, Math.sin(a) * mine.radius);
    ctx.lineTo(Math.cos(a) * (mine.radius + 6), Math.sin(a) * (mine.radius + 6));
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd7d4';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawParticles(ctx, particles, dt) {
  for (const p of particles) {
    p.life -= dt;
    if (p.life <= 0) continue;
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.colour;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

export function drawPulseRing(ctx, ship) {
  if (ship.pulseTimer <= 0) return;
  const progress = 1 - ship.pulseTimer / SHIP.pulseCooldown;
  const radius = SHIP.pulseRadius * (0.3 + 0.7 * progress);
  ctx.save();
  ctx.globalAlpha = 0.7 * (1 - progress);
  ctx.strokeStyle = '#3ee6a8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(ship.x, ship.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function overlayPanel(ctx, lines, accent) {
  ctx.fillStyle = 'rgba(3, 6, 16, 0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  let y = 168;
  for (const line of lines) {
    ctx.fillStyle = line.colour;
    ctx.font = line.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(line.text, VIEW.width / 2, y);
    y += line.gap;
  }
  if (accent) {
    ctx.fillStyle = accent;
    ctx.fillRect(VIEW.width / 2 - 90, 150, 180, 3);
  }
}

export function drawTitle(ctx, best) {
  overlayPanel(ctx, [
    { text: 'STARLIGHT SALVAGE', font: 'bold 52px monospace', colour: '#5ee6ff', gap: 62 },
    { text: 'Scoop the pods. Dodge the rocks. Mind the mines.', font: 'bold 17px monospace', colour: '#eafcff', gap: 34 },
    { text: 'ARROWS / WASD or MOUSE to fly  ·  SPACE / CLICK for tractor pulse', font: '15px monospace', colour: '#8fa8c8', gap: 28 },
    { text: 'Near misses pay +5  ·  Chain pickups to raise your combo to x5', font: '15px monospace', colour: '#8fa8c8', gap: 28 },
    { text: 'P pause  ·  M mute', font: '14px monospace', colour: '#8fa8c8', gap: 56 },
    { text: 'PRESS ENTER OR CLICK TO LAUNCH', font: 'bold 20px monospace', colour: '#ffd166', gap: 40 },
    { text: best > 0 ? 'BEST RUN: ' + best : 'NO SALVAGE YET — FLY YOUR FIRST RUN', font: 'bold 14px monospace', colour: '#3ee6a8', gap: 0 },
  ], '#5ee6ff');
}

export function drawPaused(ctx) {
  overlayPanel(ctx, [
    { text: 'PAUSED', font: 'bold 44px monospace', colour: '#ffd166', gap: 54 },
    { text: 'Press P to keep flying', font: '17px monospace', colour: '#eafcff', gap: 0 },
  ], '#ffd166');
}

export function drawGameOver(ctx, state) {
  overlayPanel(ctx, [
    { text: 'SALVAGE RUN OVER', font: 'bold 46px monospace', colour: '#ff6b60', gap: 60 },
    { text: 'FINAL SCORE  ' + state.score, font: 'bold 30px monospace', colour: '#ffffff', gap: 44 },
    { text: 'WAVE REACHED  ' + state.wave + '   ·   PODS COLLECTED  ' + state.podsCollected, font: 'bold 17px monospace', colour: '#ffd166', gap: 36 },
    { text: 'NEAR MISSES  ' + state.nearMisses + '   ·   BEST  ' + state.best, font: '15px monospace', colour: '#8fa8c8', gap: 52 },
    { text: 'PRESS ENTER OR CLICK TO FLY AGAIN', font: 'bold 19px monospace', colour: '#3ee6a8', gap: 0 },
  ], '#ff6b60');
}

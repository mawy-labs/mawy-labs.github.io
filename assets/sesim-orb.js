/* Sesim native Canvas 2D logo-to-smiley-orb animation (motion: render_logo_intro.py;
   look: the satin 2.5D formulas of build_satin_sprites.py / render_logo_satin_mp4.py). */
(function () {
  'use strict';

  const DURATION = 6.5;
  const CX = 512;
  const CY = 512;
  const ANG_BASE = 14.5;
  const R_HALF = 280;
  const G_BASE = 28;
  const G_PEEK = 68;
  const S_BASE = 42;
  const DOT_X0 = 539;
  const DOT_Y0 = 512;
  const DOT_R0 = 44;
  const DOT_R_PEEK = 52;
  const DOT_R_BIG = 236;
  const SWAP_IN_T = 1.12;
  const SWAP_OUT_T = 5.68;

  const clamp01 = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x);
  const remap = (t, t0, t1) => (t1 <= t0 ? (t >= t1 ? 1 : 0) : clamp01((t - t0) / (t1 - t0)));
  const lerp = (a, b, f) => a + (b - a) * f;
  const easeInOutCubic = (x) => {
    x = clamp01(x);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const easeInCubic = (x) => {
    x = clamp01(x);
    return x * x * x;
  };
  const easeInOutQuint = (x) => {
    x = clamp01(x);
    return x < 0.5 ? 16 * Math.pow(x, 5) : 1 - Math.pow(-2 * x + 2, 5) / 2;
  };
  const easeOutBack = (x, s = 1.2) => {
    x = clamp01(x);
    const xm = x - 1;
    return 1 + (s + 1) * xm * xm * xm + s * xm * xm;
  };
  const smoothPulse = (t, t0, t1, peakT) => {
    if (t <= t0 || t >= t1) return 0;
    if (peakT == null) {
      return 0.5 * (1 - Math.cos(2 * Math.PI * ((t - t0) / (t1 - t0))));
    }
    return t < peakT
      ? easeInOutCubic((t - t0) / (peakT - t0))
      : 1 - easeInOutCubic((t - peakT) / (t1 - peakT));
  };
  const periodicBlink = (tSec, periodSec, offsetSec = 0.7) => {
    if (tSec < 0) return 0;
    const m = (((tSec + offsetSec) % periodSec) + periodSec) % periodSec;
    return smoothPulse(m, 0, 0.21, 0.095);
  };

  function logoDotWorldPos(dx, dy, angDeg) {
    const th = (angDeg * Math.PI) / 180;
    return [CX + dx * Math.cos(th) - dy * Math.sin(th), CY + dx * Math.sin(th) + dy * Math.cos(th)];
  }
  const [START_X, START_Y] = logoDotWorldPos(DOT_X0 - CX, DOT_Y0 - CY, ANG_BASE);

  function evaluateLoop(tRaw) {
    const t = tRaw <= 0 ? 0 : tRaw >= DURATION ? DURATION : tRaw;
    let g, s, ang, hAlpha, hScale, ox, oy, radius, glowAlpha, orbInFront;
    if (t < SWAP_IN_T) {
      const pPeek = easeInOutCubic(remap(t, 0.48, SWAP_IN_T));
      g = G_BASE + (G_PEEK - G_BASE) * pPeek;
      s = S_BASE; ang = ANG_BASE; hAlpha = 1; hScale = 1;
      ox = lerp(START_X, CX, pPeek); oy = lerp(START_Y, CY, pPeek);
      radius = lerp(DOT_R0, DOT_R_PEEK, pPeek); glowAlpha = 0; orbInFront = false;
    } else if (t <= SWAP_OUT_T) {
      orbInFront = true;
      if (t < 5.10) {
        const pFwd = easeOutBack(remap(t, SWAP_IN_T, 2.02), 1.15);
        const pOut = easeInOutQuint(remap(t, SWAP_IN_T, 1.92));
        g = G_PEEK + 380 * pOut; s = S_BASE * (1 - 0.35 * pOut);
        ang = ANG_BASE * (1 - 0.45 * pOut); hAlpha = 1 - easeInCubic(remap(t, 1.24, 1.88));
        hScale = 1 - 0.14 * pOut; ox = CX; oy = CY;
        radius = DOT_R_PEEK + (DOT_R_BIG - DOT_R_PEEK) * pFwd;
        glowAlpha = easeOutCubic(remap(t, 1.30, 2.02));
      } else {
        const pBack = easeInOutCubic(remap(t, 5.10, SWAP_OUT_T));
        const inv = 1 - pBack;
        g = G_PEEK + 380 * inv; s = S_BASE * (1 - 0.35 * inv);
        ang = ANG_BASE * (1 - 0.45 * inv); hAlpha = easeOutCubic(remap(t, 5.14, 5.62));
        hScale = 1 - 0.14 * inv; ox = CX; oy = CY;
        radius = DOT_R_BIG * inv + DOT_R_PEEK * pBack;
        glowAlpha = 1 - easeOutCubic(remap(t, 5.10, 5.55));
      }
    } else {
      const pTuck = easeInOutCubic(remap(t, SWAP_OUT_T, 6.16));
      const inv = 1 - pTuck;
      g = G_BASE + (G_PEEK - G_BASE) * inv; s = S_BASE; ang = ANG_BASE; hAlpha = 1; hScale = 1;
      ox = lerp(CX, START_X, pTuck); oy = lerp(CY, START_Y, pTuck);
      radius = lerp(DOT_R_PEEK, DOT_R0, pTuck); glowAlpha = 0; orbInFront = false;
    }

    const aliveEnv = easeInOutCubic(remap(t, 1.82, 2.22)) * (1 - easeInOutCubic(remap(t, 4.78, 5.10)));
    const bobY = Math.sin((t - 2.0) * 2.6) * 5.0 * aliveEnv;
    const hop = smoothPulse(t, 3.08, 3.86, 3.40);
    const hopY = -18.0 * hop;
    const settleWobble = t >= 1.62 && t <= 2.32
      ? Math.sin(remap(t, 1.62, 2.32) * Math.PI * 2) * (1 - remap(t, 1.62, 2.32)) * 0.032
      : 0;
    const hopStretch = 0.042 * smoothPulse(t, 3.04, 3.44) - 0.035 * smoothPulse(t, 3.44, 3.84);
    const tiltRight = smoothPulse(t, 2.32, 3.12);
    const tiltLeft = smoothPulse(t, 3.10, 4.08);
    const faceIn = t >= 1.86 ? easeOutBack(remap(t, 1.86, 2.26), 1.1) : 0;
    const faceOut = 1 - easeInCubic(remap(t, 4.68, 5.04));
    const blink = Math.max(smoothPulse(t, 2.58, 2.78, 2.67), smoothPulse(t, 4.20, 4.40, 4.29));
    const happySquint = smoothPulse(t, 3.14, 3.94, 3.50);

    return {
      g, s, angDeg: ang, hAlpha, hScale, ox, oy: oy + bobY + hopY, radius,
      sx: 1 - settleWobble - hopStretch, sy: 1 + settleWobble + hopStretch,
      tiltDeg: (5.5 * tiltRight - 4.2 * tiltLeft) * aliveEnv,
      glowAlpha, faceAlpha: clamp01(remap(t, 1.86, 2.14)) * faceOut,
      faceScale: faceIn * (0.75 + 0.25 * faceOut),
      lookX: (16 * tiltRight - 10 * tiltLeft) * aliveEnv,
      lookY: (-7 * tiltRight - 5 * hop) * aliveEnv,
      blink, happySquint, smileOpen: 0.20 * tiltRight + 0.95 * happySquint, orbInFront,
    };
  }

  function evaluateWakeUp(tSec) {
    const t = Math.max(0, tSec);
    if (t <= 2.26) return evaluateLoop(t);
    const idleT = t - 2.26;
    const sway = Math.sin(idleT * 0.62);
    const breath = Math.sin(idleT * 1.45) * 0.014;
    const welcome = smoothPulse(t, 2.34, 3.16, 2.70);
    return {
      g: G_PEEK + 380, s: S_BASE * 0.65, angDeg: ANG_BASE * 0.55, hAlpha: 0, hScale: 0.86,
      ox: CX, oy: CY + Math.sin((t - 2.0) * 2.1) * 5.5 - 8 * welcome,
      radius: DOT_R_BIG * (1 + breath * 0.35), sx: 1 - breath * 0.6, sy: 1 + breath * 0.6,
      tiltDeg: sway * 2.2, glowAlpha: 0.92 + 0.12 * Math.sin(idleT * 1.8),
      faceAlpha: 1, faceScale: 1, lookX: sway * 6.5, lookY: Math.sin(idleT * 0.43) * 2.8 - 1.5,
      blink: periodicBlink(idleT, 4.2, 2.6), happySquint: welcome * 0.72,
      smileOpen: 0.14 + 0.45 * welcome + 0.05 * (0.5 + 0.5 * Math.sin(idleT * 0.9)),
      orbInFront: true,
    };
  }

  function evaluateLive(elapsedSec, st) {
    const mappedT = 0.36 + Math.max(0, elapsedSec) * 1.48;
    if (mappedT < 2.26) return evaluateLoop(mappedT);
    const t = mappedT - 2.26;
    const amp = clamp01(st.level || 0);
    const blend = easeInOutCubic(remap(mappedT, 2.26, 2.75));
    const phase = st.paused ? 'paused' : (st.phase === 'speaking' ? 'speaking' : (st.phase === 'thinking' || st.phase === 'working') ? 'thinking' : st.muted ? 'muted' : 'listening');

    let bobY = 0, hopY = 0, r = DOT_R_BIG, sx = 1, sy = 1, tiltDeg = 0, glow = 1, lx = 0, ly = 0, blink = 0, sq = 0, sm = 0.12;
    if (phase === 'listening') {
      const br = Math.sin(t * 1.8) * 0.015;
      bobY = Math.sin(t * 2.15) * 4.8; r = DOT_R_BIG * (1 + amp * 0.085 + br * 0.25);
      sx = 1 - br * 0.5 + amp * 0.025; sy = 1 + br * 0.5 + amp * 0.025;
      tiltDeg = Math.sin(t * 0.68) * 1.8; glow = Math.min(1.18, Math.max(0.75, 0.85 + amp * 0.33 + 0.08 * Math.sin(t * 2.0)));
      lx = Math.sin(t * 0.55) * 5; ly = Math.cos(t * 0.41) * 2.4;
      blink = periodicBlink(t, 4.0, 2.2); sm = 0.12 + amp * 0.25;
    } else if (phase === 'thinking') {
      const gl = Math.sin(t * 1.35);
      const p = 0.5 + 0.5 * Math.sin(t * 2.6);
      bobY = Math.sin(t * 1.65) * 3.8; r = DOT_R_BIG * (0.985 + 0.02 * p);
      sx = 1 + 0.01 * (0.5 - p); sy = 1 - 0.01 * (0.5 - p);
      tiltDeg = gl * 5.2; glow = 0.78 + 0.18 * Math.sin(t * 2.6);
      lx = gl * 18; ly = -6 + Math.cos(t * 1.1) * 4;
      blink = periodicBlink(t, 4.6, 3.1); sm = 0.08;
    } else if (phase === 'speaking') {
      const gSq = smoothPulse(st.speakingAge != null ? st.speakingAge : 10, 0.04, 0.88, 0.36);
      const cad = 0.5 + 0.5 * Math.sin(t * 7.8 + Math.sin(t * 3.3) * 0.9);
      const e = Math.min(1, cad * 0.55 + amp * 0.75);
      bobY = Math.sin(t * 2.8) * 4.2; hopY = -10.5 * gSq - 5.5 * e;
      const bs = 0.028 * e + 0.032 * gSq;
      r = DOT_R_BIG * (1.02 + e * 0.055); sx = 1 - bs * 0.65; sy = 1 + bs;
      tiltDeg = Math.sin(t * 1.6) * 3.2 - 2.6 * gSq; glow = Math.min(1.24, 1.12 + e * 0.12);
      lx = Math.sin(t * 0.95) * 5.5; ly = -3 * gSq;
      blink = periodicBlink(t, 4.4, 1.8); sq = gSq; sm = Math.min(0.95, 0.35 + e * 0.52 + gSq * 0.25);
    } else if (phase === 'paused') {
      bobY = Math.sin(t * 0.9) * 2.0; r = DOT_R_BIG * 0.95; glow = 0.22; blink = 0.88; sm = 0;
    } else {
      bobY = Math.sin(t * 1.35) * 2.8; r = DOT_R_BIG * 0.96; tiltDeg = Math.sin(t * 0.45) * 0.9;
      glow = 0.35; blink = periodicBlink(t, 5.4, 2.0); sm = 0.04;
    }

    return {
      g: G_PEEK + 380, s: S_BASE * 0.65, angDeg: ANG_BASE * 0.55, hAlpha: 0, hScale: 0.86,
      ox: CX, oy: CY + (bobY + hopY) * blend,
      radius: lerp(DOT_R_BIG, r, blend), sx: lerp(1, sx, blend), sy: lerp(1, sy, blend),
      tiltDeg: tiltDeg * blend, glowAlpha: lerp(1, glow, blend),
      faceAlpha: 1, faceScale: 1, lookX: lx * blend, lookY: ly * blend,
      blink, happySquint: sq, smileOpen: sm, orbInFront: true,
    };
  }

  // Light surfaces get the dark halves: decided by the text colour the canvas inherits.
  function isLightSurface(canvas) {
    const m = getComputedStyle(canvas).color.match(/[\d.]+/g);
    return !!m && (+m[0] + +m[1] + +m[2]) / 3 < 128;
  }

  // Satin mint ball, unit circle on an N x N picture. Drawn once per theme, then scaled.
  const ballCache = {};
  function satinBall(light) {
    const key = light ? 'light' : 'dark';
    if (ballCache[key]) return ballCache[key];
    const N = 320;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d');
    const im = g.createImageData(N, N);
    const d = im.data;
    const mint = [0x8f / 255, 0xe3 / 255, 0xb0 / 255];
    const edge = [0.10, 0.42, 0.26];
    for (let y = 0, i = 0; y < N; y++) {
      const sy = (y + 0.5) * 2 / N - 1;
      for (let x = 0; x < N; x++, i += 4) {
        const sx = (x + 0.5) * 2 / N - 1;
        const r2 = sx * sx + sy * sy;
        const sz = Math.sqrt(Math.max(0, 1 - r2));
        const lit = clamp01((-0.45 * sx - 0.55 * sy + 0.70 * sz + 0.55) / 1.55);
        const sheen = (light ? 0.16 : 0.13) * Math.exp(-((sx + 0.32) ** 2 + (sy + 0.34) ** 2) / 0.26);
        const rim = light ? 0.16 * clamp01((Math.sqrt(r2) - 0.965) / 0.035) : 0;
        for (let k = 0; k < 3; k++) {
          const v = mint[k] * (0.813 + 0.34 * lit) + sheen;
          d[i + k] = 255 * clamp01(v * (1 - rim) + edge[k] * rim);
        }
        d[i + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
    return (ballCache[key] = c);
  }

  const TH = (ANG_BASE * Math.PI) / 180;
  // Screen point -> logo space before its 14.5 degree turn, so light always falls from the top left.
  const unturn = (x, y) => [
    CX + (x - CX) * Math.cos(TH) + (y - CY) * Math.sin(TH),
    CY - (x - CX) * Math.sin(TH) + (y - CY) * Math.cos(TH),
  ];

  function drawSemicircles(ctx, f, light, px) {
    if (f.hAlpha <= 0.002) return;
    const near = 1 - clamp01((f.g - G_BASE) / 115); // mint light on the inner edges while the ball is close
    const half = (right) => {
      const cx = right ? 540 : 484, cy = right ? 470 : 554;
      ctx.beginPath();
      if (right) ctx.arc(cx, cy, R_HALF, -Math.PI * 0.5, Math.PI * 0.5, false);
      else ctx.arc(cx, cy, R_HALF, Math.PI * 0.5, Math.PI * 1.5, false);
      ctx.closePath();
    };
    const place = (right) => ctx.translate(right ? f.g - G_BASE : G_BASE - f.g, right ? S_BASE - f.s : f.s - S_BASE);
    ctx.save();
    ctx.globalAlpha = clamp01(f.hAlpha);
    ctx.translate(CX, CY);
    ctx.rotate((f.angDeg * Math.PI) / 180);
    ctx.scale(f.hScale, f.hScale);
    ctx.translate(-CX, -CY);
    const p0 = unturn(220, 220), p1 = unturn(740, 856);
    const face = ctx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
    face.addColorStop(0, light ? '#2e2f32' : '#fbfcfd');
    face.addColorStop(1, light ? '#111213' : '#d7d9de');
    if (light) {
      for (const right of [false, true]) {
        ctx.save();
        ctx.shadowColor = 'rgba(13,18,15,.17)';
        ctx.shadowBlur = 44 * px; ctx.shadowOffsetX = 8 * px; ctx.shadowOffsetY = 15 * px;
        place(right); half(right); ctx.fillStyle = face; ctx.fill();
        ctx.restore();
      }
    }
    for (const right of [false, true]) {
      ctx.save();
      place(right); half(right);
      ctx.fillStyle = face; ctx.fill();
      ctx.clip();
      const l0 = unturn(300, 200), l1 = unturn(720, 830);
      const rim = ctx.createLinearGradient(l0[0], l0[1], l1[0], l1[1]);
      rim.addColorStop(0, light ? 'rgba(255,255,255,.085)' : 'rgba(255,255,255,.30)');
      rim.addColorStop(0.45, 'rgba(255,255,255,0)');
      rim.addColorStop(0.55, 'rgba(0,0,0,0)');
      rim.addColorStop(1, light ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,.055)');
      ctx.strokeStyle = rim;
      half(right);
      ctx.lineWidth = 18; ctx.stroke();
      ctx.lineWidth = 7; ctx.stroke();
      if (near > 0.01) {
        const kiss = ctx.createRadialGradient(DOT_X0, DOT_Y0, DOT_R0, DOT_X0, DOT_Y0, DOT_R0 + 110);
        kiss.addColorStop(0, 'rgba(143,227,176,' + ((light ? 0.10 : 0.08) * near).toFixed(4) + ')');
        kiss.addColorStop(1, 'rgba(143,227,176,0)');
        ctx.fillStyle = kiss;
        ctx.fillRect(DOT_X0 - 160, DOT_Y0 - 160, 320, 320);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  const mintA = (a) => 'rgba(143,227,176,' + Math.max(0, a).toFixed(4) + ')';
  function halo(ctx, x, y, r0, r1, stops) {
    const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
    for (const [at, col] of stops) g.addColorStop(at, col);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r1, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFace(ctx, f, r, ink, alpha) {
    const eyeSep = r * 0.275, eyeY = -r * 0.095, eyeW = r * 0.118;
    const eyeH = r * 0.215 * (1 - 0.88 * f.blink), strokeW = r * 0.068;
    const pillA = clamp01(alpha * (1 - f.happySquint));
    const squintA = clamp01(alpha * f.happySquint);
    const col = (a) => 'rgba(' + ink + ',' + clamp01(a).toFixed(4) + ')';
    if (pillA > 0.005) {
      ctx.fillStyle = col(pillA);
      for (const ex of [-eyeSep, eyeSep]) {
        ctx.beginPath();
        if (eyeH <= eyeW * 1.05) {
          ctx.ellipse(ex, eyeY, eyeW * 0.5, Math.max(1.5, eyeH * 0.5), 0, 0, Math.PI * 2);
        } else {
          const half = (eyeH - eyeW) * 0.5, er = eyeW * 0.5;
          ctx.arc(ex, eyeY - half, er, Math.PI, 0, false);
          ctx.arc(ex, eyeY + half, er, 0, Math.PI, false);
          ctx.closePath();
        }
        ctx.fill();
      }
    }
    ctx.lineCap = 'round';
    if (squintA > 0.005) {
      const sqY = eyeY + r * 0.01, rx = r * 0.115, ry = r * 0.085;
      ctx.strokeStyle = col(squintA);
      ctx.lineWidth = strokeW * 0.92;
      for (const ex of [-eyeSep, eyeSep]) {
        ctx.beginPath();
        ctx.moveTo(ex - rx, sqY + ry * 0.25);
        ctx.bezierCurveTo(ex - rx * 0.55, sqY - ry * 1.15, ex + rx * 0.55, sqY - ry * 1.15, ex + rx, sqY + ry * 0.25);
        ctx.stroke();
      }
    }
    const smW = r * (0.255 + 0.055 * f.smileOpen);
    const smY = r * (0.145 - 0.018 * f.smileOpen);
    const smDip = r * (0.155 + 0.065 * f.smileOpen);
    ctx.strokeStyle = col(alpha);
    ctx.lineWidth = strokeW;
    ctx.beginPath();
    ctx.moveTo(-smW, smY);
    ctx.bezierCurveTo(-smW * 0.52, smY + smDip, smW * 0.52, smY + smDip, smW, smY);
    ctx.stroke();
  }

  function drawOrbAndFace(ctx, f, light) {
    const r = f.radius;
    if (r <= 0.5) return;
    const ga = Math.min(1.3, f.glowAlpha);
    const seam = 1 - clamp01(ga);
    if (seam > 0.01 && f.hAlpha > 0.01) {
      halo(ctx, f.ox, f.oy, r * 0.55, r * 2.15, [[0, mintA((light ? 0.075 : 0.115) * seam)], [1, mintA(0)]]);
    }
    if (ga > 0.002) {
      if (light) {
        halo(ctx, f.ox + r * 0.04, f.oy + r * 0.14, r * 0.25, r * 1.48,
          [[0, 'rgba(13,51,31,' + (ga * 0.16).toFixed(4) + ')'], [0.55, mintA(ga * 0.10)], [1, mintA(0)]]);
      } else {
        halo(ctx, f.ox, f.oy, r * 0.55, r * 2.15, [[0, mintA(ga * 0.22)], [0.52, mintA(ga * 0.065)], [1, mintA(0)]]);
      }
    }

    ctx.save();
    ctx.translate(f.ox, f.oy);
    ctx.rotate((f.tiltDeg * Math.PI) / 180);
    ctx.scale(f.sx, f.sy);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(satinBall(light), -r, -r, r * 2, r * 2);
    const tuck = f.orbInFront ? 0 : 1 - clamp01((f.g - G_BASE) / (G_PEEK - G_BASE));
    if (tuck > 0.005) {
      ctx.rotate(TH);
      const ao = ctx.createLinearGradient(-r * 0.1, 0, r * 0.45, 0);
      ao.addColorStop(0, 'rgba(0,15,8,0)');
      ao.addColorStop(1, 'rgba(0,15,8,' + (0.22 * tuck).toFixed(4) + ')');
      ctx.fillStyle = ao;
      ctx.fillRect(-r, -r, r * 2, r * 2);
    }
    ctx.restore();

    if (f.faceAlpha > 0.005 && f.faceScale > 0.01) {
      ctx.translate(f.lookX, f.lookY);
      ctx.scale(f.faceScale, f.faceScale);
      ctx.save(); // thin light lip below each line, so the face looks pressed into the ball
      ctx.translate(r * 0.0077, r * 0.011);
      drawFace(ctx, f, r, '224,252,237', f.faceAlpha * 0.30);
      ctx.restore();
      drawFace(ctx, f, r, '10,18,13', f.faceAlpha);
    }
    ctx.restore();
  }

  function mount(canvas, opts) {
    if (!canvas || !canvas.getContext) return null;
    const ctx = canvas.getContext('2d');
    const mode = (opts && opts.mode) || 'loop';
    const startOffset = (opts && opts.startOffset) || 0;
    const mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const isReduced = () => !!(mqReduce && mqReduce.matches);

    let rafId = 0, running = false, destroyed = false, manualLock = false;
    let startMs = 0, lastMs = 0, elapsed = startOffset;
    const state = { phase: 'listening', level: 0, paused: false, muted: false, speakingAge: 10 };
    let lastPhase = 'listening', smoothed = null, cheerAt = -9;

    function syncSize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const w = canvas.clientWidth || parseFloat(canvas.getAttribute('width')) || 160;
      const h = canvas.clientHeight || parseFloat(canvas.getAttribute('height')) || w;
      const bw = Math.max(1, Math.round(w * dpr)), bh = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw; canvas.height = bh;
      }
      return { bw, bh };
    }

    function paintFrame(f) {
      const { bw, bh } = syncSize();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, bw, bh);
      const sc = Math.min(bw, bh) / 1024;
      ctx.translate((bw - 1024 * sc) * 0.5, (bh - 1024 * sc) * 0.5);
      ctx.scale(sc, sc);
      const light = isLightSurface(canvas);
      if (!f.orbInFront) { drawOrbAndFace(ctx, f, light); drawSemicircles(ctx, f, light, sc); }
      else { drawSemicircles(ctx, f, light, sc); drawOrbAndFace(ctx, f, light); }
    }

    function renderStatic() {
      if (mode === 'loop') paintFrame(evaluateLoop(0));
      else if (mode === 'wakeup') paintFrame(evaluateWakeUp(2.26));
      else paintFrame({ ...evaluateLive(2.0, { ...state, level: 0, speakingAge: 10 }), blink: state.paused ? 0.88 : 0 });
    }

    function cancelLoop() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    }

    function tick(now) {
      if (!running || destroyed || manualLock) { rafId = 0; return; }
      if (document.hidden || canvas.offsetWidth === 0 || isReduced()) {
        rafId = 0;
        if (isReduced()) renderStatic();
        return;
      }
      const dt = Math.min(0.1, Math.max(0, (now - lastMs) * 0.001));
      lastMs = now;
      elapsed = startOffset + (now - startMs) * 0.001;
      const effPhase = state.paused ? 'paused' : (state.phase === 'speaking' ? 'speaking' : (state.phase === 'thinking' || state.phase === 'working') ? 'thinking' : state.muted ? 'muted' : 'listening');
      if (effPhase === 'speaking') state.speakingAge = lastPhase !== 'speaking' ? 0 : state.speakingAge + dt;
      else state.speakingAge = 10;
      lastPhase = effPhase;

      let f;
      if (mode === 'loop') f = evaluateLoop(elapsed % DURATION);
      else if (mode === 'wakeup') f = evaluateWakeUp(elapsed);
      else {
        const target = evaluateLive(elapsed, state);
        if (!smoothed || 0.36 + elapsed * 1.48 < 2.26) smoothed = target;
        else {
          const k = Math.min(1, Math.max(0.08, 1 - Math.exp(-dt * 11)));
          const out = { ...target };
          ['ox', 'oy', 'radius', 'sx', 'sy', 'tiltDeg', 'glowAlpha', 'lookX', 'lookY', 'happySquint', 'smileOpen'].forEach((key) => {
            out[key] = lerp(smoothed[key], target[key], k);
          });
          out.blink = lerp(smoothed.blink, target.blink, Math.min(1, k * 1.6));
          smoothed = out;
        }
        f = smoothed;
      }
      const cheer = smoothPulse(elapsed - cheerAt, 0, 0.95, 0.3);
      if (cheer > 0 && f.orbInFront) {
        f = { ...f, oy: f.oy - 26 * cheer, happySquint: Math.max(f.happySquint, cheer), smileOpen: Math.max(f.smileOpen, 0.9 * cheer), blink: f.blink * (1 - cheer) };
      }
      paintFrame(f);
      rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (destroyed) return;
      manualLock = false;
      running = true;
      if (isReduced()) { renderStatic(); return; }
      if (!rafId && !document.hidden && canvas.offsetWidth > 0) {
        const now = performance.now();
        if (!startMs) startMs = now - (elapsed - startOffset) * 1000;
        lastMs = now;
        rafId = requestAnimationFrame(tick);
      }
    }

    function stop() {
      running = false;
      cancelLoop();
    }

    function triggerWakeUp() {
      manualLock = false;
      elapsed = startOffset;
      startMs = performance.now();
      lastMs = startMs;
      smoothed = null;
      state.speakingAge = 10;
      running = true;
      cancelLoop();
      if (isReduced()) renderStatic();
      else if (!document.hidden) rafId = requestAnimationFrame(tick);
    }

    function setState(patch) {
      if (!patch || typeof patch !== 'object') return;
      if (patch.phase !== undefined) state.phase = String(patch.phase || 'listening');
      if (patch.level !== undefined) state.level = clamp01(Number(patch.level) || 0);
      if (patch.paused !== undefined) state.paused = !!patch.paused;
      if (patch.muted !== undefined) state.muted = !!patch.muted;
      if (patch.speakingAge !== undefined) state.speakingAge = Number(patch.speakingAge) || 0;
      if (isReduced() && running && !manualLock) renderStatic();
    }

    function renderAt(tSec, stateOverride) {
      manualLock = true;
      cancelLoop();
      if (stateOverride && typeof stateOverride === 'object') setState(stateOverride);
      if (mode === 'loop') paintFrame(evaluateLoop(((tSec % DURATION) + DURATION) % DURATION));
      else if (mode === 'wakeup') paintFrame(evaluateWakeUp(tSec));
      else paintFrame(evaluateLive(tSec, stateOverride ? { ...state, ...stateOverride } : state));
    }

    const onVis = () => {
      if (destroyed || manualLock) return;
      if (document.hidden) cancelLoop();
      else if (running && !rafId && !isReduced() && canvas.offsetWidth > 0) {
        lastMs = performance.now();
        startMs = lastMs - (elapsed - startOffset) * 1000;
        rafId = requestAnimationFrame(tick);
      }
    };
    const onResize = () => {
      if (destroyed) return;
      if (manualLock) {
        if (mode === 'loop') paintFrame(evaluateLoop(elapsed % DURATION));
        else if (mode === 'wakeup') paintFrame(evaluateWakeUp(elapsed));
      } else if (isReduced()) renderStatic();
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', onResize);

    return {
      start, stop, triggerWakeUp, cheer() { cheerAt = elapsed; }, setState, renderAt, isReduced,
      destroy() {
        destroyed = true; running = false; cancelLoop();
        document.removeEventListener('visibilitychange', onVis);
        window.removeEventListener('resize', onResize);
      },
    };
  }

  window.SesimOrb = { mount, DURATION, evaluateLoop, evaluateWakeUp, evaluateLive };
})();

export function renderPRIconCanvas(size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const s = size / 512;
  ctx.save();
  ctx.scale(s, s);

  const roundedRectPath = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  // Glossy #0A0A0A rounded square background
  const bgGrad = ctx.createLinearGradient(0, 0, 512, 512);
  bgGrad.addColorStop(0, '#141418');
  bgGrad.addColorStop(0.45, '#0A0A0A');
  bgGrad.addColorStop(1, '#050507');
  roundedRectPath(8, 8, 496, 496, 116);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // Ambient center cyan-purple aura
  const aura = ctx.createRadialGradient(256, 256, 24, 256, 256, 256);
  aura.addColorStop(0, 'rgba(34, 211, 238, 0.22)');
  aura.addColorStop(0.55, 'rgba(124, 58, 237, 0.12)');
  aura.addColorStop(1, 'rgba(10, 10, 10, 0)');
  roundedRectPath(8, 8, 496, 496, 116);
  ctx.fillStyle = aura;
  ctx.fill();

  // Top glossy glass dome highlight
  ctx.save();
  roundedRectPath(12, 12, 488, 488, 112);
  ctx.clip();
  const gloss = ctx.createLinearGradient(256, 8, 256, 235);
  gloss.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
  gloss.addColorStop(0.55, 'rgba(255, 255, 255, 0.04)');
  gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.beginPath();
  ctx.moveTo(12, 12);
  ctx.lineTo(500, 12);
  ctx.lineTo(500, 196);
  ctx.bezierCurveTo(375, 242, 137, 242, 12, 196);
  ctx.closePath();
  ctx.fillStyle = gloss;
  ctx.fill();
  ctx.restore();

  // Outer neon border rim
  const borderGrad = ctx.createLinearGradient(24, 24, 488, 488);
  borderGrad.addColorStop(0, 'rgba(34, 211, 238, 0.55)');
  borderGrad.addColorStop(0.5, 'rgba(99, 102, 241, 0.35)');
  borderGrad.addColorStop(1, 'rgba(168, 85, 247, 0.55)');
  roundedRectPath(10, 10, 492, 492, 114);
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Glowing cyan-to-purple PR monogram with connected P -> R bridge
  const prGrad = ctx.createLinearGradient(96, 150, 416, 370);
  prGrad.addColorStop(0, '#22D3EE');
  prGrad.addColorStop(0.48, '#6366F1');
  prGrad.addColorStop(1, '#A855F7');

  const strokePR = () => {
    ctx.beginPath();
    // P stem + loop
    ctx.moveTo(114, 364);
    ctx.lineTo(114, 154);
    ctx.lineTo(212, 154);
    ctx.bezierCurveTo(252, 154, 274, 176, 274, 210);
    ctx.bezierCurveTo(274, 244, 252, 266, 212, 266);
    ctx.lineTo(114, 266);
    // Seamless waist bridge into R
    ctx.moveTo(212, 266);
    ctx.lineTo(282, 266);
    // R stem + loop
    ctx.moveTo(282, 364);
    ctx.lineTo(282, 154);
    ctx.lineTo(348, 154);
    ctx.bezierCurveTo(384, 154, 404, 176, 404, 210);
    ctx.bezierCurveTo(404, 244, 384, 266, 348, 266);
    ctx.lineTo(282, 266);
    // R leg
    ctx.moveTo(334, 266);
    ctx.lineTo(402, 364);
    ctx.stroke();
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 30;
  ctx.strokeStyle = prGrad;
  ctx.shadowColor = 'rgba(99, 102, 241, 0.75)';
  ctx.shadowBlur = 22;
  strokePR();
  ctx.shadowColor = 'rgba(34, 211, 238, 0.55)';
  ctx.shadowBlur = 8;
  strokePR();
  ctx.restore();

  // Glowing cyan Play Triangle inside P loop
  ctx.save();
  const playGrad = ctx.createLinearGradient(164, 176, 228, 244);
  playGrad.addColorStop(0, '#A5F3FC');
  playGrad.addColorStop(0.55, '#22D3EE');
  playGrad.addColorStop(1, '#06B6D4');
  ctx.fillStyle = playGrad;
  ctx.shadowColor = 'rgba(34, 211, 238, 0.9)';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.moveTo(170, 182);
  ctx.quadraticCurveTo(170, 175.5, 178.7, 177.1);
  ctx.lineTo(226, 205);
  ctx.quadraticCurveTo(230.5, 210, 226, 215);
  ctx.lineTo(178.7, 242.9);
  ctx.quadraticCurveTo(170, 244.5, 170, 238);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
  return canvas;
}

export function renderPRIconDataUrl(size: number): string {
  return renderPRIconCanvas(size).toDataURL('image/png');
}

export function installDynamicPWAManifestAndIcons(): void {
  if (typeof document === 'undefined') return;
  try {
    let appleLink = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
    if (!appleLink) {
      appleLink = document.createElement('link');
      appleLink.rel = 'apple-touch-icon';
      appleLink.href = '/apple-touch-icon.png';
      document.head.appendChild(appleLink);
    }

    let manifestLink = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    if (!manifestLink) {
      manifestLink = document.createElement('link');
      manifestLink.rel = 'manifest';
      manifestLink.href = '/manifest.webmanifest';
      document.head.appendChild(manifestLink);
    }
  } catch {
    // Gracefully keep static manifest / icon links
  }
}

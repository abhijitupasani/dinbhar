function drawCoverCrop(
  ctx: CanvasRenderingContext2D,
  source: HTMLCanvasElement,
  targetW: number,
  targetH: number
) {
  const sw = source.width || 1;
  const sh = source.height || 1;
  const scale = Math.max(targetW / sw, targetH / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  const dx = (targetW - dw) / 2;
  const dy = (targetH - dh) / 2;
  ctx.drawImage(source, dx, dy, dw, dh);
}

function drawReelOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  subtitle: string
) {
  const grad = ctx.createLinearGradient(0, h * 0.68, 0, h);
  grad.addColorStop(0, 'rgba(8, 7, 22, 0)');
  grad.addColorStop(1, 'rgba(8, 7, 22, 0.92)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, h * 0.68, w, h * 0.32);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 64px "Bricolage Grotesque", sans-serif';
  ctx.fillText('Dinbhar', 64, h - 150);

  ctx.fillStyle = '#f9a8d4';
  ctx.font = '500 30px "Figtree", sans-serif';
  ctx.fillText(subtitle, 64, h - 95);
}

export function exportWorldAsReelImage(
  sourceCanvas: HTMLCanvasElement | null,
  subtitle: string
): boolean {
  if (!sourceCanvas) return false;
  const out = document.createElement('canvas');
  out.width = 1080;
  out.height = 1920;
  const ctx = out.getContext('2d');
  if (!ctx) return false;

  ctx.fillStyle = '#080716';
  ctx.fillRect(0, 0, out.width, out.height);
  drawCoverCrop(ctx, sourceCanvas, out.width, out.height);
  drawReelOverlay(ctx, out.width, out.height, subtitle);

  const link = document.createElement('a');
  link.download = `dinbhar-world-${Date.now()}.png`;
  link.href = out.toDataURL('image/png');
  link.click();
  return true;
}

export function exportWorldAsReelVideo(
  sourceCanvas: HTMLCanvasElement | null,
  subtitle: string,
  onDone?: () => void
): boolean {
  if (!sourceCanvas || typeof MediaRecorder === 'undefined') return false;
  const out = document.createElement('canvas');
  out.width = 720;
  out.height = 1280;
  const ctx = out.getContext('2d');
  if (!ctx) return false;

  const stream = out.captureStream(30);
  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';
  const recorder = new MediaRecorder(stream, { mimeType: mime });
  const chunks: BlobPart[] = [];

  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dinbhar-reel-${Date.now()}.webm`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    onDone?.();
  };

  recorder.start();
  let active = true;
  const drawFrame = () => {
    if (!active) return;
    ctx.fillStyle = '#080716';
    ctx.fillRect(0, 0, out.width, out.height);
    drawCoverCrop(ctx, sourceCanvas, out.width, out.height);
    drawReelOverlay(ctx, out.width, out.height, subtitle);
    requestAnimationFrame(drawFrame);
  };
  requestAnimationFrame(drawFrame);

  window.setTimeout(() => {
    active = false;
    if (recorder.state !== 'inactive') recorder.stop();
  }, 3600);

  return true;
}

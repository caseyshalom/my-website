/* ========================================
   WebGPU Holographic Card (from vgpu example)
   Preserves WebGPU shader, pointer physics, and resource cleanup.
   ======================================== */
import { clock, effect, frameLoop, init, sampler, surface, texture } from 'https://esm.sh/vgpu@0.6.0';

let shaderSourcePromise = null;
let sharedGpuPromise = null;
const activeRenderers = new Set();

function loadShaderSource() {
  if (!shaderSourcePromise) {
    shaderSourcePromise = fetch('./holographic-card/shader.wgsl').then((res) => {
      if (!res.ok) throw new Error(`Failed to load shader.wgsl: ${res.status}`);
      return res.text();
    });
  }
  return shaderSourcePromise;
}

function getSharedGpu() {
  if (!sharedGpuPromise) {
    sharedGpuPromise = init().catch((err) => {
      sharedGpuPromise = null;
      throw err;
    });
  }
  return sharedGpuPromise;
}

function createScene(gpu, output, fragment) {
  const letteringSize = [2, 2];
  const lettering = texture(gpu, {
    kind: '2d',
    size: letteringSize,
    format: 'r8unorm',
    usage: ['texture_binding', 'copy_dst'],
    label: 'card-lettering-mask',
  });
  gpu.gpu.queue.writeTexture(
    { texture: lettering.gpu },
    new Uint8Array(letteringSize[0] * letteringSize[1]),
    { bytesPerRow: letteringSize[0] },
    [...letteringSize, 1],
  );

  return effect(gpu, fragment, {
    label: 'holographic-card',
    set: {
      params: { resolution: output.size, tilt: [0, 0], pointer: [0.2, -0.25], hover: 0.18 },
      lettering,
      linear: sampler(gpu, { minFilter: 'linear', magFilter: 'linear' }),
    },
  });
}

export function createRenderer(canvas) {
  let disposed = false;
  let removeInput = () => {};
  let stopLoop = () => {};

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    removeInput();
    stopLoop();
    activeRenderers.delete(instance);
  };

  const ready = (async () => {
    const [fragment, context] = await Promise.all([loadShaderSource(), getSharedGpu()]);
    if (disposed) return;

    const output = surface(context, canvas, { dpr: [1, 2] });
    const shader = createScene(context, output, fragment);
    await shader.compile({ colors: [output.format] });
    if (disposed) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let targetHover = 0.18;
    let pointerX = 0;
    let pointerY = 0;
    let tiltX = 0;
    let tiltY = 0;
    let hover = 0.18;
    let lightX = 0.2;
    let lightY = -0.25;

    const move = (event) => {
      if (!event.isPrimary) return;
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(rect.height, rect.width * 1.35);
      pointerX = ((event.clientX - rect.left) - rect.width / 2) / Math.max(1, scale) * 2.5 / 0.64;
      pointerY = ((event.clientY - rect.top) - rect.height / 2) / Math.max(1, scale) * 2.5 / 0.91;
      const distanceX = Math.max(0, Math.abs(pointerX) - 1) * scale * 0.64 / 2.5;
      const distanceY = Math.max(0, Math.abs(pointerY) - 1) * scale * 0.91 / 2.5;
      const approachDistance = Math.max(1, scale) * 1.28 / 2.5;
      const proximity = Math.max(0, 1 - Math.hypot(distanceX, distanceY) / approachDistance);
      targetHover = 0.18 + 0.82 * (proximity * proximity * (3 - 2 * proximity));
    };
    const leave = () => { targetHover = 0.18; };
    const up = (event) => { if (event.pointerType !== 'mouse') leave(); };

    canvas.addEventListener('pointermove', move, { passive: true });
    canvas.addEventListener('pointerdown', move, { passive: true });
    canvas.addEventListener('pointerleave', leave);
    canvas.addEventListener('pointercancel', leave);
    canvas.addEventListener('pointerup', up);

    const unsubscribeResize = output.onResize(() => {
      shader.set({ params: { resolution: output.size } });
    });

    removeInput = () => {
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerdown', move);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('pointercancel', leave);
      canvas.removeEventListener('pointerup', up);
      unsubscribeResize();
    };

    const time = clock(context);
    const loopHandle = frameLoop(context, (currentFrame) => {
      if (disposed) return;
      const activeRatio = Math.max(0, (targetHover - 0.18) / 0.82);
      const targetX = motion.matches ? 0 : Math.max(-1, Math.min(1, pointerX)) * 0.16 * activeRatio;
      const targetY = motion.matches ? 0 : -Math.max(-1, Math.min(1, pointerY)) * 0.12 * activeRatio;
      const blend = motion.matches ? 1 : 1 - Math.exp(-10 * Math.min(time.deltaTime, 0.1));
      tiltX += (targetX - tiltX) * blend;
      tiltY += (targetY - tiltY) * blend;
      hover += (targetHover - hover) * blend;
      if (activeRatio > 0) {
        lightX += (pointerX - lightX) * blend;
        lightY += (pointerY - lightY) * blend;
      }
      shader.set({ params: { tilt: [tiltX, tiltY], pointer: [lightX, lightY], hover } });
      currentFrame.pass(output, shader);
    }, { fps: 60 });

    if (loopHandle && typeof loopHandle.stop === 'function') {
      stopLoop = () => loopHandle.stop();
    } else if (typeof loopHandle === 'function') {
      stopLoop = loopHandle;
    }
  })().catch((error) => {
    if (disposed) return;
    dispose();
    throw error;
  });

  const instance = { ready, dispose };
  activeRenderers.add(instance);
  return instance;
}

export async function disposeAllHolographicCards() {
  for (const renderer of Array.from(activeRenderers)) {
    renderer.dispose();
  }
  if (sharedGpuPromise) {
    try {
      const gpu = await sharedGpuPromise;
      gpu?.dispose();
    } catch {
      // ignore if init failed
    }
    sharedGpuPromise = null;
  }
}

export function mountHolographicCards(root = document) {
  const canvases = root.querySelectorAll('.holo-card__canvas');
  canvases.forEach((canvas) => {
    if (canvas.dataset.holoMounted === 'true') return;
    canvas.dataset.holoMounted = 'true';
    const card = canvas.closest('.project-card--holo');
    const renderer = createRenderer(canvas);
    void renderer.ready.catch((cause) => {
      console.warn('Holographic card WebGPU fallback:', cause);
      if (card) card.classList.add('project-card--fallback');
    });
  });
}

window.addEventListener('pagehide', () => { void disposeAllHolographicCards(); });
window.mountHolographicCards = mountHolographicCards;
window.disposeAllHolographicCards = disposeAllHolographicCards;

// Mount immediately in case initGitHubProjects finished before this module loaded
mountHolographicCards(document);

import type { Channel, Command, Init, Options, Reply, Source } from './protocol';

function hasVisibleFrame(canvas: HTMLCanvasElement) {
    const probe = document.createElement('canvas');

    probe.width = 192;
    probe.height = 108;
    const ctx = probe.getContext('2d', { willReadFrequently: true });

    if (!ctx) return true;
    try {
        ctx.drawImage(canvas, 0, 0, probe.width, probe.height);

        return ctx.getImageData(0, 0, probe.width, probe.height).data.some((value) => value !== 0);
    } catch {
        return true;
    }
}

function supportsWorker(canvas: HTMLCanvasElement) {
    return (
        typeof Worker !== 'undefined' &&
        typeof OffscreenCanvas !== 'undefined' &&
        typeof canvas.transferControlToOffscreen === 'function'
    );
}

export function connect(root: HTMLElement, canvas: HTMLCanvasElement, options: Options): Channel {
    let worker: Worker | undefined;
    let local: Channel | undefined;
    let source: Source | undefined;
    let transferred = false,
        failed = false,
        destroyed = false;
    let timer = 0;

    let verified = false;
    let emptyFrames = 0;

    function shouldVerify(fps: number) {
        return worker && !verified && fps > 0;
    }
    function verifyFrame() {
        if (document.hidden || !root.isConnected) return true;
        verified = hasVisibleFrame(canvas);

        return verified || ++emptyFrames < 2;
    }
    function showStats(data: Extract<Reply, { type: 'stats' }>) {
        if (shouldVerify(data.fps) && !verifyFrame()) {
            void fallback();

            return;
        }
        root.dataset.fps = String(data.fps);
        root.dataset.quality = String(data.level);
        root.dataset.particles = String(data.count);
    }
    function notify(data: Reply) {
        if (data.type === 'started') clearTimeout(timer);
        else if (data.type === 'ready') root.classList.add('key-visual--ready');
        else if (data.type === 'stats') showStats(data);
        else void fallback();
    }
    function stopWorker() {
        clearTimeout(timer);
        worker?.terminate();
        worker = undefined;
    }
    function restoreCanvas() {
        if (!transferred) return;
        const next = canvas.cloneNode(false) as HTMLCanvasElement;

        canvas.replaceWith(next);
        canvas = next;
    }
    async function fallback() {
        if (destroyed || failed) return;
        failed = true;
        stopWorker();
        restoreCanvas();
        try {
            const { createFallback } = await import('./fallback');

            activateFallback(createFallback);
        } catch {
            root.hidden = true;
        }
    }
    function activateFallback(createFallback: typeof import('./fallback').createFallback) {
        if (destroyed) return;
        local = createFallback(canvas, options, notify);
        root.dataset.renderer = 'canvas';

        if (source) local.send({ type: 'shape', source });
    }
    function start() {
        if (!options.animate || !supportsWorker(canvas)) {
            void fallback();

            return;
        }
        try {
            const instance = new Worker(new URL('./scene.worker.ts', import.meta.url), {
                type: 'module',
                name: 'key-visual',
            });

            worker = instance;
            instance.onmessage = ({ data }: MessageEvent<Reply>) => {
                if (worker === instance) notify(data);
            };
            instance.onerror = () => void fallback();
            instance.onmessageerror = () => void fallback();
            const offscreen = canvas.transferControlToOffscreen();

            transferred = true;
            instance.postMessage({ type: 'init', canvas: offscreen, options } satisfies Init, [offscreen]);
            root.dataset.renderer = 'worker';
            timer = window.setTimeout(() => void fallback(), 4000);
        } catch {
            void fallback();
        }
    }
    function remember(message: Command) {
        if (message.type === 'resize') options.view = message.view;

        if (message.type === 'shape') source = message.source;

        if (message.type === 'visibility') options.hidden = message.hidden;
    }
    start();

    return {
        send(message: Command) {
            if (destroyed) return;
            remember(message);

            if (worker) worker.postMessage(message);
            else local?.send(message);
        },
        destroy() {
            destroyed = true;
            stopWorker();
            local?.destroy();
        },
    };
}

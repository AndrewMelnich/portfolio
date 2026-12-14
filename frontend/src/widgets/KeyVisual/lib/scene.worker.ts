import { Engine } from './engine';
import type { Command, Init, Reply } from './protocol';
import { pixelSize, type Pixels } from './shapes';

const read: Pixels = async (url, mobile, timeout) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(new URL(url, location.origin), { signal: controller.signal });

        if (!response.ok) throw new Error('Shape unavailable');
        const image = await createImageBitmap(await response.blob());

        try {
            const { width, height } = pixelSize(image, mobile);
            const ctx = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true });

            if (!ctx) throw new Error('Shape context unavailable');
            ctx.drawImage(image, 0, 0, width, height);

            return ctx.getImageData(0, 0, width, height);
        } finally {
            image.close();
        }
    } finally {
        clearTimeout(timer);
    }
};
let engine: Engine | undefined;
const notify = (reply: Reply) => self.postMessage(reply);

function initialize(data: Init) {
    const ctx = data.canvas.getContext('2d');

    if (!ctx || typeof requestAnimationFrame !== 'function' || typeof createImageBitmap !== 'function') {
        notify({ type: 'error' });

        return;
    }
    engine = new Engine(ctx, data.options, read, notify);
    notify({ type: 'started' });
}

self.onmessage = ({ data }: MessageEvent<Init | Command>) => {
    if (data.type === 'init') initialize(data);
    else engine?.send(data);
};

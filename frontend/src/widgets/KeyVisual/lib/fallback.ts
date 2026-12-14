import { Engine } from './engine';
import type { Notify, Options } from './protocol';
import { pixelSize, type Pixels } from './shapes';

const read: Pixels = async (url, mobile, timeout) => {
    const image = new Image();

    image.decoding = 'async';
    image.src = url;
    const timer = setTimeout(() => image.removeAttribute('src'), timeout);

    try {
        await image.decode();
        const canvas = document.createElement('canvas');
        const { width, height } = pixelSize(image, mobile);

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        if (!ctx) throw new Error('Shape context unavailable');
        ctx.drawImage(image, 0, 0, width, height);

        return ctx.getImageData(0, 0, width, height);
    } finally {
        clearTimeout(timer);
    }
};

export function createFallback(canvas: HTMLCanvasElement, options: Options, notify: Notify) {
    const ctx = canvas.getContext('2d');

    if (!ctx) throw new Error('Canvas unavailable');

    return new Engine(ctx, options, read, notify, options.animate ? 3 : 0);
}

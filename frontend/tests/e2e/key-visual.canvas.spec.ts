import { expect, test } from '@playwright/test';
import { collectErrors, openRoute } from './app';

test('keeps one renderer across Astro navigation and updates the mobile budget', async ({ page }) => {
    const errors = collectErrors(page);

    await openRoute(page, '/');
    const visual = page.locator('.key-visual--ready');

    await expect(visual).toHaveAttribute('data-renderer', 'worker');
    const worker = page.workers().find((w) => w.url().includes('scene.worker'));

    expect(worker).toBeDefined();
    await expect(visual).toHaveCSS('--kv-morph-ms', '900');
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(async () => Number(await visual.getAttribute('data-particles'))).toBeLessThanOrEqual(700);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect.poll(async () => Number(await visual.getAttribute('data-particles'))).toBeGreaterThan(700);
    await page.locator('.js-case-card').first().click();
    await expect(page.locator('.case-view')).toBeVisible();
    await expect(visual).toHaveAttribute('data-renderer', 'worker');
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-astro-transition'));
    await page.goBack();
    await expect(page.locator('.hero__eyebrow')).toBeAttached();
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-astro-transition'));
    await page.locator('.js-case-card').first().scrollIntoViewIfNeeded();
    await expect(page.locator('.js-case-card').first()).toBeVisible();
    expect(page.workers().filter((w) => w.url().includes('scene.worker'))).toEqual([worker]);
    expect(errors).toEqual([]);
});

for (const mode of ['unsupported', 'failed', 'crashed']) {
    test('uses one fallback canvas when worker is ' + mode, async ({ page }) => {
        await page.addInitScript((kind) => {
            if (kind === 'unsupported') Object.defineProperty(window, 'OffscreenCanvas', { value: undefined });
            else if (kind === 'failed')
                window.Worker = new Proxy(Worker, {
                    construct() {
                        throw new Error('Simulated startup failure');
                    },
                });
            else
                window.Worker = class extends Worker {
                    constructor(url: string | URL, options?: WorkerOptions) {
                        super(url, options);
                        this.addEventListener('message', (e) => {
                            if (e.data.type === 'ready') this.dispatchEvent(new Event('error'));
                        });
                    }
                };
        }, mode);
        await openRoute(page, '/');
        const root = page.locator('.key-visual--ready');

        await expect(root).toHaveAttribute('data-renderer', 'canvas');
        await expect(root.locator('canvas')).toHaveCount(1);
        await expect.poll(async () => Number(await root.getAttribute('data-fps'))).toBeGreaterThan(0);
        await expect.poll(() => page.workers().length).toBe(0);
    });
}

test('handles touch, passive tilt and changes to reduced motion', async ({ browser, baseURL }) => {
    const page = await browser.newPage({
        baseURL,
        hasTouch: true,
        isMobile: true,
        viewport: { width: 390, height: 844 },
    });

    try {
        await page.addInitScript(() => {
            const messages = { taps: 0, tilt: 0, prompts: 0 };

            Object.assign(window, { messages });
            Object.defineProperty(DeviceOrientationEvent, 'requestPermission', {
                value: () => {
                    messages.prompts++;
                },
            });
            window.Worker = class extends Worker {
                override postMessage(
                    data: { type: string; tilt: { x: number } },
                    transfer?: Transferable[] | StructuredSerializeOptions,
                ) {
                    if (data.type === 'tap') messages.taps++;

                    if (data.type === 'input') messages.tilt = data.tilt.x;

                    if (Array.isArray(transfer)) super.postMessage(data, transfer);
                    else super.postMessage(data, transfer);
                }
            };
        });
        await openRoute(page, '/');
        const scene = page.locator('.key-visual--ready');

        await expect(scene).toHaveAttribute('data-renderer', 'worker');
        const hero = page.locator('.hero__eyebrow');

        await hero.tap();
        await hero.evaluate((node) => {
            for (const [type, clientX] of [
                ['pointerdown', 0],
                ['pointermove', 100],
                ['pointerup', 100],
            ] as const) {
                node.dispatchEvent(
                    new PointerEvent(type, { pointerType: 'touch', bubbles: true, isPrimary: true, clientX }),
                );
            }

            for (const gamma of [0, 12])
                window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { beta: 30, gamma }));
        });
        const read = () =>
            page.evaluate(
                () => (window as Window & { messages?: { taps: number; tilt: number; prompts: number } }).messages,
            );

        await expect.poll(async () => (await read())?.tilt).toBeGreaterThan(0);
        expect(await read()).toMatchObject({ taps: 1, prompts: 0 });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await expect(scene).toHaveAttribute('data-renderer', 'canvas');
        await expect(scene).toHaveAttribute('data-fps', '0');
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await expect(scene).toHaveAttribute('data-renderer', 'worker');
        await expect.poll(() => page.workers().length).toBe(1);
    } finally {
        await page.close();
    }
});

test('rapid history traversal cancels only the outgoing transition', async ({ page }) => {
    const errors = collectErrors(page);

    await openRoute(page, '/');
    await page.waitForSelector('.key-visual--ready');
    await page.evaluate(
        () =>
            new Promise<void>((resolve) => {
                document.addEventListener(
                    'astro:after-swap',
                    () => {
                        document.addEventListener('astro:after-swap', () => resolve(), { once: true });
                        history.back();
                    },
                    { once: true },
                );
                document.querySelector<HTMLElement>('.js-case-card')?.click();
            }),
    );
    await expect(page.locator('.hero__eyebrow')).toBeVisible();
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-astro-transition'));
    await expect(page.locator('.key-visual--ready')).toHaveAttribute('data-renderer', 'worker');
    expect(errors).toEqual([]);
});

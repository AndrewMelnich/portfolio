import { expect, test } from '@playwright/test';
import { collectErrors, openRoute } from './app';

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
    test('requests only selected slides, ' + reducedMotion, async ({ page }) => {
        await page.emulateMedia({ reducedMotion });
        const downloads: string[] = [];
        const errors = collectErrors(page);

        page.on('request', (req) => {
            if (req.url().includes('/chillbase/gallery-')) downloads.push(req.url());
        });
        await openRoute(page, '/cases/chillbase/');
        const buttons = page.locator('.js-case-gallery-thumb');

        await expect(buttons).toHaveCount(8);
        expect(downloads).toHaveLength(0);
        await buttons.nth(2).click();
        await expect(page.locator('.js-case-gallery-image.is-active')).toHaveAttribute('src', /gallery-02.jpg/);
        expect(downloads.every((url) => url.endsWith('gallery-02.jpg'))).toBe(true);
        expect(downloads.length).toBeGreaterThan(0);
        await page.locator('.js-case-gallery-prev').click();
        await expect(buttons.nth(1)).toHaveAttribute('aria-pressed', 'true');
        expect(errors).toEqual([]);
    });
}

test('retains the cover after a failed download and permits a retry', async ({ page }) => {
    await page.route('**/chillbase/gallery-01.jpg', (route) => route.abort(), { times: 1 });
    await openRoute(page, '/cases/chillbase/');
    const next = page.locator('.js-case-gallery-next');
    const active = page.locator('.js-case-gallery-image.is-active');
    const failure = page.waitForEvent('requestfailed', (request) => request.url().endsWith('/gallery-01.jpg'));

    await next.click();
    await failure;
    await expect(page.locator('.js-case-gallery')).not.toHaveClass(/is-busy/);
    await expect(active).toHaveAttribute('src', /cover.jpg/);
    await next.click();
    await expect(active).toHaveAttribute('src', /gallery-01.jpg/);
});

test('keeps the flying slide aligned with the gallery during page scroll', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openRoute(page, '/cases/ren/');
    await page.locator('.js-case-gallery-next').click();

    const slide = page.locator('.case-view__gallery-fly');
    const movement = await slide.evaluate(async (image) => {
        const stage = document.querySelector('.js-case-gallery-stage')!;
        const animation = image.getAnimations()[0];

        animation.pause();
        await animation.ready;
        const offset = () => image.getBoundingClientRect().top - stage.getBoundingClientRect().top;
        const before = offset();
        const start = window.scrollY;

        window.scrollBy({ top: 180, behavior: 'instant' });
        const drift = offset() - before;

        animation.play();

        return { drift, scroll: window.scrollY - start };
    });

    expect(movement.scroll).toBeGreaterThan(0);
    expect(Math.abs(movement.drift)).toBeLessThan(1);
    await expect(slide).toHaveCount(0);
});

test('keeps the thumbnail strip at its full height while scrolling past the visible slides', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openRoute(page, '/cases/chillbase/');

    const gallery = page.locator('.js-case-gallery');
    const film = page.locator('.case-view__film');
    const thumbs = page.locator('.js-case-gallery-thumb');
    const next = page.locator('.js-case-gallery-next');
    const prev = page.locator('.js-case-gallery-prev');

    await expect(film).toHaveClass(/is-reveal-complete/);
    const firstHidden = await film.evaluate((element) => {
        const right = element.getBoundingClientRect().right;

        return Array.from(element.children).findIndex((item) => item.getBoundingClientRect().left >= right);
    });

    expect(firstHidden).toBeGreaterThan(0);

    await film.evaluate((element) => {
        element.addEventListener('scroll', () => {
            if (element.scrollTop !== 0) element.setAttribute('data-vertical-scroll', 'true');
        });
    });

    for (let index = 1; index <= firstHidden; index++) {
        await next.click();
        await expect(thumbs.nth(index)).toHaveAttribute('aria-pressed', 'true');
        await expect(gallery).not.toHaveClass(/is-busy/);
    }

    expect(await film.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
    expect(await film.evaluate((element) => element.scrollHeight)).toBe(
        await film.evaluate((element) => element.clientHeight),
    );
    await expect(film).not.toHaveAttribute('data-vertical-scroll', 'true');

    for (let index = firstHidden - 1; index >= 0; index--) {
        await prev.click();
        await expect(thumbs.nth(index)).toHaveAttribute('aria-pressed', 'true');
        await expect(gallery).not.toHaveClass(/is-busy/);
    }

    expect(await film.evaluate((element) => element.scrollLeft)).toBe(0);
    await expect(film).not.toHaveAttribute('data-vertical-scroll', 'true');
});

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

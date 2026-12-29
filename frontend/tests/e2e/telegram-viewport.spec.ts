import { devices, expect, test } from '@playwright/test';
import { openRoute } from './app';

test.use({
    ...devices['Pixel 7'],
    viewport: { width: 390, height: 700 },
    screen: { width: 390, height: 844 },
    reducedMotion: 'reduce',
});

test('keeps Telegram section heights stable through resizing and navigation', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(window, 'TelegramWebview', { value: {} }));
    await openRoute(page, '/');

    const root = page.locator('html');
    const hero = page.locator('.hero');
    const visual = page.locator('.key-visual');

    await expect(root).toHaveCSS('--mobile-vh', '8.44px');
    await expect(hero).toHaveCSS('min-height', '844px');
    await expect(visual).toHaveCSS('height', '844px');

    await page.setViewportSize({ width: 390, height: 780 });
    await expect(root).toHaveCSS('--vh', '7.8px');
    await expect(hero).toHaveCSS('min-height', '844px');
    await expect(visual).toHaveCSS('height', '844px');

    await page.locator('.featured-cases__all').click();
    await expect(page).toHaveURL(/\/cases\/$/);
    await expect(page.locator('.cases-view')).toBeVisible();
    await expect(root).toHaveCSS('--mobile-vh', '8.44px');
    await expect(visual).toHaveCSS('height', '844px');
    await expect(page.locator('body')).toHaveClass(/telegram-web-view/);

    await page.goBack();
    await expect(hero).toHaveCSS('min-height', '844px');
    await expect(visual).toHaveCSS('height', '844px');
});

test('keeps the service page layout stable when Telegram hides its toolbar', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(window, 'TelegramWebview', { value: {} }));
    await openRoute(page, '/razrabotka-saytov-pod-klyuch/');

    const layout = () =>
        page.locator('.website__hero, .website__visual, .website__section').evaluateAll((elements) =>
            elements.map((element) => {
                const { height, paddingTop, paddingBottom } = getComputedStyle(element);

                return { height, paddingTop, paddingBottom };
            }),
        );

    await expect(page.locator('html')).toHaveCSS('--mobile-vh', '8.44px');
    const before = await layout();

    await page.setViewportSize({ width: 390, height: 780 });
    await expect(page.locator('html')).toHaveCSS('--vh', '7.8px');
    expect(await layout()).toEqual(before);
    await expect(page.locator('.website__hero')).toHaveCSS('min-height', '844px');
});

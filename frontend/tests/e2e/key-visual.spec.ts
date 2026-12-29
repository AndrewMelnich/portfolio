import { expect, test } from '@playwright/test';
import { openRoute } from './app';

test.use({ deviceScaleFactor: 2 });
test('static shape respects motion preferences and both sides of 1024px', async ({ page }) => {
    await openRoute(page, '/');
    const root = page.locator('.key-visual--ready');

    await expect(root).toHaveAttribute('data-renderer', 'canvas');

    for (const width of [1440, 390, 1025, 1024, 1440]) {
        await page.setViewportSize({ width, height: 844 });
        const containerWidth = await root.evaluate((element) => element.clientWidth);
        await expect(root.locator('canvas')).toHaveAttribute(
            'width',
            String(Math.round(containerWidth * (width > 1024 ? 1.5 : 1))),
        );
    }
    expect(page.workers()).toHaveLength(0);
    await expect(root).toHaveAttribute('data-fps', '0');
});

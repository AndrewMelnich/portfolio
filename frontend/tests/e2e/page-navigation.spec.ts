import { expect, test } from '@playwright/test';
import { openRoute } from './app';

test('a fast downward drag outside the panel restores the section navigation button', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openRoute(page, '/');
    const reveal = page.getByRole('button', { name: 'Показать навигацию по разделам' });
    const next = page.getByRole('button', { name: 'Следующий раздел' });
    const panel = page.locator('.js-page-nav-pill');

    await reveal.click();
    await panel.hover();
    const { x, y } = await panel.evaluate((element) => {
        const { left, width, bottom, height } = element.getBoundingClientRect();

        return { x: left + width / 2, y: bottom + height };
    });

    await page.mouse.down();
    await page.mouse.move(x, y);
    await page.mouse.up();

    await expect(reveal).toBeVisible();
    await expect(reveal).toHaveAttribute('aria-expanded', 'false');
    await expect(reveal).toBeFocused();
    await reveal.click();
    await expect(next).toBeVisible();
});

test('only clicks on the navigation arrows change the section', async ({ page }) => {
    await openRoute(page, '/');
    const reveal = page.getByRole('button', { name: 'Показать навигацию по разделам' });
    const next = page.getByRole('button', { name: 'Следующий раздел' });

    await reveal.click();
    await next.dragTo(page.getByRole('button', { name: 'Предыдущий раздел' }));
    await expect(page).toHaveURL('/');
    await next.click();
    await expect(page).toHaveURL(/#about$/);
    await page.keyboard.press('Escape');
    await expect(reveal).toBeFocused();
});

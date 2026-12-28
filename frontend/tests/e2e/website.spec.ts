import { expect, test } from '@playwright/test';
import { collectErrors, openRoute } from './app';

test('returns to the service portfolio after following an in-page price link and a case', async ({ page }) => {
    const errors = collectErrors(page);
    const route = '/razrabotka-saytov-pod-klyuch/';

    await openRoute(page, '/');
    await page.getByRole('link', { name: 'Разработка сайтов под ключ' }).click();
    await page.getByRole('link', { name: 'от 60 000 ₽' }).click();
    await expect(page.getByRole('heading', { name: 'Сколько стоит сайт' })).toBeInViewport();
    await expect(page).toHaveURL(route);

    const project = page.getByRole('link', { name: /TNF/ });

    await project.scrollIntoViewIfNeeded();
    await project.click();
    await expect(page).toHaveURL('/cases/tnf/');
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-astro-transition'));
    await page.goBack();
    await expect(project).toBeInViewport();
    await expect(page.locator('canvas')).toHaveCount(1);

    await page.getByRole('link', { name: 'Обсудить проект' }).click();
    await expect(page.getByRole('link', { name: 'andrew.melnich@yandex.ru' }).first()).toBeInViewport();
    expect(errors).toEqual([]);
});

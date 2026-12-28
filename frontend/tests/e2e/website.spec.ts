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


test('recalculates a landing page and carries the selected options into the draft', async ({ page }) => {
    await openRoute(page, '/razrabotka-saytov-pod-klyuch/');
    await page.getByRole('button', { name: 'Рассчитать стоимость' }).first().click();
    const dialog = page.getByRole('dialog');
    const total = dialog.getByLabel('Предварительная стоимость');

    await dialog.getByRole('button', { name: 'Далее' }).click();
    await expect(total).toHaveText('от 60 000 ₽');
    await dialog.getByRole('button', { name: 'Добавить блок' }).click();
    await expect(total).toHaveText('от 62 000 ₽');
    await expect(dialog.locator('.quote__row').filter({ hasText: 'Разработать макет' })).toContainText('от 6 000 ₽');
    await dialog.getByLabel(/Разработать макет/).check();
    await expect(total).toHaveText('от 68 000 ₽');
    await dialog.getByLabel(/Написать тексты/).check();
    await dialog.getByLabel(/Подобрать или создать/).check();
    await dialog.getByRole('button', { name: 'Показать расчёт' }).click();
    await expect(total).toHaveText('от 74 000 ₽');
    await expect(dialog.locator('[data-items]')).toContainText('от 2 000 ₽');
    await dialog.getByRole('textbox').fill('Курс & практика');
    const link = await dialog.getByRole('link', { name: /Telegram/ }).getAttribute('href');
    const draft = new URL(link!).searchParams.get('text')?.replaceAll('\u00a0', ' ');

    expect(draft).toContain('Курс & практика');
    expect(draft).toContain('от 74 000 ₽');
    await dialog.getByRole('button', { name: 'Назад' }).click();
    await dialog.getByRole('button', { name: 'Убрать блок' }).click();
    await expect(total).toHaveText('от 70 000 ₽');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
});

test('adds administration and infrastructure to the corporate price', async ({ page }) => {
    await openRoute(page, '/razrabotka-saytov-pod-klyuch/');
    await page.getByRole('button', { name: 'Рассчитать стоимость' }).first().click();
    const dialog = page.getByRole('dialog');
    const total = dialog.getByLabel('Предварительная стоимость');

    await dialog.getByRole('radio', { name: /Корпоративный сайт/ }).check();
    await dialog.getByRole('button', { name: 'Далее' }).click();
    await expect(total).toHaveText('от 120 000 ₽');
    await expect(dialog.getByLabel('Есть домен?')).toBeVisible();
    await expect(dialog.getByLabel('Есть сервер или хостинг?')).toBeHidden();
    await dialog.getByRole('checkbox', { name: /Панель управления/ }).check();
    await expect(total).toHaveText('от 180 000 ₽');
    await dialog.getByLabel('Есть домен?').selectOption('yes');
    await dialog.getByLabel('Есть сервер или хостинг?').selectOption('no');
    await expect(total).toHaveText('от 192 000 ₽');

    await dialog.getByRole('button', { name: 'Показать расчёт' }).click();
    const link = await dialog.getByRole('link', { name: /Telegram/ }).getAttribute('href');

    expect(new URL(link!).searchParams.get('text')).toContain('Сервер — нет');
    await dialog.getByRole('button', { name: 'Назад' }).click();
    await dialog.getByRole('checkbox', { name: /Панель управления/ }).uncheck();
    await expect(total).toHaveText('от 120 000 ₽');
    await expect(dialog.getByLabel('Есть сервер или хостинг?')).toBeHidden();
});

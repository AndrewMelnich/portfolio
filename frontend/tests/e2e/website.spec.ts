import { expect, test, type Page } from '@playwright/test';
import { collectErrors, openRoute } from './app';

async function openTelegramDraft(page: Page) {
    await page.context().route('https://t.me/**', (route) => route.fulfill({ body: '' }));
    const popup = page.waitForEvent('popup');

    await page.getByRole('dialog').getByRole('button', { name: 'Telegram' }).click();
    const tab = await popup;

    await tab.waitForURL('https://t.me/**');
    const link = tab.url();

    await tab.close();

    return link;
}

test('returns to the service portfolio after following an in-page price link and a case', async ({ page }) => {
    const errors = collectErrors(page);
    const route = '/razrabotka-saytov-pod-klyuch/';

    await openRoute(page, '/');
    await page.locator('.hero').getByRole('link', { name: 'Разработка сайтов под ключ' }).click();
    await page.getByRole('link', { name: 'от 60 000 ₽' }).click();
    await expect(page.getByRole('heading', { name: 'Сколько стоит сделать сайт?' })).toBeInViewport();
    await expect(page.locator('.quote__intro')).toContainText('от 65 000 ₽');
    await expect(page.locator('.quote__intro')).toContainText('от 120 000 ₽');
    await expect(page).toHaveURL(route);

    const project = page.getByRole('link', { name: /РЭН/ });

    await project.scrollIntoViewIfNeeded();
    await project.click();
    await expect(page).toHaveURL('/cases/ren/');
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-astro-transition'));
    await page.goBack();
    await expect(project).toBeInViewport();
    await expect(page.locator('canvas')).toHaveCount(1);

    await page.locator('main').getByRole('link', { name: 'Обсудить проект' }).click();
    await expect(page.getByRole('link', { name: 'andrew.melnich@yandex.ru' }).first()).toBeInViewport();
    expect(errors).toEqual([]);
});

test('case back link returns to pricing at the selected project', async ({ page }) => {
    const route = '/razrabotka-saytov-pod-klyuch/';

    await openRoute(page, route);
    const project = page.getByRole('link', { name: /РЭН/ });

    await project.scrollIntoViewIfNeeded();
    await project.click();
    await expect(page).toHaveURL('/cases/ren/');
    await page.getByRole('link', { name: /Назад/ }).click();
    await expect(page).toHaveURL(route);
    await expect(project).toBeInViewport();
});

test('case back link opens the catalog on direct entry', async ({ page }) => {
    await openRoute(page, '/cases/ren/');
    await page.getByRole('link', { name: /Назад/ }).click();
    await expect(page).toHaveURL('/cases/');
});

test.describe('service portfolio transitions', () => {
    test.use({ reducedMotion: 'no-preference' });

    test('animates the cover from the project card into the case', async ({ page }) => {
        await openRoute(page, '/razrabotka-saytov-pod-klyuch/');
        const project = page.getByRole('link', { name: /РЭН/ });

        await project.scrollIntoViewIfNeeded();
        const animations = await page.evaluateHandle(() => {
            const started: string[] = [];

            document.addEventListener('animationstart', (event) => started.push(event.pseudoElement));

            return started;
        });

        await project.click();
        await expect(page).toHaveURL('/cases/ren/');
        await expect.poll(() => animations.jsonValue()).toContain('::view-transition-group(case-active-image)');
    });
});

for (const width of [1440, 375]) {
    test(`switches languages on the service page at ${width}px`, async ({ page }) => {
        const route = '/razrabotka-saytov-pod-klyuch/';

        await page.setViewportSize({ width, height: 812 });
        await openRoute(page, route);
        const switchTo = async (lang: string) => {
            const menu = page.locator('.js-header-burger');

            if (await menu.isVisible()) await menu.click();
            await page.locator(`a[hreflang="${lang}"]`).click();
            await expect(page.locator('html')).toHaveAttribute('lang', lang);
        };

        await switchTo('en');
        await expect(page).toHaveURL(`/en${route}`);
        await expect(page.locator('h1')).toHaveText('Website design and development');
        await expect(page.getByRole('link', { name: /Russian Energy Week/ })).toHaveAttribute('href', '/en/cases/ren/');
        await switchTo('ru');
        await expect(page).toHaveURL(route);
        await expect(page.locator('h1')).toHaveText('Разработка сайтов под ключ');
    });
}

test('recalculates a landing page and carries the selected options into the draft', async ({ page }) => {
    await openRoute(page, '/razrabotka-saytov-pod-klyuch/');
    await page.getByRole('button', { name: 'Рассчитать стоимость' }).click();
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
    const link = await openTelegramDraft(page);
    const draft = new URL(link).searchParams.get('text')?.replaceAll('\u00a0', ' ');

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
    await page.getByRole('button', { name: 'Рассчитать стоимость' }).click();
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
    const link = await openTelegramDraft(page);

    expect(new URL(link).searchParams.get('text')).toContain('Сервер — нет');
    await dialog.getByRole('button', { name: 'Назад' }).click();
    await dialog.getByRole('checkbox', { name: /Панель управления/ }).uncheck();
    await expect(total).toHaveText('от 120 000 ₽');
    await expect(dialog.getByLabel('Есть сервер или хостинг?')).toBeHidden();
});

test('opens the landing page estimate with the keyboard and matches the calculator', async ({ page }) => {
    await openRoute(page, '/razrabotka-saytov-pod-klyuch/');
    const question = page.getByText('Сколько стоит лендинг, если у меня нет ни дизайна, ни текстов?');
    const answer = page.getByText(/Лендинг из 5 блоков стоит/);

    await expect(answer).toBeHidden();
    await question.press('Enter');
    await expect(answer).toBeVisible();
    await page.getByRole('button', { name: 'Рассчитать стоимость' }).click();
    const dialog = page.getByRole('dialog');

    await dialog.getByRole('button', { name: 'Далее' }).click();

    for (const name of [/Разработать макет/, /Написать тексты/, /Подобрать или создать/]) {
        await dialog.getByLabel(name).check();
    }
    await expect(answer).toContainText(await dialog.getByLabel('Предварительная стоимость').innerText());
    await page.keyboard.press('Escape');
    await question.press('Space');
    await expect(answer).toBeHidden();
});

test('keeps the estimate while browsing cases and copies the draft', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await openRoute(page, '/razrabotka-saytov-pod-klyuch/');
    const dialog = page.getByRole('dialog');

    await page.getByRole('button', { name: /Рассчитать .*Корпоративный сайт/ }).click();
    await dialog.getByLabel(/Каталог с фильтрами/).check();
    await dialog.getByRole('button', { name: 'Показать расчёт' }).click();
    await dialog.getByLabel('Комментарий к проекту').fill('Сайт мастерской');
    await page.keyboard.press('Escape');
    await page.getByRole('link', { name: /Composit/ }).click();
    await expect(page).toHaveURL('/cases/composit/');
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-astro-transition'));
    await page.goBack();
    await page.getByRole('button', { name: 'Рассчитать стоимость' }).click();
    await expect(dialog.getByLabel('Предварительная стоимость')).toHaveText('от 160 000 ₽');
    await dialog.getByRole('button', { name: 'Скопировать расчёт' }).click();
    await expect(dialog.getByText('Скопировано')).toBeVisible();
    const draft = await page.evaluate(() => navigator.clipboard.readText());

    expect(draft).toContain('Сайт мастерской');
    expect(draft).toContain('от 21 дня');
    expect(draft).toContain('Каталог с фильтрами');
});

test('offers Telegram Mini Apps alongside websites in pricing, services and the calculator', async ({ page }) => {
    await openRoute(page, '/razrabotka-saytov-pod-klyuch/');
    const dialog = page.getByRole('dialog');
    const total = dialog.getByLabel('Предварительная стоимость');

    await page.getByRole('button', { name: 'Рассчитать стоимость' }).click();
    await expect(dialog.getByRole('radio')).toHaveCount(4);
    await dialog.getByRole('radio', { name: /Telegram Mini App/ }).check();
    await expect(total).toHaveText('от 40 000 ₽');
    await page.keyboard.press('Escape');

    for (const name of [/^Мини-приложение в Telegram/, /^Рассчитать .*Мини-приложение в Telegram/]) {
        const button = page.getByRole('button', { name });

        await expect(button).toContainText('от 14 дней');
        await button.click();
        await expect(dialog.getByText('Шаг 2 из 3')).toBeVisible();
        await expect(total).toHaveText('от 40 000 ₽');
        await dialog.getByRole('button', { name: 'Назад' }).click();
        await expect(dialog.getByRole('radio', { name: /Telegram Mini App/ })).toBeChecked();
        await page.keyboard.press('Escape');
    }
});

test('shows rounded dollar prices in the English estimate and Telegram draft', async ({ page }) => {
    await openRoute(page, '/en/razrabotka-saytov-pod-klyuch/');
    await expect(page).toHaveTitle(/from \$730/);
    await expect(page.locator('body')).not.toContainText('₽');
    await page.getByRole('button', { name: 'Get an estimate' }).click();
    const dialog = page.getByRole('dialog');

    await dialog.getByRole('button', { name: 'Next' }).click();
    await expect(dialog.getByLabel('Estimated cost')).toHaveText('From $730');
    await dialog.getByRole('button', { name: 'Add a section' }).click();
    await expect(dialog.getByLabel('Estimated cost')).toHaveText('From $760');
    await dialog.getByRole('button', { name: 'Show estimate' }).click();
    const draft = new URL(await openTelegramDraft(page)).searchParams.get('text');

    expect(draft).toContain('Total — From $760');
    expect(draft).not.toContain('₽');
});

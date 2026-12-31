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
    const prices = page.getByRole('region', { name: 'Услуги и цены' });

    await expect(prices.getByRole('heading', { level: 2 })).toBeInViewport();
    await expect(prices.getByRole('listitem')).toHaveCount(5);
    await expect(prices.getByRole('button')).toHaveCount(1);
    await expect(prices.getByRole('link', { name: 'Лендинг' })).toHaveAttribute('href', '/landing-pod-klyuch/');
    await expect(prices.getByRole('link', { name: 'Корпоративный сайт' })).toHaveAttribute(
        'href',
        '/korporativnyy-sayt-pod-klyuch/',
    );
    await expect(prices.getByRole('listitem').filter({ hasText: 'Лендинг' })).toContainText('от 60 000 ₽');
    await expect(prices.getByRole('listitem').filter({ hasText: 'Корпоративный сайт' })).toContainText('от 120 000 ₽');
    await expect(prices.getByRole('listitem').filter({ hasText: 'Креативный сайт' })).toContainText('от 160 000 ₽');
    await expect(page.getByRole('heading', { name: 'Что я разрабатываю' })).toHaveCount(0);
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

    test('animates service prices, actions and project titles after they appear', async ({ page }) => {
        await openRoute(page, '/landing-pod-klyuch/');

        for (const [control, property] of [
            [page.getByRole('button', { name: /Лендинг для курса/ }), 'color'],
            [page.getByRole('button', { name: 'Рассчитать стоимость' }), 'background-color'],
            [page.getByRole('link', { name: /Сибфармконтракт/ }), 'color'],
        ] as const) {
            const transitions = await control.evaluateHandle((element, name) => {
                const completed: string[] = [];

                element.addEventListener('transitionend', (event) => {
                    if (event instanceof TransitionEvent && event.propertyName === name) completed.push(name);
                });

                return completed;
            }, property);

            await control.hover();
            await expect.poll(() => transitions.jsonValue()).toHaveLength(1);
            await page.mouse.move(0, 0);
            await expect.poll(() => transitions.jsonValue()).toHaveLength(2);
        }
    });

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
        const project = page.getByRole('link', { name: /Russian Energy Week/ });

        await expect(project).toHaveAttribute('href', '/en/cases/ren/');
        const coverRight = await project.locator('img').evaluate((image) => image.getBoundingClientRect().right);
        const titleLeft = await project.getByRole('heading').evaluate((title) => title.getBoundingClientRect().left);

        expect(coverRight).toBeLessThan(titleLeft);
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

    await page.getByText('Можно заказать вёрстку по макету из Figma?').press('Enter');
    await expect(page.getByText(/Да, пришлите ссылку на макет/)).toContainText('от 65 000 ₽');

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

    await page.getByRole('button', { name: 'Рассчитать стоимость' }).click();
    await dialog.getByRole('radio', { name: /Корпоративный сайт/ }).check();
    await dialog.getByRole('button', { name: 'Далее' }).click();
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

test('shows the same Telegram Mini App price and duration in the list and calculator', async ({ page }) => {
    await openRoute(page, '/razrabotka-saytov-pod-klyuch/');
    const prices = page.getByRole('region', { name: 'Услуги и цены' });
    const rate = prices.getByRole('listitem').filter({ hasText: 'Telegram Mini App' });
    const dialog = page.getByRole('dialog');

    await expect(rate).toContainText('от 40 000 ₽');
    await expect(rate).toContainText('от 14 дней');
    await prices.getByRole('button', { name: 'Рассчитать стоимость' }).click();
    await expect(dialog.getByRole('radio')).toHaveCount(5);
    await dialog.getByRole('radio', { name: /Telegram Mini App/ }).check();
    await dialog.getByRole('button', { name: 'Далее' }).click();
    await expect(dialog.getByText('Шаг 2 из 3')).toBeVisible();
    await expect(dialog.getByLabel('Предварительная стоимость')).toHaveText('от 40 000 ₽');
    await expect(dialog.getByText('от 14 дней')).toBeVisible();
    await dialog.getByRole('button', { name: 'Назад' }).click();
    await expect(dialog.getByRole('radio', { name: /Telegram Mini App/ })).toBeChecked();
    await page.keyboard.press('Escape');
});

test('quotes a Telegram Mini App from the service price list', async ({ page }) => {
    const errors = collectErrors(page);

    await openRoute(page, '/razrabotka-saytov-pod-klyuch/');
    await page.getByRole('link', { name: 'Telegram Mini App', exact: true }).click();
    await expect(page).toHaveURL('/telegram-mini-app-pod-klyuch/');
    await expect(page.getByRole('link', { name: /от 40 000 ₽/ })).toContainText('от 14 дней');
    const dialog = page.getByRole('dialog');
    const total = dialog.getByLabel('Предварительная стоимость');

    for (const [name, price] of [
        ['Личный дневник', 'от 40 000 ₽'],
        ['Каталог с корзиной', 'от 45 000 ₽'],
        ['Общий дневник', 'от 60 000 ₽'],
    ] as const) {
        await page.getByRole('button', { name }).click();
        await expect(dialog.getByRole('spinbutton', { name: 'Количество экранов' })).toHaveValue('2');
        await expect(total).toHaveText(price);
        await page.keyboard.press('Escape');
    }
    await page.getByRole('button', { name: 'Личный дневник' }).click();
    const add = dialog.getByRole('button', { name: 'Добавить экран' });

    await add.click();
    await add.click();
    await expect(total).toHaveText('от 50 000 ₽');
    await dialog.getByRole('button', { name: 'Показать расчёт' }).click();
    await expect(dialog.getByText(/Количество экранов — 4/)).toContainText('Telegram Mini App');
    await page.keyboard.press('Escape');
    await page.getByText('Сколько будет стоить приложение с четырьмя экранами?').click();
    await expect(page.getByText('Цена за четыре экрана', { exact: false })).toContainText('от 50 000 ₽');
    expect(errors).toEqual([]);
});

test('links both Telegram cases to the mini app estimate on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openRoute(page, '/kreativnyy-sayt-pod-klyuch/');
    await page.getByRole('link', { name: 'Telegram Mini App под ключ' }).click();
    const projects = page.getByRole('region', { name: 'Примеры мини-приложений в Telegram' });

    await expect(projects.getByRole('heading', { level: 3 })).toHaveText(['SOMA', 'Тренлог']);
    await expect(page.getByRole('heading', { name: 'Кто будет разрабатывать приложение' })).toBeVisible();

    for (const [name, slug] of [
        ['SOMA', 'soma'],
        ['Тренлог', 'trenlog'],
    ] as const) {
        await page.getByRole('link', { name: 'Посмотреть работы' }).click();
        await projects.getByRole('link', { name: new RegExp(name) }).click();
        await expect(page).toHaveURL(`/cases/${slug}/`);
        await expect(page.getByRole('link', { name: 'Открыть в Telegram' })).toHaveAttribute('href', /\?startapp$/);
        const pricing = page.getByRole('link', { name: 'Сколько стоит разработка Telegram Mini App' });

        await expect(pricing).toHaveAttribute('href', '/telegram-mini-app-pod-klyuch/#prices');
        await pricing.click();
        await expect(page).toHaveURL('/telegram-mini-app-pod-klyuch/');
        await expect(
            page.getByRole('heading', { name: 'Сколько стоит разработка Telegram Mini App?' }),
        ).toBeInViewport();
    }
    await page.getByRole('link', { name: 'Заказать Telegram Mini App' }).click();
    await expect(page.getByRole('heading', { name: 'Заказать Telegram Mini App' })).toBeInViewport();
});

test('shows rounded dollar prices in the English estimate and Telegram draft', async ({ page }) => {
    await openRoute(page, '/en/razrabotka-saytov-pod-klyuch/');
    await expect(page).toHaveTitle(/from \$730/);
    await expect(page.locator('body')).not.toContainText('₽');
    const prices = page.getByRole('region', { name: 'Services and pricing' });

    await expect(prices.getByRole('listitem')).toHaveCount(5);
    await expect(prices.getByRole('listitem').filter({ hasText: 'Business website' })).toContainText('From $1,460');
    await expect(prices.getByRole('listitem').filter({ hasText: 'Online store' })).toContainText('From $3,050');
    await expect(prices.getByRole('link', { name: 'Business website' })).toHaveAttribute(
        'href',
        '/en/korporativnyy-sayt-pod-klyuch/',
    );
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

test('keeps the English Mini App estimate and case links on the same service', async ({ page }) => {
    const route = '/en/telegram-mini-app-pod-klyuch/';

    await page.setViewportSize({ width: 375, height: 812 });
    await openRoute(page, '/en/razrabotka-saytov-pod-klyuch/');
    await page.getByRole('link', { name: 'Telegram Mini App', exact: true }).click();
    await expect(page).toHaveURL(route);
    await expect(page.locator('h1')).toHaveText('Telegram Mini App development');
    await page.getByRole('button', { name: /Catalogue with a cart/ }).click();
    const dialog = page.getByRole('dialog');

    await expect(dialog.getByLabel('Estimated cost')).toHaveText('From $550');
    await dialog.getByRole('button', { name: 'Add a screen' }).click();
    await expect(dialog.getByLabel('Estimated cost')).toHaveText('From $610');
    await page.keyboard.press('Escape');
    await page.getByRole('link', { name: /SOMA/ }).click();
    await expect(page).toHaveURL('/en/cases/soma/');
    await page.getByRole('link', { name: 'Telegram Mini App pricing' }).click();
    await expect(page.getByRole('heading', { name: 'How much does a Telegram Mini App cost?' })).toBeInViewport();
    await page.locator('a[hreflang="ru"]').click();
    await expect(page).toHaveURL('/telegram-mini-app-pod-klyuch/');
    await page.getByRole('button', { name: 'Рассчитать стоимость' }).click();
    await expect(dialog.getByRole('spinbutton', { name: 'Количество экранов' })).toHaveValue('3');
    await expect(dialog.getByLabel('Предварительная стоимость')).toHaveText('от 50 000 ₽');
});

for (const slug of ['vileda', 'composit']) {
    test(`classifies ${slug} as a B2B store`, async ({ page }) => {
        await openRoute(page, `/cases/${slug}/`);
        const article = page.getByRole('article');

        await expect(article.getByText('Интернет-магазин', { exact: true })).toBeVisible();
        await expect(article.getByText('B2B', { exact: true })).toBeVisible();
        await expect(article).not.toContainText(/лендинг|корпоративный сайт/i);
    });
}

test('opens the Sibpharmcontract landing page and finds the supported sites in the catalog', async ({ page }) => {
    await openRoute(page, '/landing-pod-klyuch/');
    const example = page.getByRole('region', { name: 'Пример лендинга', exact: true });
    const article = page.getByRole('article');

    await page.getByRole('link', { name: 'Посмотреть пример', exact: true }).click();
    await expect(example).toBeInViewport();
    await expect(example.getByRole('heading', { level: 3 })).toHaveCount(1);
    await expect(page.getByRole('heading', { name: /Примеры посадочных страниц/ })).toHaveCount(0);
    await example.getByRole('link', { name: /Сибфармконтракт/ }).click();
    await expect(page).toHaveURL('/cases/sibfarm/');

    await expect(article.getByText('Техническое сопровождение', { exact: true })).toBeVisible();
    await expect(article.getByText('Лендинг', { exact: true })).toBeVisible();
    await expect(article.getByRole('link', { name: 'Смотреть сайт' })).toHaveAttribute(
        'href',
        'https://sibphcontract.ru/',
    );
    await article.getByRole('button', { name: 'Форма «Задать вопрос»' }).click();
    await expect(article.getByRole('img', { name: 'Форма «Задать вопрос»' })).toBeVisible();
    await article.getByRole('link', { name: /Назад/ }).click();
    await expect(example).toBeInViewport();

    await openRoute(page, '/en/cases/');
    await page.getByText('Technical support', { exact: true }).first().click();
    await expect(page.getByRole('radio', { name: 'Technical support' })).toBeChecked();

    for (const slug of ['energoline', 'bkk']) {
        await expect(page.locator(`a[href="/en/cases/${slug}/"]`)).toBeVisible();
    }
    await page.getByRole('link', { name: /Sibpharmcontract/ }).click();
    await expect(page).toHaveURL('/en/cases/sibfarm/');
    await expect(article.getByText('Landing page', { exact: true })).toBeVisible();
});

test('only lists corporate cases on the corporate service page', async ({ page }) => {
    await openRoute(page, '/korporativnyy-sayt-pod-klyuch/');
    const examples = page.getByRole('region', { name: 'Примеры корпоративных сайтов' });
    const cards = examples.getByRole('link').filter({ has: page.getByRole('heading', { level: 3 }) });

    await expect(cards).toHaveCount(9);
    await expect(examples.getByRole('link', { name: /Vileda|Composit/i })).toHaveCount(0);
    await expect(examples.getByRole('link', { name: /Энерголайн/ })).toHaveAttribute('href', '/cases/energoline/');
    await expect(examples.getByRole('link', { name: /БКК/ })).toHaveAttribute('href', '/cases/bkk/');
    await expect(examples.getByRole('link', { name: /Chillbase/ })).toHaveAttribute('href', '/cases/chillbase/');
    await expect(examples.getByRole('link', { name: /Заграница/ })).toHaveAttribute('href', '/cases/zagranitsa/');
    await expect(examples.getByRole('link', { name: /Октябрь/ })).toHaveAttribute('href', '/cases/october/');

    for (const card of await cards.all()) {
        await card.click();
        await expect(page.getByRole('article').getByText('Корпоративный сайт', { exact: true })).toBeVisible();
        await page.goBack();
        await expect(examples).toBeVisible();
    }
});

test('opens store examples and estimates from the price list', async ({ page }) => {
    const errors = collectErrors(page);

    await openRoute(page, '/razrabotka-saytov-pod-klyuch/');
    const prices = page.getByRole('region', { name: 'Услуги и цены' });
    const rate = prices.getByRole('listitem').filter({ hasText: 'Интернет-магазин' });

    await expect(rate).toContainText('от 250 000 ₽');
    await expect(rate).toContainText('от 45 дней');
    await rate.getByRole('link', { name: 'Интернет-магазин' }).click();
    await expect(page).toHaveURL('/internet-magazin-pod-klyuch/');
    await expect(page.getByRole('link', { name: /от 250 000 ₽/ })).toContainText('от 45 дней');
    const projects = page.getByRole('region', { name: 'Примеры интернет-магазинов' });

    await expect(projects.getByRole('heading', { level: 3 })).toHaveText(['Vileda Professional', 'Composit']);
    await expect(projects.getByRole('link', { name: /Vileda/ })).toHaveAttribute('href', '/cases/vileda/');
    await expect(projects.getByRole('link', { name: /Composit/ })).toHaveAttribute('href', '/cases/composit/');
    const dialog = page.getByRole('dialog');
    const total = dialog.getByLabel('Предварительная стоимость');

    for (const [name, price] of [
        ['Магазин с корзиной', 'от 250 000 ₽'],
        ['Магазин с CRM', 'от 265 000 ₽'],
        ['Магазин с панелью управления', 'от 310 000 ₽'],
    ] as const) {
        await page.getByRole('button', { name }).click();
        await expect(total).toHaveText(price);
        await page.keyboard.press('Escape');
    }
    await page.getByRole('button', { name: 'Магазин с CRM' }).click();
    await dialog.getByRole('button', { name: 'Добавить шаблон' }).click();
    await expect(total).toHaveText('от 275 000 ₽');
    await dialog.getByRole('button', { name: 'Показать расчёт' }).click();
    await expect(dialog.getByText(/Шаблонов страниц — 6/)).toContainText('Передача заказов в CRM');
    await page.keyboard.press('Escape');
    await page.getByRole('link', { name: 'Заказать интернет-магазин' }).click();
    await expect(page.getByRole('heading', { name: 'Заказать интернет-магазин' })).toBeInViewport();
    expect(errors).toEqual([]);
});

test('opens the store from a related service on a narrow phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await openRoute(page, '/korporativnyy-sayt-pod-klyuch/');
    await page.getByRole('link', { name: 'Интернет-магазин под ключ' }).click();
    const heading = page.getByRole('heading', { level: 1 });

    await expect(heading).toHaveText('Интернет-магазин под ключ');
    await page.evaluate(() => document.fonts.ready);
    expect(await heading.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    await page.getByRole('button', { name: 'Рассчитать стоимость' }).click();
    const dialog = page.getByRole('dialog');

    await expect(dialog.getByRole('spinbutton', { name: 'Шаблонов страниц' })).toHaveValue('5');
    await expect(dialog.getByLabel('Предварительная стоимость')).toHaveText('от 250 000 ₽');
});

test('keeps the store heading within the page when the viewport narrows', async ({ page }) => {
    await page.setViewportSize({ width: 428, height: 700 });
    await openRoute(page, '/internet-magazin-pod-klyuch/');
    const heading = page.getByRole('heading', { level: 1 });

    await expect(heading).toHaveText('Интернет-магазин под ключ');
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await heading.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
});

test('prices animation, interactive 3D and editing on the creative service page', async ({ page }) => {
    const errors = collectErrors(page);

    await openRoute(page, '/razrabotka-saytov-pod-klyuch/');
    await page.getByRole('link', { name: 'Креативный сайт', exact: true }).click();
    await expect(page).toHaveURL('/kreativnyy-sayt-pod-klyuch/');
    await expect(page.getByRole('link', { name: /от 160 000 ₽/ })).toContainText('от 28 дней');
    await expect(page.getByText('Нажмите на кристалл', { exact: false })).toBeHidden();
    const dialog = page.getByRole('dialog');
    const total = dialog.getByLabel('Предварительная стоимость');

    for (const [name, price] of [
        ['Промосайт с анимацией', 'от 160 000 ₽'],
        ['Промосайт с 3D-сценой', 'от 210 000 ₽'],
        ['3D и панель управления', 'от 290 000 ₽'],
    ] as const) {
        await page.getByRole('button', { name }).click();
        await expect(total).toHaveText(price);
        await page.keyboard.press('Escape');
    }
    await page.getByRole('button', { name: 'Промосайт с 3D-сценой' }).click();
    await dialog.getByRole('checkbox', { name: /Интерактивная 3D-сцена/ }).uncheck();
    await expect(total).toHaveText('от 160 000 ₽');
    await dialog.getByRole('button', { name: 'Добавить страницу' }).click();
    await expect(total).toHaveText('от 170 000 ₽');
    expect(errors).toEqual([]);
});

test('shows the TNF Live gallery image and links to the forum case on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openRoute(page, '/internet-magazin-pod-klyuch/');
    await page.getByRole('link', { name: 'Креативный сайт под ключ' }).click();
    await page.getByRole('link', { name: 'Посмотреть пример', exact: true }).click();
    const example = page.getByRole('region', { name: 'Пример интерактивной страницы' });
    const card = example.getByRole('link', { name: /TNF Live/ });
    const preview = card.locator('img');

    await expect(example).toBeInViewport();
    await expect(preview).toHaveAttribute('src', /tnf-gallery-01-480\.webp$/);
    await expect(preview).toHaveJSProperty('naturalWidth', 480);
    await card.click();
    await expect(page).toHaveURL('/cases/tnf/');
    await expect(page.getByRole('article')).toContainText('Сайт мероприятия');
    await page.getByRole('link', { name: /Назад/ }).click();
    await expect(card).toBeInViewport();
    await page.getByRole('link', { name: 'Заказать креативный сайт' }).click();
    await expect(page.getByRole('heading', { name: 'Заказать креативный сайт' })).toBeInViewport();
});

test('keeps individual quotes while navigating between website services', async ({ page }) => {
    const errors = collectErrors(page);
    const main = page.getByRole('main');
    const dialog = page.getByRole('dialog');
    const total = dialog.getByLabel('Предварительная стоимость');
    const link = (name: string) => main.getByRole('link', { name, exact: true });
    const estimate = page.getByRole('button', { name: 'Рассчитать стоимость', exact: true });

    await openRoute(page, '/razrabotka-saytov-pod-klyuch/');
    await link('Лендинг').click();
    await expect(page).toHaveURL('/landing-pod-klyuch/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Лендинг под ключ');
    await page.getByRole('link', { name: 'Цены', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Сколько стоит лендинг под ключ?' })).toBeInViewport();
    await estimate.click();
    await expect(total).toHaveText('от 60 000 ₽');
    await expect(dialog.getByText('Шаг 1 из 2')).toBeVisible();
    await page.keyboard.press('Escape');

    for (const [name, price] of [
        ['Лендинг с дизайном', 'от 65 000 ₽'],
        ['Лендинг для курса', 'от 60 000 ₽'],
        ['Лендинг с подготовкой материалов', 'от 70 000 ₽'],
    ] as const) {
        await page.getByRole('button', { name }).click();
        await expect(total).toHaveText(price);
        await page.keyboard.press('Escape');
    }

    await expect(main.getByRole('heading', { name: 'Как устроен лендинг курса' })).toBeVisible();
    await link('Корпоративный сайт под ключ').click();
    await expect(page).toHaveURL('/korporativnyy-sayt-pod-klyuch/');
    await expect(main.getByRole('heading', { name: 'Сайт компании из пяти страниц' })).toBeVisible();
    await expect(main.getByText(/Каждая следующая страница/)).toContainText('от 10 000 ₽');
    await estimate.click();
    await expect(total).toHaveText('от 120 000 ₽');
    await dialog.getByRole('button', { name: 'Добавить страницу' }).click();
    await expect(total).toHaveText('от 130 000 ₽');
    await dialog.getByRole('button', { name: 'Показать расчёт' }).click();
    await expect(dialog.getByText('Шаг 2 из 2')).toBeVisible();
    await page.keyboard.press('Escape');
    await link('Заказать корпоративный сайт').click();
    await expect(main.getByRole('link', { name: 'Telegram', exact: true })).toBeInViewport();
    await expect(main.getByRole('link', { name: 'andrew.melnich@yandex.ru' })).toBeInViewport();
    await link('Разработка сайтов под ключ').click();
    await link('Корпоративный сайт').click();
    await estimate.click();
    await expect(total).toHaveText('от 130 000 ₽');
    expect(errors).toEqual([]);
});

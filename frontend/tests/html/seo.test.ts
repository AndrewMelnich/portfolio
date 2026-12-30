import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import { getHtmlDir, getHtmlFiles } from './utils';

const root = getHtmlDir();
const pages = getHtmlFiles(root).filter(({ relativePath }) => relativePath.endsWith('/'));

const servicePath = '/razrabotka-saytov-pod-klyuch/';

function structuredData(document: Document) {
    return Array.from(document.querySelectorAll('script[type="application/ld+json"]'), (script) =>
        JSON.parse(script.textContent ?? ''),
    );
}

function textOf(element: Element | null) {
    return element?.textContent?.trim().replace(/\s+/g, ' ') ?? '';
}

const services = [
    {
        path: servicePath,
        ru: 'Разработка сайтов под ключ',
        en: 'Website design and development',
        title: 'Заказать сайт под ключ',
    },
    {
        path: '/landing-pod-klyuch/',
        ru: 'Лендинг под ключ',
        en: 'Landing page development',
        title: 'Заказать лендинг под ключ',
    },
    {
        path: '/korporativnyy-sayt-pod-klyuch/',
        ru: 'Корпоративный сайт под ключ',
        en: 'Business website development',
        title: 'Разработка корпоративного сайта под ключ',
    },
    {
        path: '/internet-magazin-pod-klyuch/',
        ru: 'Интернет-магазин под ключ',
        en: 'Online store development',
        title: 'Заказать интернет-магазин под ключ',
    },
    {
        path: '/kreativnyy-sayt-pod-klyuch/',
        ru: 'Креативный сайт под ключ',
        en: 'Interactive website design',
        title: 'Креативный сайт с анимацией',
    },
    {
        path: '/telegram-mini-app-pod-klyuch/',
        ru: 'Telegram Mini App под ключ',
        en: 'Telegram Mini App development',
        title: 'Разработка Telegram Mini App под ключ',
    },
];

function expectServiceLinks(document: Document, path: string, english: boolean) {
    const prefix = english ? '/en' : '';
    const isDetail = path !== servicePath;

    for (const lang of ['ru', 'en', 'x-default']) {
        const alternate = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${lang}"]`);

        expect(new URL(alternate!.href).pathname).toBe(lang === 'en' ? `/en${path}` : path);
    }
    const languageSwitch = document.querySelector<HTMLAnchorElement>(`a[hreflang="${english ? 'ru' : 'en'}"]`);

    expect(languageSwitch?.getAttribute('href')).toBe(english ? path : `/en${path}`);

    if (isDetail) {
        expect(document.querySelectorAll('#prices [data-example]')).toHaveLength(3);
        expect(document.querySelector(`#projects a[href^="${prefix}/cases/"]`)).not.toBeNull();
    }

    for (const other of services.filter((service) => service.path !== path)) {
        expect(
            document.querySelector(`${isDetail ? '#formats' : '#prices'} a[href="${prefix}${other.path}"]`),
        ).not.toBeNull();
    }
}

const localizedServices = services.flatMap(({ path, ru, en, title }) => [
    { route: path, path, name: ru, title, english: false },
    { route: `/en${path}`, path, name: en, title: en, english: true },
]);

function readServicePage(route: string) {
    const { document } = new JSDOM(readFileSync(join(root, route, 'index.html'), 'utf8')).window;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
    const data = structuredData(document);
    const service = data.find((item) => item['@type'] === 'Service');

    return { document, canonical, data, service };
}

test.each(localizedServices)('localized service and breadcrumb on $route', ({ route, path, name, title, english }) => {
    const prefix = english ? '/en' : '';
    const parent = path === servicePath ? null : prefix + servicePath;
    const home = english ? 'Home' : 'Главная';
    const parentName = english ? 'Website design and development' : 'Разработка сайтов под ключ';
    const { document, canonical, data, service } = readServicePage(route);

    expect(document.title).toContain(title);
    expect(document.querySelectorAll('h1')).toHaveLength(1);
    expect(textOf(document.querySelector('h1'))).toBe(name);

    expectServiceLinks(document, path, english);
    expect(readFileSync(join(root, 'sitemap-0.xml'), 'utf8')).toContain(`<loc>${canonical}</loc>`);

    if (english) expect(document.querySelector('main')?.textContent).not.toMatch(/[а-яё₽]/i);

    expect(service).toMatchObject({
        name,
        url: canonical,
        provider: { '@id': data.find((item) => item['@type'] === 'Person')['@id'] },
    });
    const questions = document.querySelectorAll('#faq details');

    expect(questions.length).toBeGreaterThan(0);
    for (const question of questions) {
        expect(question.getAttribute('itemtype')).toBe('https://schema.org/Question');
        expect(textOf(question.querySelector('summary[itemprop="name"]'))).toMatch(/\?$/);
        expect(textOf(question.querySelector('[itemprop="acceptedAnswer"] [itemprop="text"]'))).not.toBe('');
    }
    expect(data.find((item) => item['@type'] === 'BreadcrumbList').itemListElement).toMatchObject([
        { name: home },
        ...(parent ? [{ name: parentName, item: new URL(parent, canonical).href }] : []),
        { name, item: canonical },
    ]);
});

test.each(localizedServices)('structured offers match visible prices on $route', ({ route, path, english }) => {
    const { document, canonical, service } = readServicePage(route);
    const prefix = english ? '/en' : '';
    const isDetail = path !== servicePath;
    const offered = isDetail ? services.filter((item) => item.path === path) : services.slice(1);

    expect(service.offers).toHaveLength(offered.length);
    for (const item of offered) {
        const href = prefix + item.path;
        const url = new URL(href + '#prices', canonical).href;
        const offer = service.offers.find((entry: { url: string }) => entry.url === url);
        const visibleRate = isDetail
            ? document.querySelector('main a[href="#prices"]')
            : document.querySelector(`#prices a[href="${href}"]`)?.closest('li');

        expect(offer.name).toBe(english ? item.en : item.ru);
        expect(offer.itemOffered['@id']).toBe(new URL(href + '#service', canonical).href);
        expect(offer.priceSpecification.priceCurrency).toBe(english ? 'USD' : 'RUB');
        const amount = offer.priceSpecification.minPrice;
        const price = english ? '$' + amount.toLocaleString('en-US') : amount.toLocaleString('ru-RU') + ' ₽';

        expect(textOf(visibleRate ?? null)).toContain(price.replace(/\s/g, ' '));
    }
});

test.each(['/', '/en/'])('the profile and project list match the visible portfolio on %s', (home) => {
    const { document } = new JSDOM(readFileSync(join(root, home, 'index.html'), 'utf8')).window;
    const data = structuredData(document);
    const person = data.find((item) => item['@type'] === 'Person');
    const page = data.find((item) => item['@type'] === 'ProfilePage');
    const about = textOf(document.querySelector('#about'));

    expect(page.mainEntity['@id']).toBe(person['@id']);
    expect(page.inLanguage).toBe(document.documentElement.lang);
    const role = person.jobTitle.toLowerCase();

    expect(role).toMatch(/full-?stack/);
    expect(document.title.toLowerCase()).toContain(role);
    expect(page.description.toLowerCase()).toContain(role);
    expect(textOf(document.querySelector('h1 + p'))).toBe(person.jobTitle);
    expect(about).toContain(person.description);
    expect(about).toContain(person.worksFor.name);
    for (const skill of person.knowsAbout) expect(about).toContain(skill);
    for (const link of person.sameAs) expect(document.querySelector(`a[href="${link}"]`)).not.toBeNull();
    expect(document.querySelector(`a[href="mailto:${person.email}"]`)).not.toBeNull();

    const catalog = new JSDOM(readFileSync(join(root, home, 'cases/index.html'), 'utf8')).window.document;
    const collection = structuredData(catalog).find((item) => item['@type'] === 'CollectionPage');
    const cards = Array.from(catalog.querySelectorAll('a[data-case-slug]'));

    expect(collection.author['@id']).toBe(person['@id']);
    expect(collection.mainEntity.itemListElement).toMatchObject(
        cards.map((card, index) => ({
            position: index + 1,
            item: { '@id': new URL(card.getAttribute('href')!, page.url).href },
        })),
    );
});

function expectPageSchema(document: Document, canonical: URL) {
    const data = structuredData(document);
    const types = data.map((item) => item['@type']);
    const route = canonical.pathname.replace(/^\/en\//, '/');

    expect(types).toContain('Person');
    expect(types).toContain(route === '/' ? 'WebSite' : 'BreadcrumbList');

    if (route.startsWith('/cases/') && route !== '/cases/') {
        const work = data.find((item) => item['@type'] === 'CreativeWork');

        expect(work['@id']).toBe(canonical.href);
        expect(work.author['@id']).toBe(new URL('/#person', canonical).href);
        expect(work.isPartOf['@id']).toBe(new URL('../', canonical).href);
        expect(work.inLanguage).toBe(document.documentElement.lang);
        if (work.about.url) expect(document.querySelector(`article a[href="${work.about.url}"]`)).not.toBeNull();
        const tags = Array.from(document.querySelectorAll('article li'), textOf);

        expect(tags).toEqual(expect.arrayContaining(work.keywords));
        if (route === '/cases/soma/' || route === '/cases/trenlog/') {
            expect(work.keywords).toContain('Fullstack');
            expect(work.description).toMatch(/full-?stack/i);
            expect(data.find((item) => item['@type'] === 'Person').jobTitle).toMatch(/full-?stack/i);
        }
    }
}

test('indexable pages have unique descriptions, social previews and localized structured data', async () => {
    const descriptions = new Set<string>();
    const robots = readFileSync(join(root, 'robots.txt'), 'utf8');

    expect(pages.length).toBeGreaterThan(0);

    for (const { path, relativePath } of pages) {
        const { document } = new JSDOM(readFileSync(path, 'utf8')).window;
        const meta = (key: string) => document.querySelector<HTMLMetaElement>(`meta[${key}]`)?.content;
        const description = meta('name="description"') ?? '';
        const canonical = new URL(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href);
        const image = new URL(meta('property="og:image"') ?? '');

        expect(canonical.pathname).toBe(relativePath);
        expect(robots).toContain(`Sitemap: ${canonical.origin}/sitemap.xml`);
        expect(description.trim()).not.toBe('');
        expect(description).not.toContain('[APP_DESCRIPTION]');
        expect(descriptions.has(description), relativePath).toBe(false);
        descriptions.add(description);
        expect(meta('property="og:description"')).toBe(description);
        expect(meta('name="twitter:image"')).toBe(image.href);
        expect(image.origin).toBe(canonical.origin);
        expect(await sharp(join(root, image.pathname)).metadata()).toMatchObject({ width: 1200, height: 630 });

        expectPageSchema(document, canonical);

        for (const img of document.querySelectorAll('article img:not(button img)')) {
            expect(img.getAttribute('alt')?.trim()).toBeTruthy();

            if (document.documentElement.lang === 'en') expect(img.getAttribute('alt')).not.toMatch(/[а-яё]/i);
        }
    }
});

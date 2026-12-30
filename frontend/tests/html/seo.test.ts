import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import { getHtmlDir, getHtmlFiles } from './utils';

const root = getHtmlDir();
const pages = getHtmlFiles(root).filter(({ relativePath }) => relativePath.endsWith('/'));

const servicePath = '/razrabotka-saytov-pod-klyuch/';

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

test.each(
    services.flatMap(({ path, ru, en, title }) => [
        { route: path, path, name: ru, title, english: false },
        { route: `/en${path}`, path, name: en, title: en, english: true },
    ]),
)('localized service and breadcrumb on $route', ({ route, path, name, title, english }) => {
    const prefix = english ? '/en' : '';
    const parent = path === servicePath ? null : prefix + servicePath;
    const home = english ? 'Home' : 'Главная';
    const parentName = english ? 'Website design and development' : 'Разработка сайтов под ключ';
    const { document } = new JSDOM(readFileSync(join(root, route, 'index.html'), 'utf8')).window;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
    const data = Array.from(document.querySelectorAll('script[type="application/ld+json"]'), (script) =>
        JSON.parse(script.textContent ?? ''),
    );

    expect(document.title).toContain(title);
    expect(document.querySelectorAll('h1')).toHaveLength(1);
    expect(document.querySelector('h1')?.textContent?.trim().replace(/\s+/g, ' ')).toBe(name);

    expectServiceLinks(document, path, english);
    expect(readFileSync(join(root, 'sitemap-0.xml'), 'utf8')).toContain(`<loc>${canonical}</loc>`);

    if (english) expect(document.querySelector('main')?.textContent).not.toMatch(/[а-яё₽]/i);

    expect(data.find((item) => item['@type'] === 'Service')).toMatchObject({
        name,
        url: canonical,
        provider: { '@id': data.find((item) => item['@type'] === 'Person')['@id'] },
    });
    expect(data.find((item) => item['@type'] === 'BreadcrumbList').itemListElement).toMatchObject([
        { name: home },
        ...(parent ? [{ name: parentName, item: new URL(parent, canonical).href }] : []),
        { name, item: canonical },
    ]);
});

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

        const types = Array.from(
            document.querySelectorAll('script[type="application/ld+json"]'),
            (script) => JSON.parse(script.textContent ?? '')['@type'],
        );
        const route = relativePath.replace(/^\/en\//, '/');

        expect(types).toContain('Person');
        expect(types).toContain(route === '/' ? 'WebSite' : 'BreadcrumbList');

        if (route.startsWith('/cases/') && route !== '/cases/') expect(types).toContain('CreativeWork');

        for (const img of document.querySelectorAll('article img:not(button img)')) {
            expect(img.getAttribute('alt')?.trim()).toBeTruthy();

            if (document.documentElement.lang === 'en') expect(img.getAttribute('alt')).not.toMatch(/[а-яё]/i);
        }
    }
});

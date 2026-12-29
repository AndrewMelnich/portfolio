import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import { getHtmlDir, getHtmlFiles } from './utils';

const root = getHtmlDir();
const pages = getHtmlFiles(root).filter(({ relativePath }) => relativePath.endsWith('/'));

const servicePath = '/razrabotka-saytov-pod-klyuch/';

test.each([
    { route: servicePath, name: 'Разработка сайтов под ключ', home: 'Главная', title: 'Заказать сайт под ключ' },
    {
        route: `/en${servicePath}`,
        name: 'Website design and development',
        home: 'Home',
        title: 'Website design and development',
    },
])('localized service and breadcrumb on $route', ({ route, name, home, title }) => {
    const { document } = new JSDOM(readFileSync(join(root, route, 'index.html'), 'utf8')).window;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
    const data = Array.from(document.querySelectorAll('script[type="application/ld+json"]'), (script) =>
        JSON.parse(script.textContent ?? ''),
    );

    expect(document.title).toContain(title);
    expect(document.querySelectorAll('h1')).toHaveLength(1);
    expect(document.querySelector('h1')?.textContent?.trim().replace(/\s+/g, ' ')).toBe(name);

    for (const lang of ['ru', 'en']) {
        const alternate = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${lang}"]`);

        expect(new URL(alternate!.href).pathname).toBe(lang === 'en' ? `/en${servicePath}` : servicePath);
    }
    expect(data.find((item) => item['@type'] === 'Service')).toMatchObject({
        name,
        url: canonical,
        provider: { '@id': data.find((item) => item['@type'] === 'Person')['@id'] },
    });
    expect(data.find((item) => item['@type'] === 'BreadcrumbList').itemListElement).toMatchObject([
        { name: home },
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

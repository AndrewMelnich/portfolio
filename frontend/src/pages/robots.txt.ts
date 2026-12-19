import type { APIRoute } from 'astro';
import { PUBLIC_HOST } from 'astro:env/client';

export const prerender = true;

export const GET: APIRoute = () => {
    const sitemap = new URL('/sitemap.xml', PUBLIC_HOST);

    return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
};

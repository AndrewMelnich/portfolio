import { resolve } from 'node:path';
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { servicePages } from '@/_pages/Website';
import { CASES } from '@/entities/case';

export const prerender = true;

export function getStaticPaths() {
    const covers = CASES.flatMap(({ image }) => (image ? [image.src] : [])).slice(0, 4);

    return [
        { params: { name: 'home' }, props: { sources: ['/static/img/key-visual-hero.jpg'] } },
        { params: { name: 'cases' }, props: { sources: covers } },
        {
            params: { name: 'website' },
            props: {
                sources: ['composit', 'artlife', 'ren', 'dvizh'].map(
                    (slug) => CASES.find((item) => item.slug === slug)!.image!.src,
                ),
            },
        },
        ...servicePages.map(({ slug, projects }) => ({
            params: { name: slug },
            props: {
                sources: projects.slice(0, projects.length >= 4 ? 4 : 1).map(({ image }) => image.src),
            },
        })),
        ...CASES.flatMap(({ slug, image }) =>
            image ? [{ params: { name: slug }, props: { sources: [image.src] } }] : [],
        ),
    ];
}

export const GET: APIRoute = async ({ props }) => {
    const sources: string[] = props.sources;
    const width = 1200;
    const height = 630;
    const columns = sources.length > 1 ? 2 : 1;
    const tileWidth = width / columns;
    const tileHeight = height / columns;
    const tiles = await Promise.all(
        sources.map(async (src, index) => ({
            input: await sharp(resolve('public', src.slice(1)))
                .resize(tileWidth, tileHeight, { fit: 'contain', background: '#050505' })
                .png()
                .toBuffer(),
            left: (index % columns) * tileWidth,
            top: Math.floor(index / columns) * tileHeight,
        })),
    );
    const data = await sharp({ create: { width, height, channels: 3, background: '#000' } })
        .composite(tiles)
        .jpeg({ quality: 88 })
        .toBuffer();

    return new Response(new Uint8Array(data), { headers: { 'Content-Type': 'image/jpeg' } });
};

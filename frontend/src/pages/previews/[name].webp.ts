import { resolve } from 'node:path';
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { servicePages } from '@/_pages/Website';
import { CASES, previewName } from '@/entities/case';

export const prerender = true;
function previewPath(src: string, width: Parameters<typeof previewName>[1]) {
    const name = previewName(src, width);

    return name ? [{ params: { name }, props: { src, width } }] : [];
}

export function getStaticPaths() {
    const serviceImages = new Set(servicePages.flatMap(({ projects }) => projects.map(({ image }) => image.src)));

    return CASES.flatMap(({ gallery = [], image }) => {
        const slides = gallery.flatMap(({ src }) => {
            const paths = previewPath(src, 128);

            if (src !== image?.src && serviceImages.has(src)) paths.push(...previewPath(src, 480));

            return paths;
        });

        if (!image) return slides;
        const covers = ([480, 800, 1024] as const).flatMap((width) => previewPath(image.src, width));

        return slides.concat(covers);
    });
}

export const GET: APIRoute = async ({ props }) => {
    const data = await sharp(resolve('public', props.src.slice(1)))
        .resize({ width: props.width, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();

    return new Response(new Uint8Array(data), { headers: { 'Content-Type': 'image/webp' } });
};

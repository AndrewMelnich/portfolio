import { defineMiddleware } from 'astro:middleware';

function isFilePath(pathname: string) {
    const last = pathname.split('/').pop() ?? '';

    return last.includes('.');
}

export const trailingSlashMiddleware = defineMiddleware((context, next) => {
    const { pathname, search } = context.url;

    if (pathname.endsWith('/') || isFilePath(pathname)) {
        return next();
    }

    return context.redirect(`${encodeURI(pathname)}/${search}`, 301);
});

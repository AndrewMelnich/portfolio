import type { Connect, Plugin } from 'vite';

function isFilePath(pathname: string) {
    const last = pathname.split('/').pop() ?? '';

    return last.includes('.');
}

function isViteInternal(raw: string) {
    return raw.startsWith('/@') || raw.startsWith('/__') || raw.includes('/node_modules/');
}

function splitPathSearch(raw: string) {
    const q = raw.indexOf('?');

    if (q === -1) {
        return { pathname: raw, search: '' };
    }

    return { pathname: raw.slice(0, q), search: raw.slice(q) };
}

function needsTrailingSlash(pathname: string) {
    return Boolean(pathname) && !pathname.endsWith('/') && !isFilePath(pathname);
}

function trailingSlashRedirectMiddleware(): Connect.NextHandleFunction {
    return (req, res, next) => {
        const raw = req.url ?? '';

        if (isViteInternal(raw)) {
            next();

            return;
        }

        const { pathname, search } = splitPathSearch(raw);

        if (!needsTrailingSlash(pathname)) {
            next();

            return;
        }

        res.statusCode = 301;
        res.setHeader('Location', `${pathname}/${search}`);
        res.end();
    };
}

/**
 * Astro dev (`trailingSlash: 'always'`) rejects paths without `/` as 404.
 * Push a 301 redirect in front of that middleware so unknown URLs normalize.
 */
export function trailingSlashRedirectPlugin(): Plugin {
    return {
        name: 'trailing-slash-redirect',
        configureServer(server) {
            return () => {
                server.middlewares.stack.unshift({
                    route: '',
                    handle: trailingSlashRedirectMiddleware(),
                });
            };
        },
    };
}

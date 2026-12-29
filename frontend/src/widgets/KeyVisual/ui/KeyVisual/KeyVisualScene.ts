import type { Channel, FitTokens, Rgb, Source, View } from '../../lib/protocol';
import { connect } from '../../lib/workerClient';
import { bindInput } from './input';

const RESIZE_DEBOUNCE_MS = 100;
const DEFAULT_LINK_NEON = { r: 168, g: 96, b: 214 };
const MOBILE_QUERY = '(max-width: 1024px)';
const ANCHOR_SELECTOR = '.js-key-visual-anchor';
const SHAPE_MARKER = '[data-key-visual-shape]';
const SECTION_SHAPE_ROOT_MARGIN = '-42% 0px -42% 0px';
const DEFAULT_FIT_TOKENS: FitTokens = {
    bleed: 1.08,
    frameInline: 0.5,
    frameAspect: 16 / 9,
    frameBlock: 0,
    contentGap: 0,
    morphMs: 900,
};

function readDpr(isMobile: boolean) {
    return Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5);
}

function readCssNumber(styles: CSSStyleDeclaration, name: string, fallback: number) {
    const value = Number.parseFloat(styles.getPropertyValue(name).trim());

    return Number.isFinite(value) ? value : fallback;
}

function readLinkNeon(element: Element): Rgb {
    const raw = getComputedStyle(element).getPropertyValue('--neon').trim();
    const ctx = document.createElement('canvas').getContext('2d');

    if (!ctx || !raw) {
        return { ...DEFAULT_LINK_NEON };
    }

    ctx.fillStyle = '#000000';
    ctx.fillStyle = raw;
    const match = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/i.exec(ctx.fillStyle);

    if (!match) {
        return { ...DEFAULT_LINK_NEON };
    }

    return {
        r: Number(match[1]),
        g: Number(match[2]),
        b: Number(match[3]),
    };
}

function readFitTokens(element: Element): FitTokens {
    const styles = getComputedStyle(element);
    const frameInline = readCssNumber(styles, '--kv-fit-frame-inline', DEFAULT_FIT_TOKENS.frameInline);
    const frameAspect = readCssNumber(styles, '--kv-fit-frame-aspect', DEFAULT_FIT_TOKENS.frameAspect);
    const frameBlock = readCssNumber(styles, '--kv-fit-frame-block', DEFAULT_FIT_TOKENS.frameBlock);
    const contentGap = readCssNumber(styles, '--kv-fit-content-gap', DEFAULT_FIT_TOKENS.contentGap);

    return {
        bleed: readCssNumber(styles, '--kv-fit-bleed', DEFAULT_FIT_TOKENS.bleed),
        frameInline: Math.min(1, Math.max(0.15, frameInline)),
        frameAspect: Math.max(frameAspect, 0.25),
        frameBlock: Math.min(1, Math.max(0, frameBlock)),
        contentGap: Math.max(0, contentGap),
        morphMs: readCssNumber(styles, '--kv-morph-ms', DEFAULT_FIT_TOKENS.morphMs),
    };
}

export function resolvePageShapeSource(container: ParentNode = document): string | null {
    const marker = container.querySelector<HTMLElement>(SHAPE_MARKER);

    if (!marker) {
        return null;
    }

    return marker.getAttribute('data-key-visual-shape') ?? '';
}

function resolveShapeFallback(marker: HTMLElement | null | undefined) {
    return marker?.getAttribute('data-key-visual-shape-fallback') ?? '';
}

function listShapeMarkers(container: ParentNode = document) {
    return [...container.querySelectorAll<HTMLElement>(SHAPE_MARKER)];
}

// fallow-ignore-next-line complexity
function resolveFrameBox(viewportW: number, viewportH: number, anchor: DOMRect, tokens: FitTokens, isMobile: boolean) {
    const frameHeight =
        tokens.frameBlock > 0 ? viewportH * tokens.frameBlock : (viewportW * tokens.frameInline) / tokens.frameAspect;
    const frameWidth = tokens.frameBlock > 0 ? frameHeight * tokens.frameAspect : viewportW * tokens.frameInline;
    const anchorTop = anchor.top + window.scrollY;
    const isCaseMobile = isMobile && document.documentElement.classList.contains('case-page');
    const top = isCaseMobile
        ? anchorTop - frameHeight - tokens.contentGap
        : anchorTop + anchor.height * 0.5 - frameHeight * 0.5;

    if (isMobile) {
        return {
            left: (viewportW - frameWidth) * 0.5,
            top,
            width: frameWidth,
            height: frameHeight,
        };
    }

    return {
        left: viewportW - frameWidth,
        top,
        width: frameWidth,
        height: frameHeight,
    };
}

function measure(root: HTMLElement): View {
    const width = Math.max(root.clientWidth, 1),
        height = Math.max(root.clientHeight, 1);
    const mobile = matchMedia(MOBILE_QUERY).matches;
    const tokens = readFitTokens(root);
    const anchor = document.querySelector<HTMLElement>(ANCHOR_SELECTOR);

    return {
        width,
        height,
        mobile,
        dpr: readDpr(mobile),
        tokens,
        neon: readLinkNeon(root),
        frame: anchor ? resolveFrameBox(width, height, anchor.getBoundingClientRect(), tokens, mobile) : null,
    };
}
class KeyVisualScene {
    private channel: Channel;
    private events = new AbortController();
    private revision = 0;
    private modelSection: HTMLElement | null = null;
    private trackSection?: ReturnType<typeof bindInput>;
    constructor(
        private root: HTMLElement,
        canvas: HTMLCanvasElement,
        animate: boolean,
    ) {
        const { signal } = this.events;

        this.channel = connect(root, canvas, { view: measure(root), animate, hidden: document.hidden });

        if (animate) this.trackSection = bindInput(signal, this.channel.send);
        const visibility = () => this.channel.send({ type: 'visibility', hidden: document.hidden });

        document.addEventListener('visibilitychange', visibility, { signal });
        window.addEventListener(
            'pageshow',
            () => {
                this.refreshFitFromAnchor();
                visibility();
            },
            { signal },
        );
        let timer = 0;

        window.addEventListener(
            'resize',
            () => {
                clearTimeout(timer);
                timer = window.setTimeout(() => this.refreshFitFromAnchor(), RESIZE_DEBOUNCE_MS);
            },
            { signal },
        );
        signal.addEventListener('abort', () => clearTimeout(timer));
        document.addEventListener(
            'astro:after-swap',
            () => {
                if (!root.isConnected) root.dispatchEvent(new Event('key-visual:destroy'));
            },
            { signal },
        );
    }
    refreshFitFromAnchor() {
        this.channel.send({ type: 'resize', view: measure(this.root) });
        this.trackSection?.(this.modelSection ? this.modelSection.getBoundingClientRect().top + window.scrollY : null);
    }
    setShapeSource(url: string | null, fallback: string) {
        this.modelSection = url?.startsWith('model:')
            ? document.querySelector<HTMLElement>(`[data-key-visual-shape="${CSS.escape(url)}"]`)
            : null;
        this.refreshFitFromAnchor();
        const source: Source = { url, fallback, revision: ++this.revision };

        this.channel.send({ type: 'shape', source });
    }
    destroy() {
        this.events.abort();
        this.channel.destroy();
    }
}
const scenes = new WeakMap<HTMLElement, KeyVisualScene>();

let sectionShapeObserver: IntersectionObserver | null = null;

function stopSectionShapeSync() {
    sectionShapeObserver?.disconnect();
    sectionShapeObserver = null;
}

function applyShapeToScenes(source: string | null, container: ParentNode, fallback = '') {
    for (const root of container.querySelectorAll<HTMLElement>('.js-key-visual')) {
        scenes.get(root)?.setShapeSource(source, fallback);
    }
}

function startSectionShapeSync(markers: HTMLElement[], container: ParentNode = document) {
    stopSectionShapeSync();

    let activeSource = markers[0]?.getAttribute('data-key-visual-shape') ?? '';
    const ratios = new Map<Element, number>();

    // fallow-ignore-next-line complexity
    const onSectionShapeIntersect = (entries: IntersectionObserverEntry[]) => {
        for (const entry of entries) {
            ratios.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0);
        }

        let best: HTMLElement | null = null;
        let bestRatio = 0;

        for (const marker of markers) {
            const ratio = ratios.get(marker) ?? 0;

            if (ratio > bestRatio) {
                bestRatio = ratio;
                best = marker;
            }
        }

        if (!best || bestRatio <= 0) {
            return;
        }

        const nextSource = best.getAttribute('data-key-visual-shape') ?? '';

        if (nextSource === activeSource) {
            return;
        }

        activeSource = nextSource;
        applyShapeToScenes(nextSource, container, resolveShapeFallback(best));
    };

    sectionShapeObserver = new IntersectionObserver(onSectionShapeIntersect, {
        rootMargin: SECTION_SHAPE_ROOT_MARGIN,
        threshold: [0, 0.001, 0.15, 0.35, 0.55, 0.75, 1],
    });

    for (const marker of markers) {
        ratios.set(marker, 0);
        sectionShapeObserver.observe(marker);
    }
}

export function init(container: Element | Document = document) {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const reducedMotion = preference.matches;
    const roots = container.querySelectorAll<HTMLElement>('.js-key-visual');

    roots.forEach((root) => {
        if (root.dataset.keyVisualReady === 'true') {
            return;
        }

        const canvas = root.querySelector('canvas');

        if (!canvas) {
            return;
        }

        const scene = new KeyVisualScene(root, canvas, !reducedMotion);

        const updateMotion = () => {
            root.dispatchEvent(new Event('key-visual:destroy'));
            const next = document.createElement('canvas');

            next.className = canvas.className;
            root.querySelector('canvas')?.replaceWith(next);
            init();
            void syncFromPage();
        };

        preference.addEventListener('change', updateMotion);
        scenes.set(root, scene);
        root.dataset.keyVisualReady = 'true';
        root.addEventListener(
            'key-visual:destroy',
            () => {
                preference.removeEventListener('change', updateMotion);
                scene.destroy();
                scenes.delete(root);
                delete root.dataset.keyVisualReady;
            },
            { once: true },
        );
    });
}

function syncCaseFitClass(container: ParentNode = document) {
    const isCasePage = document.documentElement.classList.contains('case-page');

    for (const root of container.querySelectorAll<HTMLElement>('.js-key-visual')) {
        root.classList.toggle('key-visual--case', isCasePage);
    }
}

export function refreshFitsFromPage(container: ParentNode = document) {
    for (const root of container.querySelectorAll<HTMLElement>('.js-key-visual')) {
        scenes.get(root)?.refreshFitFromAnchor();
    }
}

function scheduleFitRefresh(container: ParentNode = document) {
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            refreshFitsFromPage(container);
        });
    });
}

export function syncFromPage(container: ParentNode = document) {
    stopSectionShapeSync();
    syncCaseFitClass(container);

    const markers = listShapeMarkers(container);
    const primary = markers[0];

    if (markers.length > 1) {
        startSectionShapeSync(markers, container);
        applyShapeToScenes(
            primary?.getAttribute('data-key-visual-shape') ?? '',
            container,
            resolveShapeFallback(primary),
        );
        scheduleFitRefresh(container);

        return;
    }

    applyShapeToScenes(resolvePageShapeSource(container), container, resolveShapeFallback(primary));
    scheduleFitRefresh(container);
}

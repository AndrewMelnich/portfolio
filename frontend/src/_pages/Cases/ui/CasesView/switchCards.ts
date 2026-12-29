const duration = 1150;
const columns = 68;
const rows = 41;

function visibleCards(catalog: Element) {
    const links = catalog.querySelectorAll<HTMLElement>('[data-case-group]:not([hidden]) .js-case-card');

    return Array.from(links).flatMap((link) => {
        const cover = link.querySelector('img');
        const box = link.getBoundingClientRect();

        if (!cover || box.top >= innerHeight || box.bottom <= 0) return [];

        return [{ link, box, cover, bounds: cover.getBoundingClientRect() }];
    });
}

function sample(cover: HTMLImageElement) {
    if (!cover.naturalWidth) return undefined;

    const canvas = document.createElement('canvas');

    canvas.width = columns;
    canvas.height = rows;
    const ctx = canvas.getContext('2d');

    if (!ctx) return undefined;

    ctx.drawImage(cover, 0, 0, columns, rows);

    return ctx.getImageData(0, 0, columns, rows).data;
}

type Card = ReturnType<typeof visibleCards>[number];

function makeCloud(cards: Card[], count: number) {
    const samples = cards.map(({ cover }) => sample(cover));

    return Array.from({ length: count }, (_, i) => {
        const position = (i * cards.length) / count;
        const index = Math.floor(position);
        const { bounds } = cards[index];
        const pixel = Math.floor((position - index) * columns * rows);
        const light = samples[index]?.[pixel * 4 + 1] ?? 95;

        return {
            x: bounds.left + (((pixel % columns) + 0.5) * bounds.width) / columns,
            y: bounds.top + ((Math.floor(pixel / columns) + 0.5) * bounds.height) / rows,
            alpha: 0.08 + light / 280,
        };
    });
}

function drawCloud(ctx: CanvasRenderingContext2D, from: Card[], to: Card[]) {
    const count = Math.min(4, Math.max(from.length, to.length)) * columns * rows;
    const start = makeCloud(from, count);
    const spread = Math.min(1, ctx.canvas.width / 900);
    const spark = document.createElement('canvas');

    spark.width = spark.height = 28;
    const glow = spark.getContext('2d');

    if (glow) {
        const gradient = glow.createRadialGradient(14, 14, 0, 14, 14, 14);

        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(0.25, '#b478ffa0');
        gradient.addColorStop(1, '#8d42ff00');
        glow.fillStyle = gradient;
        glow.fillRect(0, 0, 28, 28);
    }

    const paths = start.map(({ x, y }) => ({
        dx: (ctx.canvas.width / 2 - x) * 0.48 + (Math.random() - 0.5) * 320 * spread,
        dy: ((Math.random() - 0.5) * 260 - 90 + 82 * Math.sin(x / 145)) * spread,
        curl: Math.sin(y / 92 + Math.random() * 2) * 125 * spread,
        color: Math.random() < 0.2 ? '#c895ff' : '#faf7ff',
        delay: Math.random() * 0.12,
        size: 1 + Math.random() * 2,
    }));
    let end = start;

    function target(progress: number) {
        if (progress >= 0.5 && end === start) end = makeCloud(to, count);

        return end;
    }

    return (progress: number) => {
        const destination = target(progress);

        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        const fade = Math.min(1, progress * 7, (1 - progress) * 6);
        const mix = 0.5 - 0.5 * Math.cos(Math.max(0, progress - 0.5) * 2 * Math.PI);

        for (let i = 0; i < count; i++) {
            const a = start[i];
            const b = destination[i];
            const { dx, dy, curl, delay, size } = paths[i];
            const phase = Math.min(1, Math.max(0, (progress - delay) / 0.88)) * Math.PI;
            const wave = Math.sin(phase);
            const x = a.x + (b.x - a.x) * mix + wave * (dx + curl * Math.cos(phase));
            const y = a.y + (b.y - a.y) * mix + wave * dy;

            ctx.globalAlpha = fade * (a.alpha + (b.alpha - a.alpha) * mix);
            ctx.fillStyle = paths[i].color;
            ctx.fillRect(x, y, size, size);

            if (size > 2.97) ctx.drawImage(spark, x - 13, y - 13);
        }
    };
}

function mountParticles(catalog: Element, canvas: HTMLCanvasElement, from: Card[]) {
    const layer = document.createElement('div');
    const origin = catalog.getBoundingClientRect();

    layer.inert = true;
    layer.setAttribute('aria-hidden', 'true');
    layer.className = 'cases-view__particles';
    layer.style.top = `${-origin.top}px`;
    canvas.className = 'cases-view__canvas';
    canvas.width = document.documentElement.clientWidth;
    canvas.height = innerHeight;

    for (const { link, box } of from) {
        const copy = link.cloneNode(true);

        if (!(copy instanceof HTMLElement)) continue;

        Object.assign(copy.style, {
            position: 'absolute',
            left: `${box.left}px`,
            top: `${box.top}px`,
            width: `${box.width}px`,
            height: `${box.height}px`,
        });
        layer.append(copy);
        copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, fill: 'forwards' });
    }

    layer.append(canvas);
    catalog.append(layer);

    return layer;
}

export function switchCards(catalog: Element, change: () => void) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        change();

        return undefined;
    }

    const from = visibleCards(catalog);

    change();
    const to = visibleCards(catalog);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx || Math.min(from.length, to.length) === 0) return undefined;

    const layer = mountParticles(catalog, canvas, from);
    const draw = drawCloud(ctx, from, to);
    const animations = to.map(({ link }) =>
        link.animate([{ opacity: 0 }, { opacity: 1 }], {
            delay: duration * 0.68,
            duration: duration * 0.32,
            easing: 'ease-out',
            fill: 'backwards',
        }),
    );

    const started = performance.now();
    let frame: number;

    function cancel() {
        cancelAnimationFrame(frame);
        animations.forEach((animation) => animation.cancel());
        layer.remove();
        layer.replaceChildren();
        window.removeEventListener('resize', cancel);
        document.removeEventListener('astro:before-swap', cancel);
    }

    function tick(now: number) {
        const progress = (now - started) / duration;

        if (progress >= 1 || !layer.isConnected) {
            cancel();

            return;
        }

        draw(Math.max(0, progress));
        frame = requestAnimationFrame(tick);
    }

    window.addEventListener('resize', cancel);
    document.addEventListener('astro:before-swap', cancel);
    frame = requestAnimationFrame(tick);

    return cancel;
}

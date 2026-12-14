import type { Rgb } from './protocol';
import type { Particle } from './shapes';

export const LINK_ALPHA_EPS = 0.001;
const LINK_DIE_TINT_SEC = 0.28;
const LINK_DIE_PEAK_SEC = 0.15;
const LINK_DIE_FADE_SEC = 0.31;
const LINK_DIE_TOTAL_SEC = LINK_DIE_TINT_SEC + LINK_DIE_PEAK_SEC + LINK_DIE_FADE_SEC;
const LINK_DIE_PEAK_BOOST = 1.22;
const LINK_DIE_STAGGER_MIN_MS = 0;
const LINK_BREAK_RATIO = 1.5;
const LINK_BREAK_MORPH_RATIO = 1.15;

const MORPH_LINK_REVEAL_MIN_MS = 40;

export const MORPH_LINK_REVEAL_MAX_MS = 1400;
export type LinkState = {
    i: number;
    j: number;
    alpha: number;
    dying: boolean;
    dieAge: number;
    dieHold: number;
};

type LinkDeathPhase = {
    neon: number;
    brightness: number;
    alive: boolean;
};

function easeInOutCubic(t: number) {
    return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

export function linkDeathPhase(dieAge: number): LinkDeathPhase {
    if (dieAge >= LINK_DIE_TOTAL_SEC) {
        return { neon: 1, brightness: 0, alive: false };
    }

    if (dieAge < LINK_DIE_TINT_SEC) {
        const t = easeInOutCubic(dieAge / LINK_DIE_TINT_SEC);

        return {
            neon: t,
            brightness: 1 + (LINK_DIE_PEAK_BOOST - 1) * t,
            alive: true,
        };
    }

    const afterTint = dieAge - LINK_DIE_TINT_SEC;

    if (afterTint < LINK_DIE_PEAK_SEC) {
        return {
            neon: 1,
            brightness: LINK_DIE_PEAK_BOOST,
            alive: true,
        };
    }

    const fadeT = easeInOutCubic((afterTint - LINK_DIE_PEAK_SEC) / LINK_DIE_FADE_SEC);

    return {
        neon: 1,
        brightness: LINK_DIE_PEAK_BOOST * (1 - fadeT),
        alive: true,
    };
}

export function linkDeathRgb(neon: number, tint: Rgb) {
    return {
        r: Math.round(255 + (tint.r - 255) * neon),
        g: Math.round(255 + (tint.g - 255) * neon),
        b: Math.round(255 + (tint.b - 255) * neon),
    };
}

export function linkRevealDelayMs(a: Particle, b: Particle) {
    const mixed =
        Math.imul(Math.round(a.ox * 1e6), 374761393) ^
        Math.imul(Math.round(a.oy * 1e6), 668265263) ^
        Math.imul(Math.round(b.ox * 1e6), 1274126177) ^
        Math.imul(Math.round(b.oy * 1e6), 1103515245);
    const u = (mixed >>> 0) / 4294967296;

    return MORPH_LINK_REVEAL_MIN_MS + u * (MORPH_LINK_REVEAL_MAX_MS - MORPH_LINK_REVEAL_MIN_MS);
}

export function linkDieHoldSec(maxMs: number, minMs = LINK_DIE_STAGGER_MIN_MS) {
    return (minMs + Math.random() * (maxMs - minMs)) / 1000;
}

export function linkBreakDist(linkDistance: number, exploding: boolean) {
    return linkDistance * (exploding ? LINK_BREAK_MORPH_RATIO : LINK_BREAK_RATIO);
}

export function shiftLinkTargets(targets: Map<number, number>, indexBase: number) {
    if (indexBase === 0) {
        return targets;
    }

    const shifted = new Map<number, number>();

    for (const [key, alpha] of targets) {
        const j = key % 65536;
        const i = (key - j) / 65536;

        shifted.set(packLinkKey(i + indexBase, j + indexBase), alpha);
    }

    return shifted;
}

function canLink(particle: Particle) {
    return particle.detail >= 0.05 && !particle.ambient && particle.fade > LINK_ALPHA_EPS;
}

export function buildLinkGrid(particles: Particle[], cell: number, cols: number) {
    const grid = new Map<number, number[]>();

    for (let index = 0; index < particles.length; index++) {
        const particle = particles[index]!;

        if (!canLink(particle)) {
            continue;
        }

        const key = Math.floor(particle.y / cell) * cols + Math.floor(particle.x / cell);
        const bucket = grid.get(key);

        if (bucket) {
            bucket.push(index);
        } else {
            grid.set(key, [index]);
        }
    }

    return grid;
}

function neighborBuckets(grid: Map<number, number[]>, cols: number, cx: number, cy: number) {
    const buckets: number[][] = [];

    for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
            const bucket = grid.get((cy + oy) * cols + (cx + ox));

            if (bucket) {
                buckets.push(bucket);
            }
        }
    }

    return buckets;
}

export function packLinkKey(i: number, j: number) {
    return i < j ? i * 65536 + j : j * 65536 + i;
}

function separatedInDepth(a: Particle, b: Particle) {
    return a.model && Math.abs(a.depth - b.depth) > 0.064;
}

function linkTargetAlpha(a: Particle, b: Particle, linkDistance: number) {
    if (separatedInDepth(a, b)) return 0;
    const squared = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;

    if (squared > linkDistance * linkDistance) return 0;
    const dist = Math.sqrt(squared);

    if (dist < 0.5) {
        return 0;
    }

    const t = 1 - dist / linkDistance;
    const falloff = t * t * (3 - 2 * t);
    const fade = a.fade * b.fade;

    return ((falloff * 0.45 * Math.min(a.brightness, b.brightness)) / 255) * fade;
}

// fallow-ignore-next-line complexity
export function collectLinkTargets(
    particles: Particle[],
    grid: Map<number, number[]>,
    cols: number,
    linkDistance: number,
    limit: number,
) {
    const targets = new Map<number, number>();
    const cell = linkDistance;
    const topKeys = new Array<number>(limit);
    const topAlphas = new Array<number>(limit);

    for (let i = 0; i < particles.length; i++) {
        const a = particles[i]!;

        if (!canLink(a)) {
            continue;
        }

        topKeys.fill(-1);
        topAlphas.fill(0);
        let filled = 0;

        for (const bucket of neighborBuckets(grid, cols, Math.floor(a.x / cell), Math.floor(a.y / cell))) {
            for (const j of bucket) {
                if (j <= i) {
                    continue;
                }

                const other = particles[j]!;

                if (!canLink(other)) {
                    continue;
                }

                const alpha = linkTargetAlpha(a, other, linkDistance);

                if (alpha <= LINK_ALPHA_EPS) {
                    continue;
                }

                if (filled < limit) {
                    topKeys[filled] = packLinkKey(i, j);
                    topAlphas[filled] = alpha;
                    filled += 1;
                    continue;
                }

                let worst = 0;

                for (let n = 1; n < limit; n++) {
                    if (topAlphas[n]! < topAlphas[worst]!) {
                        worst = n;
                    }
                }

                if (alpha > topAlphas[worst]!) {
                    topKeys[worst] = packLinkKey(i, j);
                    topAlphas[worst] = alpha;
                }
            }
        }

        for (let n = 0; n < filled; n++) {
            const key = topKeys[n]!;
            const alpha = topAlphas[n]!;
            const prev = targets.get(key) ?? 0;

            if (alpha > prev) {
                targets.set(key, alpha);
            }
        }
    }

    return targets;
}

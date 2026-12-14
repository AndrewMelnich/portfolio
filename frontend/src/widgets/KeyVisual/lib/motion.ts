import type { Point } from './protocol';
import type { Particle } from './shapes';

const POINTER_LERP = 0.09;
const OFFSCREEN = { x: -9999, y: -9999 };
const MORPH_BURST_PEAK = 0.38;

export function easeOutCubic(t: number) {
    return 1 - (1 - t) ** 3;
}

export function morphBurstAmount(t: number) {
    if (t <= 0 || t >= 1) {
        return 0;
    }

    if (t < MORPH_BURST_PEAK) {
        return easeOutCubic(t / MORPH_BURST_PEAK);
    }

    return 1 - easeOutCubic((t - MORPH_BURST_PEAK) / (1 - MORPH_BURST_PEAK));
}

export function introBurstAmount(t: number) {
    if (t <= 0) {
        return 1;
    }

    if (t >= 1) {
        return 0;
    }

    return 1 - easeOutCubic(t);
}

// fallow-ignore-next-line complexity
export function rayToViewportEdge(
    originX: number,
    originY: number,
    pointX: number,
    pointY: number,
    viewportW: number,
    viewportH: number,
    pad: number,
) {
    let ux = pointX - originX;
    let uy = pointY - originY;
    const len = Math.hypot(ux, uy);

    if (len < 0.001) {
        const angle = Math.random() * Math.PI * 2;

        ux = Math.cos(angle);
        uy = Math.sin(angle);
    } else {
        ux /= len;
        uy /= len;
    }

    const left = -pad;
    const right = viewportW + pad;
    const top = -pad;
    const bottom = viewportH + pad;
    let tHit = Infinity;

    if (ux > 0.001) {
        tHit = Math.min(tHit, (right - originX) / ux);
    } else if (ux < -0.001) {
        tHit = Math.min(tHit, (left - originX) / ux);
    }

    if (uy > 0.001) {
        tHit = Math.min(tHit, (bottom - originY) / uy);
    } else if (uy < -0.001) {
        tHit = Math.min(tHit, (top - originY) / uy);
    }

    if (!Number.isFinite(tHit) || tHit < 0) {
        tHit = Math.max(viewportW, viewportH) + pad;
    }

    return {
        x: originX + ux * tHit,
        y: originY + uy * tHit,
    };
}

export function ripple(distance: number, progress: number, radius: number) {
    if (progress <= 0 || progress >= 1 || distance >= radius) return 0;
    const phase = (distance / radius - progress) * 9;

    return Math.sin(Math.PI * progress) * (1 - distance / radius) * Math.exp(-phase * phase) * 18;
}

function pushFromPointer(p: Particle, x: number, y: number, pointer: Point, radius: number) {
    const dx = x - pointer.x;
    const dy = y - pointer.y;
    const distanceSquared = dx * dx + dy * dy;

    if (distanceSquared >= radius * radius || distanceSquared <= 0.001 ** 2) return;
    const distance = Math.sqrt(distanceSquared);
    const force = (1 - distance / radius) ** 2 * 28;

    p.x += (dx / distance) * force;
    p.y += (dy / distance) * force;
}

export class Flow {
    private cursor = { ...OFFSCREEN };
    private target = OFFSCREEN;
    private tilt = { x: 0, y: 0 };
    private goal = { x: 0, y: 0 };
    private wave: Point | null = null;
    private start = 0;
    private progress = 1;
    get hoverPoint() {
        return this.target === OFFSCREEN ? null : this.cursor;
    }
    input(pointer: Point | null, tilt: Point) {
        this.target = pointer ?? OFFSCREEN;
        this.goal = tilt;
    }
    tap(point: Point) {
        this.wave = point;
        this.start = performance.now();
    }
    step(now: number, delta: number) {
        const ease = 1 - Math.exp(-10 * delta);

        const follow = 1 - Math.exp(-POINTER_LERP * 60 * delta);

        this.tilt.x += (this.goal.x - this.tilt.x) * ease;
        this.tilt.y += (this.goal.y - this.tilt.y) * ease;

        this.cursor.x += (this.target.x - this.cursor.x) * follow;
        this.cursor.y += (this.target.y - this.cursor.y) * follow;
        this.progress = (now - this.start) / 680;

        if (this.progress >= 1) this.wave = null;
    }
    move(p: Particle, x: number, y: number, radius: number, burst = 0) {
        const shift = (p.depth - 0.35) * (p.ambient ? 17 : 8);

        p.x = x + this.tilt.x * shift;
        p.y = y + this.tilt.y * shift;

        if (!p.model && this.cursor.x > -radius) pushFromPointer(p, x, y, this.cursor, radius);
        const burstX = p.burstX * burst;
        const burstY = p.burstY * burst;

        p.x += burstX;
        p.y += burstY;

        if (this.wave && !p.model) {
            const dx = x + burstX - this.wave.x,
                dy = y + burstY - this.wave.y,
                d = Math.sqrt(dx * dx + dy * dy);
            const force = ripple(d, this.progress, radius * 2.4) / Math.max(1, d);

            p.x += dx * force;
            p.y += dy * force;
        }
    }
}

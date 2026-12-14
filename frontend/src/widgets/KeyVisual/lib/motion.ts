import type { Point } from './protocol';
import type { Particle } from './shapes';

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

export class Flow {
    private cursor: Point | null = null;
    private target: Point | null = null;
    private tilt = { x: 0, y: 0 };
    private goal = { x: 0, y: 0 };
    private vx = 0;
    private vy = 0;
    private blend = 0;
    private wave: Point | null = null;
    private start = 0;
    private progress = 1;
    input(pointer: Point | null, tilt: Point) {
        this.target = pointer;
        this.goal = tilt;

        if (!pointer) this.cursor = null;
    }
    tap(point: Point) {
        this.wave = point;
        this.start = performance.now();
    }
    step(now: number, delta: number) {
        const ease = 1 - Math.exp(-10 * delta);

        this.blend = 1 - Math.exp(-8 * delta);
        this.tilt.x += (this.goal.x - this.tilt.x) * ease;
        this.tilt.y += (this.goal.y - this.tilt.y) * ease;

        if (this.target) {
            this.cursor ??= { ...this.target };
            this.vx = this.target.x - this.cursor.x;
            this.vy = this.target.y - this.cursor.y;
            this.cursor.x += this.vx * ease;
            this.cursor.y += this.vy * ease;
        }
        this.progress = (now - this.start) / 680;

        if (this.progress >= 1) this.wave = null;
    }
    move(p: Particle, x: number, y: number, radius: number) {
        let tx = 0,
            ty = 0;

        if (this.cursor) {
            const dx = x - this.cursor.x,
                dy = y - this.cursor.y;
            const d2 = dx * dx + dy * dy;

            if (d2 < radius * radius) {
                const w = (1 - d2 / (radius * radius)) ** 2 * (p.ambient ? 1.4 : 0.65) * (0.7 + p.depth * 0.6);

                tx = (dx * 0.22 - dy * 0.48 + Math.tanh(this.vx / 70) * 19) * w;
                ty = (dy * 0.22 + dx * 0.48 + Math.tanh(this.vy / 70) * 19) * w;
            }
        }
        p.impulseX += (tx - p.impulseX) * this.blend;
        p.impulseY += (ty - p.impulseY) * this.blend;
        const shift = (p.depth - 0.35) * (p.ambient ? 17 : 8);

        p.x = x + p.impulseX + this.tilt.x * shift;
        p.y = y + p.impulseY + this.tilt.y * shift;

        if (this.wave) {
            const dx = x - this.wave.x,
                dy = y - this.wave.y,
                d = Math.sqrt(dx * dx + dy * dy);
            const force = ripple(d, this.progress, radius * 2.4) / Math.max(1, d);

            p.x += dx * force;
            p.y += dy * force;
        }
    }
}

import type { Point } from './protocol';
import type { Particle } from './shapes';

const POINTER_LERP = 0.09;
const OFFSCREEN = { x: -9999, y: -9999 };
const MORPH_BURST_PEAK = 0.38;
const CLICK_BURST_MS = 500;
const CLICK_BURST_PEAK = 0.35;
const CLICK_BURST_MIN = 60;
const CLICK_BURST_SPAN = 100;
const CLICK_BURST_JITTER = 24;

export function easeOutCubic(t: number) {
    return 1 - (1 - t) ** 3;
}

export function morphBurstAmount(t: number) {
    return burstAmount(t, MORPH_BURST_PEAK);
}

function burstAmount(t: number, peak: number) {
    if (t <= 0 || t >= 1) {
        return 0;
    }

    if (t < peak) {
        return easeOutCubic(t / peak);
    }

    return 1 - easeOutCubic((t - peak) / (1 - peak));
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

function applyClickImpulse(particle: Particle, clickX: number, clickY: number, radius: number) {
    const dx = particle.x - clickX;
    const dy = particle.y - clickY;
    const dist = Math.hypot(dx, dy);

    if (dist >= radius) {
        particle.impulseX = 0;
        particle.impulseY = 0;

        return;
    }

    const ux = dist > 0.001 ? dx / dist : Math.cos(particle.phase);
    const uy = dist > 0.001 ? dy / dist : Math.sin(particle.phase);
    const falloff = (1 - dist / radius) ** 2;
    const power = (CLICK_BURST_MIN + Math.random() * CLICK_BURST_SPAN) * falloff;

    particle.impulseX = ux * power + (Math.random() - 0.5) * CLICK_BURST_JITTER;
    particle.impulseY = uy * power + (Math.random() - 0.5) * CLICK_BURST_JITTER;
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
    private clickStart = -Infinity;
    private clickBurst = 0;
    get hoverPoint() {
        return this.target === OFFSCREEN ? null : this.cursor;
    }
    input(pointer: Point | null, tilt: Point) {
        this.target = pointer ?? OFFSCREEN;
        this.goal = tilt;
    }
    tap(point: Point, particles: Particle[], radius: number, now = performance.now()) {
        for (const p of particles) {
            if (!p.model) applyClickImpulse(p, point.x, point.y, radius);
        }
        this.clickStart = now;
    }
    step(now: number, delta: number) {
        const ease = 1 - Math.exp(-10 * delta);

        const follow = 1 - Math.exp(-POINTER_LERP * 60 * delta);

        this.tilt.x += (this.goal.x - this.tilt.x) * ease;
        this.tilt.y += (this.goal.y - this.tilt.y) * ease;

        this.cursor.x += (this.target.x - this.cursor.x) * follow;
        this.cursor.y += (this.target.y - this.cursor.y) * follow;
        this.clickBurst = burstAmount((now - this.clickStart) / CLICK_BURST_MS, CLICK_BURST_PEAK);
    }
    move(p: Particle, x: number, y: number, radius: number, burst = 0) {
        const shift = (p.depth - 0.35) * (p.ambient ? 17 : 8);

        p.x = x + this.tilt.x * shift;
        p.y = y + this.tilt.y * shift;

        if (!p.model && this.cursor.x > -radius) pushFromPointer(p, x, y, this.cursor, radius);

        p.x += p.burstX * burst + p.impulseX * this.clickBurst;
        p.y += p.burstY * burst + p.impulseY * this.clickBurst;
    }
}

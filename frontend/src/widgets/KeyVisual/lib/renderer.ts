import { LINK_ALPHA_EPS } from './links';
import type { Context } from './protocol';
import type { Particle } from './shapes';

const STEPS = 48;

export class Batches {
    private lines = Array.from({ length: STEPS + 1 }, () => [] as number[]);
    private dots = Array.from({ length: STEPS + 1 }, () => [] as Particle[]);

    line(a: Particle, b: Particle, alpha: number) {
        const bucket = this.lines[Math.round(alpha * STEPS)];

        if (bucket) bucket.push(a.x, a.y, b.x, b.y);
    }
    private collectDots(particles: Particle[]) {
        for (const particle of particles) {
            const opacity =
                (0.25 + (particle.brightness / 255) * 0.75) *
                particle.fade *
                particle.detail *
                (0.78 + 0.22 * particle.depth);

            if (opacity > LINK_ALPHA_EPS) this.dots[Math.round(opacity * STEPS)]?.push(particle);
        }
    }
    private stroke(ctx: Context, lines: number[]) {
        if (!lines.length) return;
        ctx.beginPath();

        for (let j = 0; j < lines.length; j += 4) {
            ctx.moveTo(lines[j]!, lines[j + 1]!);
            ctx.lineTo(lines[j + 2]!, lines[j + 3]!);
        }
        ctx.stroke();
        lines.length = 0;
    }
    private fill(ctx: Context, dots: Particle[], radiusScale: number) {
        if (!dots.length) return;
        ctx.beginPath();

        for (const p of dots) {
            const r = p.size * (0.55 + 0.3 * p.depth) * (p.ambient ? 1 : radiusScale);

            ctx.moveTo(p.x + r, p.y);
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        }
        ctx.fill();
        dots.length = 0;
    }
    flush(ctx: Context, particles: Particle[], density: number) {
        const radiusScale = 1 / Math.sqrt(density);

        this.collectDots(particles);
        ctx.fillStyle = '#fff';

        for (let i = 1; i <= STEPS; i++) {
            const lines = this.lines[i]!,
                dots = this.dots[i]!;

            if (!lines.length && !dots.length) continue;
            ctx.globalAlpha = i / STEPS;

            this.stroke(ctx, lines);
            this.fill(ctx, dots, radiusScale);
        }
        this.lines[0]!.length = 0;
        this.dots[0]!.length = 0;
        ctx.globalAlpha = 1;
    }
}

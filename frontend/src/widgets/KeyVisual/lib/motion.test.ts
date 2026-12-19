import { expect, it } from 'vitest';
import { Flow } from './motion';
import { createAmbientParticles } from './shapes';

it('scatters nearby particles together, peaks at 175 ms and settles by 500 ms', () => {
    const flow = new Flow();
    const particles = createAmbientParticles(false).slice(0, 3);
    const positions = [10, 50, 100];

    const frame = (time: number) => {
        flow.step(time, 0.016);

        return particles.map((p, i) => {
            const x = positions[i]!;

            flow.move(p, x, 0, 100);

            return p.x - x;
        });
    };

    frame(0);
    flow.tap({ x: 0, y: 0 }, particles, 100, 0);
    const early = frame(16);
    const peak = frame(175);

    for (const i of [0, 1]) {
        expect(early[i]).toBeGreaterThan(0);
        expect(peak[i]).toBeGreaterThan(early[i]!);
    }
    expect(peak[2]).toBe(0);
    expect(frame(500)).toEqual([0, 0, 0]);
});

it('pushes radially with the original falloff and stops outside the hover radius', () => {
    const flow = new Flow();
    const p = createAmbientParticles(false)[0]!;

    flow.input({ x: 20, y: 30 }, { x: 0, y: 0 });
    flow.step(10000, 10);
    flow.move(p, 75, 30, 110);
    expect(p.x).toBeCloseTo(82);
    expect(p.y).toBeCloseTo(30);
    flow.move(p, 20, 30, 110);
    expect(p.x).toBeCloseTo(20);
    expect(p.y).toBeCloseTo(30);
    flow.move(p, 20, 140, 110);
    expect(p.y).toBeCloseTo(140);
    flow.input(null, { x: 0, y: 0 });
    flow.step(10016, 0.016);
    flow.move(p, 75, 30, 110);
    expect(p.x).toBe(75);
    expect(p.y).toBe(30);
});

it('follows a moving pointer with the same smoothing at different frame rates', () => {
    const p = createAmbientParticles(false)[0]!;

    for (const fps of [30, 60, 120]) {
        const flow = new Flow();

        flow.input({ x: 0, y: 30 }, { x: 0, y: 0 });
        flow.step(10000, 10);
        flow.input({ x: 100, y: 30 }, { x: 0, y: 0 });

        for (let i = 1; i <= fps / 10; i++) flow.step(10000 + (i * 1000) / fps, 1 / fps);
        flow.move(p, 100, 30, 110);
        expect(p.x).toBeCloseTo(100 + 28 * (1 - (100 * Math.exp(-0.54)) / 110) ** 2);
        expect(p.y).toBeCloseTo(30);
    }
});

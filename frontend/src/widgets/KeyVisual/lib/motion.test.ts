import { expect, it } from 'vitest';
import { Flow, ripple } from './motion';
import { createAmbientParticles } from './shapes';

it('propagates a bounded ring outward and fades it', () => {
    expect(ripple(40, 0.4, 100)).toBeGreaterThan(ripple(70, 0.4, 100));
    expect(ripple(70, 0.7, 100)).toBeGreaterThan(ripple(40, 0.7, 100));
    expect(ripple(20, 1, 100)).toBe(0);
    expect(ripple(120, 0.8, 100)).toBe(0);
});
it('curls locally and settles when the pointer leaves', () => {
    const flow = new Flow();
    const p = createAmbientParticles(false)[0]!;

    flow.input({ x: 20, y: 30 }, { x: 0, y: 0 });
    flow.step(16, 0.016);
    flow.move(p, 45, 30, 110);
    expect(p.y).toBeGreaterThan(30);
    flow.input(null, { x: 0, y: 0 });

    for (let i = 0; i < 90; i++) {
        flow.step(i * 16, 0.016);
        flow.move(p, 45, 30, 110);
    }
    expect(p.y).toBeCloseTo(30, 3);
});

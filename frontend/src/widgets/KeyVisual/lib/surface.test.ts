import { expect, it } from 'vitest';
import { createAmbientParticles } from './shapes';
import { decodeSurface, SurfaceHover } from './surface';

const rotation = { sinYaw: 0, cosYaw: 1, sinPitch: 0, cosPitch: 1 };
const plane = decodeSurface(0);
const base = createAmbientParticles(false)[0]!;
const point = (x: number, depth = 0.5) => ({ ...base, ambient: false, x, y: 0, depth });

function hover() {
    const brush = new SurfaceHover();

    brush.begin({ x: 0, y: 0 }, 600, 110, 1, 1);

    return brush;
}

it('moves only the front surface even when the other layer is closer to the cursor in 2D', () => {
    const brush = hover();
    const face = point(2, 0.62);
    const frame = point(4, 0.67);
    const behind = point(5, 0.57);

    brush.track(face, plane, rotation, 0, 0);
    brush.track(frame, { ...plane, layer: 1 }, rotation, 0, 0);
    brush.track(behind, { ...plane, layer: 1 }, rotation, 0, 0);
    brush.resolve();
    expect(frame.x).toBeGreaterThan(4);
    expect(face.x).toBe(2);
    expect(behind.x).toBe(5);
});

it('projects the push along the rotated plane and returns to rest when the pointer leaves', () => {
    const brush = hover();
    const p = point(12);
    const inclined = { ...rotation, sinYaw: Math.SQRT1_2, cosYaw: Math.SQRT1_2 };

    brush.track(p, plane, inclined, 0, 0);
    brush.resolve();
    expect(p.x).toBeGreaterThan(12);
    expect((p.depth - 0.5) * 600).toBeCloseTo(-(p.x - 12));
    brush.begin(null, 600, 110, 1, 1);
    p.x = 12;
    p.depth = 0.5;
    brush.track(p, plane, inclined, 0, 0);
    brush.resolve();
    expect(p.x).toBeCloseTo(12);
    expect(p.depth).toBeCloseTo(0.5);
});

it('does not pick a distant rim across empty space or a back-facing surface', () => {
    const brush = hover();
    const edge = point(55);
    const back = point(4);

    brush.track(edge, plane, rotation, 0, 0);
    brush.track(back, { ...plane, nz: -1 }, rotation, 0, 0);
    brush.resolve();
    expect(edge.x).toBe(55);
    expect(back.x).toBe(4);
});

it('keeps the original radius and falloff on a front-facing plane', () => {
    const brush = hover();
    const near = point(55);
    const far = point(111);

    for (const p of [point(0), near, far]) brush.track(p, plane, rotation, 0, 0);
    brush.resolve();
    expect(near.x).toBeCloseTo(62);
    expect(far.x).toBe(111);
});

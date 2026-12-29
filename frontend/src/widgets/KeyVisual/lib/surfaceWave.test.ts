import { expect, it } from 'vitest';
import { createAmbientParticles } from './shapes';
import { SurfaceWave, traceWave } from './surfaceWave';

const rotation = { sinYaw: 0, cosYaw: 1, sinPitch: 0, cosPitch: 1 };
const base = createAmbientParticles(false)[0]!;

function dot(x: number, y: number, layer = 0, z = 0) {
    const v = { x, y, z, layer, nx: 0, ny: 0, nz: 1, light: 100 };

    return {
        ...base,
        x: x * 600,
        y: y * 600,
        depth: 0.5 + z,
        size: 1,
        brightness: 100,
        ambient: false,
        model: { laptop: v, portrait: v },
    };
}

it('travels around a gap instead of jumping across it or onto a nearby separate layer', () => {
    const from = dot(0, 0);
    const to = dot(0.08, 0);
    const path = [from, dot(0, 0.04), dot(0, 0.08), dot(0.04, 0.08), dot(0.08, 0.08), dot(0.08, 0.04), to];
    const nodes = traceWave([...path, dot(0.04, 0, 1), dot(0, 0, 0, -0.09)], from, 'laptop', false);

    expect(nodes.map((n) => n.particle)).toEqual(path);
    expect(nodes.at(-1)?.distance).toBeCloseTo(0.24);
});

it('picks the foreground, leaves other surfaces alone and delays distant particles', () => {
    const wave = new SurfaceWave();
    const back = dot(0, 0);
    const frame = [0, 0.07, 0.14, 0.21, 0.28].map((x) => dot(x, 0, 1, 0.04));

    wave.tap({ x: 0, y: 0 }, [back, ...frame], 'portrait', true, 600);
    wave.apply(0.1, rotation, 600);
    expect(frame[0]!.size).toBeGreaterThan(1);
    expect(back.size).toBe(1);
    expect(frame.at(-1)?.size).toBe(1);
    wave.apply(0.22, rotation, 600);
    expect(frame.at(-1)!.size).toBeGreaterThan(1);
});

it('ignores taps in empty space and clears a running pulse on model change', () => {
    const wave = new SurfaceWave();
    const p = dot(0, 0);

    wave.tap({ x: 96, y: 15 }, [p], 'portrait', false, 600);
    wave.apply(0.1, rotation, 600);
    expect(p.size).toBe(1);
    wave.tap(p, [p], 'portrait', false, 600);
    wave.clear();
    wave.apply(0.1, rotation, 600);
    expect(p.size).toBe(1);
});

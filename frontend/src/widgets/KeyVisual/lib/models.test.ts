import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { decodeModels, ModelMotion } from './models';
import { createAmbientParticles, particleBudget } from './shapes';

function loadPoints(mobile: boolean) {
    const variant = mobile ? 'mobile' : 'desktop';
    const data = readFileSync('public/static/models/opening-' + variant + '.bin');

    return decodeModels(new Uint8Array(data).buffer, particleBudget(mobile).maxShape);
}

it.each([true, false])('fits both 3D clouds into a single particle budget (mobile %s)', (mobile) => {
    const pairs = loadPoints(mobile);

    expect(pairs).toHaveLength(particleBudget(mobile).maxShape);

    for (const name of ['laptop', 'portrait'] as const) {
        const depths = pairs.map((pair) => pair[name].z);

        expect(Math.max(...depths) - Math.min(...depths)).toBeGreaterThan(0.2);
    }
});

it('rejects truncated point data so the scene can use its image fallback', () => {
    expect(() => decodeModels(new ArrayBuffer(13), 1)).toThrow();
});

it('reverses from the current projection and snaps to the same endpoint with motion disabled', () => {
    const motion = new ModelMotion();
    const pair = loadPoints(false)[0]!;
    const p = createAmbientParticles(false)[0]!;
    const project = () => {
        motion.frame({ width: 1440, height: 900, mobile: false }, 0);
        motion.project(p, pair, 0);

        return [p.x, p.y, p.depth, p.brightness];
    };
    const laptop = project();

    motion.setTarget(1, true);
    motion.step(0.45, 900);
    const middle = project();

    expect(middle).not.toEqual(laptop);
    motion.setTarget(0, true);
    expect(project()).toEqual(middle);
    motion.step(0.45, 900);
    expect(project()).toEqual(laptop);
    motion.setTarget(1, true);
    motion.step(0.9, 900);
    const portrait = project();

    expect(portrait).not.toEqual(middle);
    expect(motion.moving).toBe(false);
    motion.setTarget(0, false);
    expect(project()).toEqual(laptop);
    motion.setTarget(1, false);
    expect(project()).toEqual(portrait);
});

function camera(target: number) {
    const motion = new ModelMotion();
    const p = createAmbientParticles(true)[0]!;
    const point = { x: 0, y: 0, z: 0.25, light: 255, layer: 0, nx: 0, ny: 0, nz: 1 };

    p.phase = 0;
    motion.setTarget(target, false);

    return {
        input: motion.input.bind(motion),
        sample(delta: number) {
            motion.frame({ width: 1440, height: 900, mobile: false }, delta);
            motion.project(p, { laptop: point, portrait: point }, 0);

            return { x: p.x, y: p.y };
        },
    };
}

it.each([0, 1])('follows the pointer smoothly and settles when it leaves model %i', (target) => {
    const scene = camera(target);
    const neutral = scene.sample(1);

    scene.input({ x: 1440, y: 900 }, 0);
    const first = scene.sample(1 / 60);
    const right = scene.sample(2);

    expect(first.x).toBeGreaterThan(neutral.x);
    expect(first.x).toBeLessThan(right.x);
    expect(right.y).toBeGreaterThan(neutral.y);
    expect(scene.sample(2).x).toBeCloseTo(right.x);
    scene.input({ x: 0, y: 0 }, 0);
    const left = scene.sample(2);

    expect(left.x).toBeLessThan(neutral.x);
    expect(left.y).toBeLessThan(neutral.y);
    scene.input(null, 0);
    const rested = scene.sample(2);

    expect(rested.x).toBeCloseTo(neutral.x);
    expect(rested.y).toBeCloseTo(neutral.y);
});

it('tilts with scroll in both directions and converges independently of the frame rate', () => {
    const scene = camera(0);
    const neutral = scene.sample(1);

    scene.input(null, -0.4);
    const up = scene.sample(0.15);

    expect(up.y).toBeLessThan(neutral.y);
    const steady = camera(0);

    steady.input(null, -0.4);

    for (let i = 0; i < 8; i++) steady.sample(1 / 60);
    expect(steady.sample(1 / 60).y).toBeCloseTo(up.y);
    scene.input(null, 0.4);
    expect(scene.sample(1).y).toBeGreaterThan(neutral.y);
});

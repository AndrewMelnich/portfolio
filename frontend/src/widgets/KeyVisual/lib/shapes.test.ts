import { expect, it, vi } from 'vitest';
import { particleBudget, ShapeCache } from './shapes';

it('keeps separate caches by viewport without reusing mutable points', async () => {
    const read = vi.fn(
        async () => ({ data: new Uint8ClampedArray(80 * 80 * 4).fill(255), width: 80, height: 80 }) as ImageData,
    );
    const cache = new ShapeCache(read);
    const url = '/static/img/key-visual-hero.jpg';
    const first = await cache.load(url, false);

    first.shape[0]!.x = 300;
    const again = await cache.load(url, false);

    expect(again.shape[0]!.x).toBe(0);
    expect(read).toHaveBeenCalledTimes(1);
    await cache.load(url, true);
    expect(read).toHaveBeenCalledTimes(2);
    expect(particleBudget(true).maxShape).toBe(560);
});

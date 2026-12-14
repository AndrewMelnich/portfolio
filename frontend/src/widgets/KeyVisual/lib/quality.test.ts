import { expect, it } from 'vitest';
import { Quality } from './quality';

function frames(q: Quality, count: number, ms: number) {
    for (let i = 0; i < count; i++) q.sample(ms);
}
it('degrades only after sustained misses and restores slowly', () => {
    const q = new Quality();

    frames(q, 40, 16);
    frames(q, 9, 40);
    expect(q.level).toBe(0);
    frames(q, 40, 16);
    frames(q, 9, 40);
    expect(q.level).toBe(1);
    expect(q.settings.shape).toBe(1);
    frames(q, 240, 17);
    expect(q.level).toBe(1);
    frames(q, 60, 17);
    expect(q.level).toBe(0);
});
it('discards partial windows on resume and keeps the fallback floor', () => {
    const q = new Quality(3);

    frames(q, 10, 40);
    q.reset();
    frames(q, 40, 16);
    frames(q, 9, 40);
    expect(q.level).toBe(3);
    frames(q, 400, 17);
    expect(q.level).toBe(3);
});

it('reacts quickly to severe overload without removing the silhouette', () => {
    const q = new Quality();

    frames(q, 20, 40);
    expect(q.level).toBe(2);
    frames(q, 100, 40);
    expect(q.settings.shape).toBeGreaterThan(0.5);
    expect(q.settings.ambient).toBeLessThan(q.settings.shape);
});

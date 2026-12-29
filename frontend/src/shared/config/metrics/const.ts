export function metrics(env: Record<string, string | undefined> = {}) {
    if (env.PUBLIC_ENV !== 'production') return { YM_ID: 0, GA_ID: '' };

    const { PUBLIC_YM_ID: counter = '', PUBLIC_GA_ID: measurement = '' } = env;

    return {
        YM_ID: /^\d+$/.test(counter) ? Number(counter) : 0,
        GA_ID: /^G-[A-Z0-9]+$/.test(measurement) ? measurement : '',
    };
}

export const { YM_ID, GA_ID } = metrics(import.meta.env);

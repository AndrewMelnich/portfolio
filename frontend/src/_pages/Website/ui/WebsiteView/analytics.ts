import { GA_ID, YM_ID } from '@/shared/config';

type EventName =
    | 'pricing_view'
    | 'estimate_open'
    | 'service_selected'
    | 'estimate_ready'
    | 'estimate_copy'
    | 'contact_telegram'
    | 'contact_email';

type MetricsWindow = Window & {
    ym?: (id: number, action: string, name: string, params: object) => void;
    gtag?: (action: string, name: string, params: object) => void;
};

function trackYandex(event: EventName, params: object) {
    if (YM_ID) (window as MetricsWindow).ym?.(YM_ID, 'reachGoal', event, params);
}

export function track(event: EventName, service?: string) {
    const params = service ? { service } : {};

    trackYandex(event, params);

    if (GA_ID) (window as MetricsWindow).gtag?.('event', event, params);
}

export function watchPrices(section: HTMLElement) {
    const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
            track('pricing_view');
            observer.disconnect();
        }
    });

    observer.observe(section);
    document.addEventListener('astro:before-swap', () => observer.disconnect(), { once: true });
}

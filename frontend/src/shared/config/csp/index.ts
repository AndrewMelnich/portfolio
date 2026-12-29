import type { CspIntegration } from '../../lib/utils/csp';
import { metrics } from '../metrics/const';

export function enabledIntegrations(env: Record<string, string | undefined>): readonly CspIntegration[] {
    const { YM_ID, GA_ID } = metrics(env);
    const integrations: CspIntegration[] = [];

    if (YM_ID) integrations.push('yandexMetrica');

    if (GA_ID) integrations.push('googleAnalytics');

    return integrations;
}

export const CSP_ENABLED_INTEGRATIONS = enabledIntegrations(import.meta.env);

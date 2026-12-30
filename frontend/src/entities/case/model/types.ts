import type { AppLocale } from '@/shared/config';
import type { ImageShape } from '@/shared/model';

export type CaseRole = 'built' | 'key' | 'support';

type CaseFormat =
    | 'telegram'
    | 'event'
    | 'landing'
    | 'corporate'
    | 'careers'
    | 'product'
    | 'shop'
    | 'portfolio'
    | 'institution'
    | 'school'
    | 'catalogue';

type CaseImage = Omit<ImageShape, 'alt'> & { alt: Record<AppLocale, string> };

export type ICase = {
    slug: string;
    title: Record<AppLocale, string>;
    metaDescription: Record<AppLocale, string>;
    teaser: Record<AppLocale, string>;
    description: Record<AppLocale, string[]>;
    role: CaseRole;
    formats: [CaseFormat, ...CaseFormat[]];
    tags: string[];
    liveUrl?: string;
    featured?: boolean;
    image?: CaseImage;
    gallery?: CaseImage[];
    hasLandingPage?: boolean;
    icon?: ImageShape;
};

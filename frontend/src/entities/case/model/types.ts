import type { AppLocale } from '@/shared/config';
import type { ImageShape } from '@/shared/model';

export type CaseRole = 'built' | 'key' | 'support';

type CaseImage = Omit<ImageShape, 'alt'> & { alt: Record<AppLocale, string> };

export type ICase = {
    slug: string;
    title: Record<AppLocale, string>;
    metaDescription: Record<AppLocale, string>;
    teaser: Record<AppLocale, string>;
    description: Record<AppLocale, string[]>;
    role: CaseRole;
    tags: string[];
    liveUrl?: string;
    featured?: boolean;
    image?: CaseImage;
    gallery?: CaseImage[];
    icon?: ImageShape;
};

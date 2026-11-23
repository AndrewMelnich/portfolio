import type { AppLocale } from './i18n';

export type NavItemId = 'home' | 'about' | 'work' | 'contact';

export type NavItem = {
    id: NavItemId;
    href: string;
    label: string;
};

export const NAV_HASH_IDS = ['about', 'work', 'contact'] as const;

export const SECTION_SPY_ORDER = ['work', 'about', 'contact'] as const;

const LABELS: Record<NavItemId, Record<AppLocale, string>> = {
    home: { ru: 'Главная', en: 'Home' },
    about: { ru: 'Обо мне', en: 'About' },
    work: { ru: 'Кейсы', en: 'Cases' },
    contact: { ru: 'Контакт', en: 'Contact' },
};

export function getNavItems(locale: AppLocale, homeHref: string): NavItem[] {
    return [
        { id: 'home', href: homeHref, label: LABELS.home[locale] },
        { id: 'about', href: `${homeHref}#about`, label: LABELS.about[locale] },
        { id: 'work', href: `${homeHref}#work`, label: LABELS.work[locale] },
        { id: 'contact', href: `${homeHref}#contact`, label: LABELS.contact[locale] },
    ];
}

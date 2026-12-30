import type { AppLocale } from './i18n';

export const PROFILE_NAME = { ru: 'Андрей Мельниченко', en: 'Andrew Melnichenko' };
export const CONTACT_EMAIL = 'andrew.melnich@yandex.ru';

const profileCopy = {
    ru: {
        name: PROFILE_NAME.ru,
        alternateName: PROFILE_NAME.en,
        jobTitle: 'Fullstack-разработчик',
        frontendTitle: 'Фронтенд-разработчик',
        description: `Я ${PROFILE_NAME.ru}, fullstack-разработчик. С 2021 года создаю сайты и веб-приложения. В дизайн-студии Chipsa занимаюсь фронтендом, а в своих проектах пишу ещё и бэкенд. Люблю создавать анимации и интерактивные интерфейсы. В проектах для бизнеса они помогают показать продукт в действии, а в личных дают свободу экспериментировать с графикой и движением.`,
        animationSkill: 'CSS/JS-анимации',
        layoutSkill: 'Адаптивная вёрстка',
    },
    en: {
        name: PROFILE_NAME.en,
        alternateName: PROFILE_NAME.ru,
        jobTitle: 'Full-stack developer',
        frontendTitle: 'Frontend developer',
        description: `I’m ${PROFILE_NAME.en}, a full-stack developer. I’ve been building websites and web apps since 2021. I focus on frontend development at Chipsa design studio and build the backend for my own projects too. I love creating animations and interactive interfaces. I use them to show clients’ products in action and experiment with graphics and motion in my own work.`,
        animationSkill: 'CSS/JS animation',
        layoutSkill: 'Responsive layout',
    },
};

export function getProfile(locale: AppLocale) {
    const { animationSkill, layoutSkill, ...profile } = profileCopy[locale];

    return {
        ...profile,
        skills: [
            'HTML',
            'CSS',
            'JavaScript',
            'TypeScript',
            'React',
            'Vue',
            'Astro',
            'Laravel',
            'Node.js',
            'PostgreSQL',
            'Python',
            'SQLite',
            'BEM',
            'i18n',
            animationSkill,
            'GSAP',
            'Three.js',
            'Canvas',
            layoutSkill,
        ],
    };
}

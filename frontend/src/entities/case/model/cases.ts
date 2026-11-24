import type { ICase } from './types';

export const CASES: ICase[] = [
    {
        slug: 'ren',
        title: {
            ru: 'РЭН - Российская энергетическая неделя',
            en: 'Russian Energy Week',
        },
        teaser: {
            ru: 'Сайт международного энергетического форума: деловая программа, выставка, сервисы для участников и информационные разделы.',
            en: 'International energy forum site: business programme, exhibition, participant services and information sections.',
        },
        description: {
            ru: [
                'Реализация внутренних страниц и разделов сайта: выставка, варианты участия, СМИ, новости, сервисы, документы и контакты. Все страницы — с учётом адаптивности и особенностей взаимодействия на разных устройствах.',
                'Совместно с backend — генерация PDF-документов и локализация сайта. Отдельный этап — оптимизация производительности, доступности и доработка интерфейсов.',
            ],
            en: [
                'Built internal pages and sections: exhibition, participation options, media, news, services, documents and contacts. Every page adapted for different devices and interaction patterns.',
                'With backend — PDF generation and site localization. A separate phase covered performance, accessibility and UI polish.',
            ],
        },
        role: 'built',
        tags: ['PHP', 'bitrix', 'javascript', 'scss', 'a11y'],
        featured: true,
        liveUrl: 'https://rusenergyweek.com/',
        image: {
            src: '/static/img/cases/ren/cover.jpg',
            width: 1024,
            height: 612,
            alt: 'Российская энергетическая неделя — главная страница',
        },
        gallery: [
            {
                src: '/static/img/cases/ren/cover.jpg',
                width: 1024,
                height: 612,
                alt: 'Российская энергетическая неделя — главная страница',
            },
            {
                src: '/static/img/cases/ren/gallery-01.jpg',
                width: 1024,
                height: 614,
                alt: 'РЭН — история форума, таймлайн',
            },
            {
                src: '/static/img/cases/ren/gallery-02.jpg',
                width: 1024,
                height: 614,
                alt: 'РЭН — постоянные участники',
            },
            {
                src: '/static/img/cases/ren/gallery-03.jpg',
                width: 1024,
                height: 614,
                alt: 'РЭН — форум и выставка',
            },
            {
                src: '/static/img/cases/ren/gallery-04.jpg',
                width: 1024,
                height: 614,
                alt: 'РЭН — фотобанк мероприятия',
            },
            {
                src: '/static/img/cases/ren/gallery-05.jpg',
                width: 1024,
                height: 614,
                alt: 'РЭН — цифры форума',
            },
            {
                src: '/static/img/cases/ren/gallery-06.jpg',
                width: 1024,
                height: 614,
                alt: 'РЭН — раздел новостей',
            },
        ],
        icon: {
            src: '/static/img/cases/ren/icon.png',
            width: 128,
            height: 128,
            alt: 'Российская энергетическая неделя — favicon',
        },
    },
    {
        slug: 'tnf',
        title: { ru: 'TNF', en: 'TNF' },
        teaser: {
            ru: 'Сайт международного промышленно-энергетического форума: выставка, программа, сервисы участников и интерактивные разделы.',
            en: 'International industrial energy forum site: exhibition, programme, participant services and interactive sections.',
        },
        description: {
            ru: [
                'Подключился к проекту после готовой главной страницы и продолжил разработку сайта. Среди наиболее сложных задач — интерактивная карта выставки и реализация страницы Live с использованием Three.js.',
                'Отдельно — динамический фон на Canvas, генерация PDF и масштабная оптимизация проекта на Next.js. Почти два года сопровождения и развития: доработки функциональности, технические задачи и подготовка сайта к очередным форумам.',
            ],
            en: [
                'Joined after the homepage was already in place and continued building the site. The hardest parts — an interactive exhibition map and the Live page with Three.js.',
                'Also delivered a dynamic Canvas background, PDF generation and a major Next.js performance pass. Nearly two years of support and growth: feature work, technical tasks and getting the site ready for each new forum.',
            ],
        },
        role: 'built',
        tags: ['Next.js', 'Three.js', 'Support'],
        featured: true,
        liveUrl: 'https://oilgasforum.ru/',
        image: {
            src: '/static/img/cases/tnf/cover.jpg',
            width: 1024,
            height: 608,
            alt: 'Международный промышленно-энергетический форум TNF',
        },
        gallery: [
            {
                src: '/static/img/cases/tnf/cover.jpg',
                width: 1024,
                height: 608,
                alt: 'Международный промышленно-энергетический форум TNF',
            },
            {
                src: '/static/img/cases/tnf/gallery-01.jpg',
                width: 1024,
                height: 614,
                alt: 'TNF LIVE — культурная программа',
            },
            {
                src: '/static/img/cases/tnf/gallery-02.jpg',
                width: 1024,
                height: 614,
                alt: 'TNF — ключевые партнеры форума',
            },
            {
                src: '/static/img/cases/tnf/gallery-03.jpg',
                width: 1024,
                height: 614,
                alt: 'TNF — программа форума',
            },
            {
                src: '/static/img/cases/tnf/gallery-04.jpg',
                width: 1024,
                height: 614,
                alt: 'TNF — схема выставки',
            },
            {
                src: '/static/img/cases/tnf/gallery-05.jpg',
                width: 1024,
                height: 614,
                alt: 'TNF LIVE — мероприятия',
            },
            {
                src: '/static/img/cases/tnf/gallery-06.jpg',
                width: 1024,
                height: 614,
                alt: 'TNF — контакты',
            },
        ],
        icon: {
            src: '/static/img/cases/tnf/icon.png',
            width: 128,
            height: 128,
            alt: 'TNF favicon',
        },
    },
    {
        slug: 'vileda',
        title: { ru: 'Vileda Professional', en: 'Vileda Professional' },
        teaser: {
            ru: 'B2B-сайт профессиональных решений для уборки: каталог продукции, системы, сегменты и информационные разделы.',
            en: 'B2B site for professional cleaning solutions: product catalogue, systems, segments and information sections.',
        },
        description: {
            ru: [
                'Получил проект с нестабильной вёрсткой на Pug. Сайт пришлось полностью переработать и интегрировать на PHP, сохранив исходное дизайн-направление. В дальнейшем проект неоднократно проходил через редизайны, которые также реализовывал я.',
                'Главный экран с анимированной секвенцией — одна из наиболее трудоёмких частей: реализацию неоднократно пересматривали и оптимизировали, в последней итерации добавлен интерактивный ползунок управления. Также — новое меню (три итерации), интерактивный переключатель на контактах, плавные анимации, работа над производительностью и микроразметкой.',
            ],
            en: [
                'Took over a project with unstable Pug markup. Had to fully rework the site and integrate it into PHP while keeping the original design direction. Later redesigns — also shipped by me — came more than once.',
                'The hero with an animated sequence was one of the heaviest parts: rebuilt and optimised several times, with an interactive scrub slider in the latest iteration. Also a new menu (three iterations), an interactive contacts switcher, smooth motion, plus performance and structured data work.',
            ],
        },
        role: 'built',
        tags: ['PHP', 'Pug', 'Microdata', 'Support', 'Redesign'],
        liveUrl: 'https://vileda-prof.ru',
        featured: true,
        image: {
            src: '/static/img/cases/vileda/cover.jpg',
            width: 1024,
            height: 611,
            alt: 'Vileda Professional — главная страница сайта',
        },
        icon: {
            src: '/static/img/cases/vileda/icon.png',
            width: 128,
            height: 128,
            alt: 'Vileda Professional favicon',
        },
    },
    {
        slug: 'chillbase',
        title: { ru: 'Chillbase', en: 'Chillbase' },
        teaser: {
            ru: 'Техническое сопровождение продуктового сайта.',
            en: 'Technical support for a product site.',
        },
        description: {
            ru: [
                'В рамках сопровождения Chillbase я занимался поддержкой действующего сайта и развитием его интерфейса. Основная работа включала поиск и исправление ошибок, доработку существующих компонентов и улучшение уже реализованных решений.',
                'Особое внимание уделял корректной работе интерфейса и устранению возникающих проблем без необходимости масштабных изменений архитектуры проекта. Такой подход позволял поддерживать стабильную работу сайта и постепенно улучшать пользовательский опыт.',
            ],
            en: [
                'While supporting Chillbase I kept the live site running and evolved its UI. The main work was finding and fixing bugs, refining existing components and improving solutions already in place.',
                'I focused on keeping the interface solid and clearing issues without large architecture changes. That kept the site stable while steadily improving the experience.',
            ],
        },
        role: 'support',
        tags: ['product', 'Support'],
        liveUrl: 'https://chillbase.net/',
        image: {
            src: '/static/img/cases/chillbase/cover.jpg',
            width: 1024,
            height: 611,
            alt: 'Chillbase — главная страница сайта',
        },
        icon: {
            src: '/static/img/cases/chillbase/icon.png',
            width: 128,
            height: 128,
            alt: 'Chillbase favicon',
        },
    },
    {
        slug: 'chipsa',
        title: { ru: 'Chipsa', en: 'Chipsa' },
        teaser: {
            ru: 'Сайт агентства Chipsa — правки своего рабочего дома.',
            en: "Chipsa agency site — updates to the studio's own home.",
        },
        description: {
            ru: [
                'Сайт дизайн-студии Chipsa, где я работаю.',
                'Поддержка и правки интерфейса: как у клиента, только свой продукт студии.',
            ],
            en: [
                'Site for Chipsa design studio, where I work.',
                "UI support and fixes — same bar as client work, on the studio's own product.",
            ],
        },
        role: 'support',
        tags: ['agency'],
        liveUrl: 'https://chipsa.ru/',
        image: {
            src: '/static/img/cases/chipsa/cover.jpg',
            width: 1024,
            height: 585,
            alt: 'Chipsa — главная страница сайта',
        },
        icon: {
            src: '/static/img/cases/chipsa/icon.png',
            width: 128,
            height: 128,
            alt: 'Chipsa favicon',
        },
    },
    {
        slug: 'vki',
        title: { ru: 'VKI', en: 'VKI' },
        teaser: {
            ru: 'Редизайн и доработка корпоративного сайта.',
            en: 'Corporate site redesign and refinement.',
        },
        description: {
            ru: [
                'В рамках проекта я занимался обновлением отдельных разделов существующего корпоративного сайта VKI. Работа включала переработку выпадающего меню продукции, страниц каталога и детальных страниц товаров, а также раздела с отзывами.',
                'Все изменения выполнялись по готовым дизайн-макетам с учётом существующей структуры сайта. Основной акцент был сделан на точном соответствии макетам и аккуратной интеграции новых решений в действующий интерфейс.',
            ],
            en: [
                'I updated selected sections of the existing VKI corporate site. The work covered a reworked product dropdown, catalogue and product detail pages, plus the reviews section.',
                'Everything followed finished design mockups within the existing site structure. The focus was pixel fidelity to the mockups and clean integration into the live interface.',
            ],
        },
        role: 'key',
        tags: ['Support', 'Redesign'],
        liveUrl: 'https://vk-ing.ru/',
        image: {
            src: '/static/img/cases/vki/cover.jpg',
            width: 1024,
            height: 587,
            alt: 'VKI — главная страница сайта',
        },
        gallery: [
            {
                src: '/static/img/cases/vki/cover.jpg',
                width: 1024,
                height: 587,
                alt: 'VKI — главная страница сайта',
            },
            {
                src: '/static/img/cases/vki/gallery-01.jpg',
                width: 1024,
                height: 548,
                alt: 'VKI — меню продукции',
            },
            {
                src: '/static/img/cases/vki/gallery-02.jpg',
                width: 1024,
                height: 621,
                alt: 'VKI — каталог с фильтрами',
            },
            {
                src: '/static/img/cases/vki/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: 'VKI — карточка товара',
            },
            {
                src: '/static/img/cases/vki/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: 'VKI — характеристики товара',
            },
            {
                src: '/static/img/cases/vki/gallery-05.jpg',
                width: 1024,
                height: 613,
                alt: 'VKI — проект поставки',
            },
            {
                src: '/static/img/cases/vki/gallery-06.jpg',
                width: 1024,
                height: 613,
                alt: 'VKI — доставка и оплата',
            },
        ],
        icon: {
            src: '/static/img/cases/vki/icon.png',
            width: 128,
            height: 128,
            alt: 'VKI favicon',
        },
    },

    {
        slug: 'composit',
        title: { ru: 'Composit', en: 'Composit' },
        teaser: {
            ru: 'Развитие сайта от интерактивной карты до полноценного P2P-магазина.',
            en: 'Grew the site from an interactive map into a full P2P store.',
        },
        description: {
            ru: [
                'Работа над Composit началась с разработки сложной интерактивной карты на Яндекс.Картах. Изначально проект представлял собой одностраничный сайт, полностью реализованный на вёрстке. Основной задачей стала разработка карты с большим количеством данных и интерактивных элементов, которые заполнялись вручную.',
                'По мере развития проекта я расширял его структуру, добавляя новые страницы и разделы: упаковку, контакты и другие направления компании. Постепенно сайт трансформировался в полноценный P2P-магазин.',
                'В рамках дальнейшей работы я занимался развитием каталога, реализацией карточек товаров, сложной структуры категорий и фильтрации, а также функциональности создания и оформления заказов.',
                'В результате первоначальный одностраничный сайт превратился в масштабный проект с развитой структурой и функциональностью интернет-магазина.',
            ],
            en: [
                'Work on Composit started with a complex interactive Yandex Maps build. At first it was a single-page site built entirely in markup. The main task was a map with a large volume of data and interactive elements, filled in by hand.',
                'As the project grew, I expanded its structure with new pages and sections: packaging, contacts and other company areas. Gradually the site became a full P2P store.',
                'Later work covered the catalogue, product cards, a deep category and filter structure, plus order creation and checkout.',
                'In the end the original one-pager became a large project with a mature e-commerce structure and feature set.',
            ],
        },
        role: 'key',
        tags: ['Yandex Maps', 'P2P', 'Support', 'PHP', 'Laravel', 'Redesign'],
        liveUrl: 'https://kompozit.online',
        image: {
            src: '/static/img/cases/composit/cover.jpg',
            width: 1024,
            height: 611,
            alt: 'Composit — главная страница сайта',
        },
        gallery: [
            {
                src: '/static/img/cases/composit/cover.jpg',
                width: 1024,
                height: 611,
                alt: 'Composit — главная страница сайта',
            },
            {
                src: '/static/img/cases/composit/gallery-01.jpg',
                width: 1024,
                height: 609,
                alt: 'Composit — экран загрузки',
            },
            {
                src: '/static/img/cases/composit/gallery-02.jpg',
                width: 1024,
                height: 609,
                alt: 'Composit — вдохновение',
            },
            {
                src: '/static/img/cases/composit/gallery-03.jpg',
                width: 1024,
                height: 609,
                alt: 'Composit — каталог с фильтром',
            },
            {
                src: '/static/img/cases/composit/gallery-04.jpg',
                width: 1024,
                height: 609,
                alt: 'Composit — карточка товара',
            },
            {
                src: '/static/img/cases/composit/gallery-05.jpg',
                width: 1024,
                height: 609,
                alt: 'Composit — оформление заказа',
            },
        ],
        icon: {
            src: '/static/img/cases/composit/icon.png',
            width: 128,
            height: 128,
            alt: 'Composit favicon',
        },
    },
    {
        slug: 'zagranitsa',
        title: { ru: 'Заграница', en: 'Zagranitsa' },
        teaser: {
            ru: 'Медиа «Заграница» — поддержка страниц и вёрстки.',
            en: 'Zagranitsa media — page and layout support.',
        },
        description: {
            ru: [
                'Контентный медиа-сайт с регулярными публикациями.',
                'Поддержка вёрстки и отдельных страниц под новые материалы.',
            ],
            en: ['Content media site with regular publications.', 'Layout and page support as new materials go live.'],
        },
        role: 'support',
        tags: ['media', 'content'],
        liveUrl: 'https://zagranitsa.pro/',
        image: {
            src: '/static/img/cases/zagranitsa/cover.jpg',
            width: 1024,
            height: 611,
            alt: 'Заграница — главная страница сайта',
        },
        icon: {
            src: '/static/img/cases/zagranitsa/icon.png',
            width: 128,
            height: 128,
            alt: 'Zagranitsa favicon',
        },
    },
    {
        slug: 'artlife',
        title: { ru: 'Artlife', en: 'Artlife' },
        teaser: {
            ru: 'Комплексный редизайн корпоративного сайта.',
            en: 'Full corporate site redesign.',
        },
        description: {
            ru: [
                'В рамках проекта я выполнил полный редизайн корпоративного сайта биотехнологического направления Artlife. Работа охватила все основные разделы и типы страниц: главную страницу, каталог, детальные страницы и текстовые разделы.',
                'Основное внимание уделялось обновлению визуальной концепции, проработке структуры страниц и пользовательских интерфейсов. При редизайне важно было сохранить целостность сайта, обеспечить единый подход к оформлению разных разделов и сделать взаимодействие с контентом более последовательным и удобным.',
                'В результате все страницы проекта получили обновлённый дизайн, объединённый общей визуальной системой.',
            ],
            en: [
                'I delivered a full redesign of the Artlife biotech corporate site. The work covered every major section and page type: homepage, catalogue, detail pages and text sections.',
                'Focus was on refreshing the visual concept, page structure and UI. The redesign had to keep the site coherent, apply one look across sections and make content interaction more consistent and usable.',
                'In the end every page shipped with an updated design under a shared visual system.',
            ],
        },
        role: 'key',
        tags: ['Support', 'Redesign'],
        liveUrl: 'https://biotech.artlife.ru/',
        image: {
            src: '/static/img/cases/artlife/cover.jpg',
            width: 1024,
            height: 611,
            alt: 'Artlife — главная страница сайта',
        },
        gallery: [
            {
                src: '/static/img/cases/artlife/cover.jpg',
                width: 1024,
                height: 611,
                alt: 'Artlife — главная страница сайта',
            },
            {
                src: '/static/img/cases/artlife/gallery-01.jpg',
                width: 1024,
                height: 613,
                alt: 'Artlife — каталог сырья',
            },
            {
                src: '/static/img/cases/artlife/gallery-02.jpg',
                width: 1024,
                height: 613,
                alt: 'Artlife — фильтры сырья',
            },
            {
                src: '/static/img/cases/artlife/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: 'Artlife — карточка сырья',
            },
            {
                src: '/static/img/cases/artlife/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: 'Artlife — производство',
            },
            {
                src: '/static/img/cases/artlife/gallery-05.jpg',
                width: 1024,
                height: 613,
                alt: 'Artlife — статьи',
            },
        ],
        icon: {
            src: '/static/img/cases/artlife/icon.png',
            width: 128,
            height: 128,
            alt: 'Artlife favicon',
        },
    },
    {
        slug: 'october',
        title: { ru: 'КДЦ Октябрь', en: 'KDC October' },
        teaser: {
            ru: 'Культурный центр: афиша, билеты, сервисы — поддержка UI.',
            en: 'Cultural center — programme, tickets, services; UI support.',
        },
        description: {
            ru: [
                'Сайт КДЦ с афишей, билетами и сервисами для посетителей.',
                'Поддержка фронта: правки сценариев афиши и связанных экранов.',
            ],
            en: [
                'Cultural center site with programme, tickets, and visitor services.',
                'Frontend support: programme flows and related screen updates.',
            ],
        },
        role: 'support',
        tags: ['culture', 'events'],
        liveUrl: 'https://kdc-hm.ru/',
        image: {
            src: '/static/img/cases/october/cover.jpg',
            width: 1024,
            height: 611,
            alt: 'КДЦ Октябрь — главная страница сайта',
        },
        icon: {
            src: '/static/img/cases/october/icon.png',
            width: 128,
            height: 128,
            alt: 'КДЦ Октябрь favicon',
        },
    },
    {
        slug: 'dvizh',
        title: { ru: 'Dvizh Online School', en: 'Dvizh Online School' },
        teaser: {
            ru: 'Поддержка и развитие образовательного сайта.',
            en: 'Support and growth of an education site.',
        },
        description: {
            ru: [
                'На протяжении двух лет я занимался сопровождением сайта онлайн-школы «Движение». Работа включала доработку существующего функционала, обновление отдельных компонентов интерфейса и адаптацию сайта под новые задачи школы.',
                'Отдельное внимание уделял развитию главной страницы и раздела курсов: обновлял их структуру и интерфейс, вносил изменения в формы записи и дорабатывал существующие элементы по мере запуска новых образовательных программ.',
            ],
            en: [
                'For two years I supported the Dvizhenie online school site. The work covered refining existing features, updating UI components and adapting the site to new school needs.',
                'I paid special attention to the homepage and courses section: updated their structure and interface, changed signup forms and refined existing elements as new programmes launched.',
            ],
        },
        role: 'key',
        tags: ['education', 'forms', 'Support'],
        liveUrl: 'https://dvizhenie.school',
        image: {
            src: '/static/img/cases/dvizh/cover.jpg',
            width: 1024,
            height: 611,
            alt: 'Dvizh Online School — главная страница сайта',
        },
        gallery: [
            {
                src: '/static/img/cases/dvizh/cover.jpg',
                width: 1024,
                height: 611,
                alt: 'Dvizh Online School — главная страница сайта',
            },
            {
                src: '/static/img/cases/dvizh/gallery-01.jpg',
                width: 1024,
                height: 613,
                alt: 'Школа Движение — непрерывное обучение',
            },
            {
                src: '/static/img/cases/dvizh/gallery-02.jpg',
                width: 1024,
                height: 613,
                alt: 'Школа Движение — образовательная лицензия',
            },
            {
                src: '/static/img/cases/dvizh/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: 'Школа Движение — каталог курсов',
            },
            {
                src: '/static/img/cases/dvizh/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: 'Школа Движение — пакет курсов',
            },
            {
                src: '/static/img/cases/dvizh/gallery-05.jpg',
                width: 1024,
                height: 613,
                alt: 'Школа Движение — тарифы',
            },
        ],
        icon: {
            src: '/static/img/cases/dvizh/icon.png',
            width: 128,
            height: 128,
            alt: 'Dvizh Online School favicon',
        },
    },
    {
        slug: 'eldis',
        title: { ru: 'Eldis', en: 'Eldis' },
        teaser: {
            ru: 'Редизайн страниц и техническая доработка сайта.',
            en: 'Page redesign and technical site updates.',
        },
        description: {
            ru: [
                'В рамках работы над корпоративным сайтом Eldis я выполнил редизайн главной страницы и страницы «Решения», обновив их визуальную подачу и структуру интерфейса.',
                'Помимо работы с дизайном, занимался техническими доработками проекта: интегрировал Яндекс SmartCaptcha и подключил Яндекс Метрику непосредственно в код сайта. Также настроил составные цели для отслеживания ключевых действий пользователей и более точного анализа взаимодействия с сайтом.',
            ],
            en: [
                'On the Eldis corporate site I redesigned the homepage and the Solutions page, refreshing their look and interface structure.',
                'Beyond design, I handled technical work: integrated Yandex SmartCaptcha and wired Yandex Metrica into the site code. I also set up composite goals to track key user actions and get a clearer picture of how people use the site.',
            ],
        },
        role: 'key',
        tags: ['Support', 'Redesign'],
        liveUrl: 'https://eldis24.ru',
        image: {
            src: '/static/img/cases/eldis/cover.jpg',
            width: 1440,
            height: 900,
            alt: 'Eldis — главная страница сайта',
        },
        gallery: [
            {
                src: '/static/img/cases/eldis/cover.jpg',
                width: 1440,
                height: 900,
                alt: 'Eldis — главная страница сайта',
            },
            {
                src: '/static/img/cases/eldis/gallery-01.jpg',
                width: 1024,
                height: 613,
                alt: 'Eldis — элдис в цифрах',
            },
            {
                src: '/static/img/cases/eldis/gallery-02.jpg',
                width: 1024,
                height: 613,
                alt: 'Eldis — страница решений',
            },
            {
                src: '/static/img/cases/eldis/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: 'Eldis — новости и статьи',
            },
            {
                src: '/static/img/cases/eldis/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: 'Eldis — вход в личный кабинет',
            },
        ],
        icon: {
            src: '/static/img/cases/eldis/icon.png',
            width: 128,
            height: 128,
            alt: 'Eldis favicon',
        },
    },
    {
        slug: 'gtenergo',
        title: { ru: 'GT Energo', en: 'GT Energo' },
        teaser: {
            ru: 'Корпоративный сайт энергокомпании — сопровождение интерфейса.',
            en: 'Energy company corporate site — ongoing UI support.',
        },
        description: {
            ru: [
                'Корпоративный сайт GT Energo в энергетике.',
                'Поддержка и точечные правки интерфейса по мере задач от команды.',
            ],
            en: [
                'GT Energo corporate site in the energy sector.',
                "Support and focused UI fixes as the team's tasks come in.",
            ],
        },
        role: 'support',
        tags: ['energy'],
        liveUrl: 'https://www.gtenergo.ru',
        image: {
            src: '/static/img/cases/gtenergo/cover.jpg',
            width: 1024,
            height: 611,
            alt: 'GT Energo — главная страница сайта',
        },
        icon: {
            src: '/static/img/cases/gtenergo/icon.png',
            width: 128,
            height: 128,
            alt: 'GT Energo favicon',
        },
    },

    {
        slug: 'daigo',
        title: { ru: 'Daigo', en: 'Daigo' },
        teaser: {
            ru: 'Контентный Daigo — правки блоков и вёрстки.',
            en: 'Daigo content project — block and layout updates.',
        },
        description: {
            ru: [
                'Контентный проект с набором типовых блоков.',
                'Правки вёрстки и блоков по мере обновления материалов.',
            ],
            en: [
                'Content project built from a set of recurring blocks.',
                'Layout and block updates as materials change.',
            ],
        },
        role: 'support',
        tags: ['media', 'content', 'Support', 'Redesign'],
        liveUrl: 'https://daigo.chipsa.design',
        image: {
            src: '/static/img/cases/daigo/cover.jpg',
            width: 1024,
            height: 611,
            alt: 'Daigo — главная страница сайта',
        },
        icon: {
            src: '/static/img/cases/daigo/icon.png',
            width: 128,
            height: 128,
            alt: 'Daigo favicon',
        },
    },
];

export const getCaseBySlug = (slug: string): ICase | undefined => CASES.find((item) => item.slug === slug);

export const FEATURED_CASES = CASES.filter((item) => item.featured);

export const BUILT_CASES = CASES.filter((item) => item.role === 'built');

const KEY_CASE_SLUGS = ['composit', 'vki', 'eldis', 'artlife', 'dvizh'] as const;

export const KEY_CASES = KEY_CASE_SLUGS.map((slug) => CASES.find((item) => item.slug === slug)!);

export const SUPPORT_CASES = CASES.filter((item) => item.role === 'support');

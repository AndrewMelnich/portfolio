import type { ICase } from './types';

export const CASES: ICase[] = [
    {
        slug: 'soma',
        title: { ru: 'SOMA', en: 'SOMA' },
        metaDescription: {
            ru: 'Fullstack-разработка SOMA, мини-приложения для Telegram с личным и общим календарём. Интерфейс на JavaScript, сервер на Node.js, данные в PostgreSQL.',
            en: 'Full-stack development of SOMA, a Telegram Mini App with private and shared calendars. I built the interface in JavaScript and the backend with Node.js and PostgreSQL.',
        },
        teaser: {
            ru: 'Приватный календарь близости.',
            en: 'A private intimacy calendar.',
        },
        description: {
            ru: [
                'Для SOMA я разработал интерфейс на JavaScript и серверную часть на Node.js с базой данных PostgreSQL. В личном календаре можно делать отметки, смотреть статистику и защищать записи PIN-кодом.',
                'Для пары реализовал приглашения и общий календарь. Пользователи сами выбирают, какими записями делиться.',
            ],
            en: [
                'I built the SOMA interface in JavaScript and the backend with Node.js and PostgreSQL. Users can log activity in a private calendar, review their stats and protect entries with a PIN.',
                'Added partner invitations and a shared calendar. Each person can choose which entries to share.',
            ],
        },
        role: 'built',
        formats: ['telegram'],
        tags: ['Fullstack', 'SCSS', 'JavaScript', 'Node.js', 'PostgreSQL', 'Built with my wife'],
        liveUrl: 'https://t.me/soma_calendar_bot?startapp',
        image: {
            src: '/static/img/cases/soma/cover.jpg',
            width: 1024,
            height: 612,
            alt: {
                ru: 'Логотип, календарь и статистика SOMA',
                en: 'SOMA logo, calendar and analytics',
            },
        },
        gallery: [
            {
                src: '/static/img/cases/soma/cover.jpg',
                width: 1024,
                height: 612,
                alt: {
                    ru: 'Логотип, календарь и статистика SOMA',
                    en: 'SOMA logo, calendar and analytics',
                },
            },
            {
                src: '/static/img/cases/soma/gallery-01.jpg',
                width: 1024,
                height: 612,
                alt: { ru: 'Общий календарь SOMA', en: 'SOMA shared calendar' },
            },
            {
                src: '/static/img/cases/soma/gallery-02.jpg',
                width: 1024,
                height: 612,
                alt: {
                    ru: 'Статистика активности в SOMA',
                    en: 'SOMA activity analytics',
                },
            },
            {
                src: '/static/img/cases/soma/gallery-03.jpg',
                width: 1024,
                height: 612,
                alt: {
                    ru: 'Серии в общем календаре SOMA',
                    en: 'Streaks in the SOMA shared calendar',
                },
            },
            {
                src: '/static/img/cases/soma/gallery-04.jpg',
                width: 1024,
                height: 612,
                alt: {
                    ru: 'Статистика за месяц по видам активности',
                    en: 'Monthly breakdown by activity type',
                },
            },
            {
                src: '/static/img/cases/soma/gallery-05.jpg',
                width: 1024,
                height: 612,
                alt: {
                    ru: 'Коллекция наград для двоих',
                    en: 'Shared rewards collection',
                },
            },
            {
                src: '/static/img/cases/soma/gallery-06.jpg',
                width: 1024,
                height: 612,
                alt: {
                    ru: 'Настройки приватности, PIN-код и биометрия',
                    en: 'Privacy settings, PIN and biometrics',
                },
            },
        ],
        icon: {
            src: '/static/img/cases/soma/icon.png',
            width: 128,
            height: 128,
            alt: 'SOMA',
        },
    },
    {
        slug: 'trenlog',
        title: { ru: 'Тренлог', en: 'Trenlog' },
        metaDescription: {
            ru: 'Fullstack-разработка Тренлога, дневника тренировок в Telegram. Как я создал интерфейс, календарь, шаблоны тренировок и бэкенд на Python с SQLite.',
            en: 'Full-stack development of Trenlog, a Telegram workout journal. I built the workout calendar, reusable templates and a Python backend with SQLite.',
        },
        teaser: {
            ru: 'Дневник тренировок в Telegram. Планирование занятий, записи упражнений и отслеживание прогресса.',
            en: 'A workout journal inside Telegram for planning sessions, logging exercises and tracking progress.',
        },
        description: {
            ru: [
                'Для Тренлога я разработал интерфейс и серверную часть на Python с базой данных SQLite. В дневнике можно запланировать тренировку на дату, сохранить подходы и повторить занятие из шаблона.',
                'Добавил календарь, историю и статистику прогресса. У каждого пользователя свой дневник, который открывается через Telegram.',
            ],
            en: [
                'I built the Trenlog interface and its Python backend with SQLite. Users can schedule workouts, log sets and repeat sessions from a template.',
                'Added a calendar, workout history and progress stats. Each user opens their own journal through Telegram.',
            ],
        },
        role: 'built',
        formats: ['telegram'],
        tags: ['Fullstack', 'SCSS', 'Python', 'SQLite', 'Built with my wife'],
        liveUrl: 'https://t.me/TrenLogTrackBot?startapp',
        image: {
            src: '/static/img/cases/trenlog/cover.jpg',
            width: 1024,
            height: 612,
            alt: {
                ru: 'Логотип, календарь и тренировка в Тренлоге',
                en: 'Trenlog logo, calendar and workout screen',
            },
        },
        gallery: [
            {
                src: '/static/img/cases/trenlog/cover.jpg',
                width: 1024,
                height: 612,
                alt: {
                    ru: 'Логотип, календарь и тренировка в Тренлоге',
                    en: 'Trenlog logo, calendar and workout screen',
                },
            },
            {
                src: '/static/img/cases/trenlog/gallery-01.jpg',
                width: 1024,
                height: 612,
                alt: {
                    ru: 'Календарь тренировок в Тренлоге',
                    en: 'Trenlog workout calendar',
                },
            },
            {
                src: '/static/img/cases/trenlog/gallery-02.jpg',
                width: 1024,
                height: 612,
                alt: {
                    ru: 'Список упражнений текущей тренировки',
                    en: 'Exercise list for the current workout',
                },
            },
            {
                src: '/static/img/cases/trenlog/gallery-03.jpg',
                width: 1024,
                height: 612,
                alt: {
                    ru: 'Раздел тренировок и планы занятий',
                    en: 'Workouts and training plans',
                },
            },
            {
                src: '/static/img/cases/trenlog/gallery-04.jpg',
                width: 1024,
                height: 612,
                alt: {
                    ru: 'Библиотека упражнений по группам мышц',
                    en: 'Exercise library by muscle group',
                },
            },
            {
                src: '/static/img/cases/trenlog/gallery-05.jpg',
                width: 1024,
                height: 612,
                alt: {
                    ru: 'История занятий с возможностью повторить тренировку',
                    en: 'Past sessions with the option to repeat a workout',
                },
            },
            {
                src: '/static/img/cases/trenlog/gallery-06.jpg',
                width: 1024,
                height: 612,
                alt: {
                    ru: 'Сводка прогресса и объём нагрузки',
                    en: 'Progress overview and training volume',
                },
            },
        ],
        icon: {
            src: '/static/img/cases/trenlog/icon.png',
            width: 128,
            height: 128,
            alt: 'Trenlog',
        },
    },
    {
        slug: 'ren',
        metaDescription: {
            ru: 'Для Российской энергетической недели я разработал весь интерфейс сайта, кроме главной страницы. Адаптировал его для разных языков и улучшил доступность.',
            en: 'I built the frontend for every page of the Russian Energy Week website except the homepage, adapted layouts for multiple languages and improved accessibility.',
        },
        title: {
            ru: 'РЭН - Российская энергетическая неделя',
            en: 'Russian Energy Week',
        },
        teaser: {
            ru: 'Разработал весь интерфейс сайта форума, кроме главной страницы.',
            en: 'I built the frontend for every page except the homepage.',
        },
        description: {
            ru: [
                'Одна из сложных задач — адаптация сайта под разные языки и размеры экранов. Я проработал все разделы, от деловой программы и выставки до новостей, материалов для СМИ и сервисов для участников.',
                'Доработал интерфейс для работы с PDF-документами, улучшил доступность сайта и ускорил загрузку страниц.',
            ],
            en: [
                'One challenge was adapting every section to different languages and screen sizes, from the forum programme and exhibition to news, press materials and participant services.',
                'I also refined the interface for working with PDFs, improved accessibility and reduced page load times.',
            ],
        },
        role: 'built',
        formats: ['event'],
        tags: ['Frontend', 'SCSS', 'JavaScript', 'a11y', 'Microdata'],
        featured: true,
        liveUrl: 'https://rusenergyweek.com/',
        image: {
            src: '/static/img/cases/ren/cover.jpg',
            width: 1024,
            height: 612,
            alt: {
                ru: 'Российская энергетическая неделя — главная страница',
                en: 'Russian Energy Week — homepage',
            },
        },
        gallery: [
            {
                src: '/static/img/cases/ren/cover.jpg',
                width: 1024,
                height: 612,
                alt: {
                    ru: 'Российская энергетическая неделя — главная страница',
                    en: 'Russian Energy Week — homepage',
                },
            },
            {
                src: '/static/img/cases/ren/gallery-01.jpg',
                width: 1024,
                height: 614,
                alt: {
                    ru: 'РЭН — история форума, таймлайн',
                    en: 'Russian Energy Week — forum history timeline',
                },
            },
            {
                src: '/static/img/cases/ren/gallery-02.jpg',
                width: 1024,
                height: 614,
                alt: {
                    ru: 'РЭН — постоянные участники',
                    en: 'Russian Energy Week — regular participants',
                },
            },
            {
                src: '/static/img/cases/ren/gallery-03.jpg',
                width: 1024,
                height: 614,
                alt: {
                    ru: 'РЭН — форум и выставка',
                    en: 'Russian Energy Week — forum and exhibition',
                },
            },
            {
                src: '/static/img/cases/ren/gallery-04.jpg',
                width: 1024,
                height: 614,
                alt: {
                    ru: 'РЭН — фотобанк мероприятия',
                    en: 'Russian Energy Week — event photo library',
                },
            },
            {
                src: '/static/img/cases/ren/gallery-05.jpg',
                width: 1024,
                height: 614,
                alt: {
                    ru: 'РЭН — цифры форума',
                    en: 'Russian Energy Week — forum statistics',
                },
            },
            {
                src: '/static/img/cases/ren/gallery-06.jpg',
                width: 1024,
                height: 614,
                alt: {
                    ru: 'РЭН — раздел новостей',
                    en: 'Russian Energy Week — news section',
                },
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
        metaDescription: {
            ru: 'Для форума TNF я разработал большую часть страниц сайта и выполнил интеграцию. Самой трудоёмкой задачей стала интерактивная карта выставки.',
            en: 'I built most of the pages on the TNF forum website and handled integration. The interactive exhibition map took the most time.',
        },
        title: { ru: 'TNF', en: 'TNF' },
        teaser: {
            ru: 'Разработал большую часть страниц сайта TNF и выполнил интеграцию.',
            en: 'I built most of the pages on the TNF site and handled integration.',
        },
        description: {
            ru: [
                'Больше всего времени заняла интерактивная карта выставки. Для культурной программы форума я сделал страницу TNF Live на Three.js.',
                'Доработал интерфейс для работы с PDF и оптимизировал фронтенд на Next.js. Почти два года сопровождал сайт и готовил его к каждому новому форуму.',
            ],
            en: [
                'The interactive exhibition map took the most time. I also used Three.js to build TNF Live, the page for the forum’s cultural programme.',
                'I refined the interface for working with PDFs and optimised frontend performance in Next.js. For nearly two years I maintained the UI and prepared it for each new forum.',
            ],
        },
        role: 'built',
        formats: ['event'],
        tags: ['Frontend', 'SCSS', 'Next.js', 'Three.js', 'Microdata', 'Support'],
        featured: true,
        liveUrl: 'https://oilgasforum.ru/',
        image: {
            src: '/static/img/cases/tnf/cover.jpg',
            width: 1024,
            height: 608,
            alt: {
                ru: 'Международный промышленно-энергетический форум TNF',
                en: 'TNF International Industrial and Energy Forum',
            },
        },
        gallery: [
            {
                src: '/static/img/cases/tnf/cover.jpg',
                width: 1024,
                height: 608,
                alt: {
                    ru: 'Международный промышленно-энергетический форум TNF',
                    en: 'TNF International Industrial and Energy Forum',
                },
            },
            {
                src: '/static/img/cases/tnf/gallery-01.jpg',
                width: 1024,
                height: 614,
                alt: {
                    ru: 'TNF LIVE — культурная программа',
                    en: 'TNF LIVE — cultural programme',
                },
            },
            {
                src: '/static/img/cases/tnf/gallery-02.jpg',
                width: 1024,
                height: 614,
                alt: {
                    ru: 'TNF — ключевые партнеры форума',
                    en: 'TNF — key forum partners',
                },
            },
            {
                src: '/static/img/cases/tnf/gallery-03.jpg',
                width: 1024,
                height: 614,
                alt: { ru: 'TNF — программа форума', en: 'TNF — forum programme' },
            },
            {
                src: '/static/img/cases/tnf/gallery-04.jpg',
                width: 1024,
                height: 614,
                alt: { ru: 'TNF — схема выставки', en: 'TNF — exhibition floor plan' },
            },
            {
                src: '/static/img/cases/tnf/gallery-05.jpg',
                width: 1024,
                height: 614,
                alt: { ru: 'TNF LIVE — мероприятия', en: 'TNF LIVE — events' },
            },
            {
                src: '/static/img/cases/tnf/gallery-06.jpg',
                width: 1024,
                height: 614,
                alt: { ru: 'TNF — контакты', en: 'TNF — contacts' },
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
        metaDescription: {
            ru: 'Как я переработал вёрстку Vileda Professional на Pug и добавил ползунок для управления анимацией на главной странице.',
            en: 'How I reworked the Pug templates for Vileda Professional and added a slider to control the homepage animation.',
        },
        title: { ru: 'Vileda Professional', en: 'Vileda Professional' },
        teaser: {
            ru: 'B2B-магазин инвентаря для профессиональной уборки. Обновил меню, страницу контактов и анимацию на главной.',
            en: 'A B2B online store for professional cleaning equipment. I updated the menu, contact page and homepage animation.',
        },
        description: {
            ru: [
                'Когда я подключился к проекту, вёрстка на Pug работала нестабильно. Я переработал шаблоны страниц, сохранив исходный дизайн. Позже несколько раз обновлял интерфейс по новым макетам.',
                'Главный экран с анимированной секвенцией — одна из наиболее трудоёмких частей: реализацию неоднократно пересматривали и оптимизировали, в последней итерации добавлен интерактивный ползунок управления. Также — новое меню (три итерации), интерактивный переключатель на контактах, плавные анимации, работа над производительностью и микроразметкой.',
            ],
            en: [
                'When I joined the project, the page layouts were unstable. I rebuilt the Pug templates to match the original design and later implemented several rounds of redesigns.',
                'The hero with an animated sequence was one of the heaviest parts: rebuilt and optimised several times, with an interactive scrub slider in the latest iteration. Also a new menu (three iterations), an interactive contacts switcher, smooth motion, plus performance and structured data work.',
            ],
        },
        role: 'built',
        formats: ['shop'],
        tags: ['B2B', 'Frontend', 'SCSS', 'JavaScript', 'Pug', 'Microdata', 'Support', 'Redesign'],
        liveUrl: 'https://vileda-prof.ru',
        featured: true,
        image: {
            src: '/static/img/cases/vileda/cover.jpg',
            width: 1024,
            height: 611,
            alt: {
                ru: 'Vileda Professional — главная страница сайта',
                en: 'Vileda Professional — homepage',
            },
        },
        gallery: [
            {
                src: '/static/img/cases/vileda/cover.jpg',
                width: 1024,
                height: 611,
                alt: {
                    ru: 'Vileda Professional — главная страница сайта',
                    en: 'Vileda Professional — homepage',
                },
            },

            {
                src: '/static/img/cases/vileda/gallery-01.jpg',
                width: 1024,
                height: 611,
                alt: {
                    ru: 'Анонс салфетки МикроГрид',
                    en: 'MicroGrid cloth announcement',
                },
            },
            {
                src: '/static/img/cases/vileda/gallery-02.jpg',
                width: 1024,
                height: 611,
                alt: {
                    ru: 'Главный экран с ползунком управления анимацией',
                    en: 'Homepage with an animation slider',
                },
            },
            {
                src: '/static/img/cases/vileda/gallery-03.jpg',
                width: 1024,
                height: 611,
                alt: { ru: 'Меню каталога продукции', en: 'Product catalogue menu' },
            },
            {
                src: '/static/img/cases/vileda/gallery-04.jpg',
                width: 1024,
                height: 611,
                alt: {
                    ru: 'Система уборки пола Свеп Про',
                    en: 'Swep Pro floor cleaning system',
                },
            },
            {
                src: '/static/img/cases/vileda/gallery-05.jpg',
                width: 1024,
                height: 611,
                alt: {
                    ru: 'Преимущества системы Свеп Про',
                    en: 'Benefits of the Swep Pro system',
                },
            },
            {
                src: '/static/img/cases/vileda/gallery-06.jpg',
                width: 1024,
                height: 611,
                alt: {
                    ru: 'Каталог медицинских изделий с фильтрами',
                    en: 'Medical equipment catalogue with filters',
                },
            },
            {
                src: '/static/img/cases/vileda/gallery-07.jpg',
                width: 1024,
                height: 611,
                alt: {
                    ru: 'Страница «О нас» со зданием Vileda',
                    en: 'About page featuring the Vileda building',
                },
            },
        ],
        icon: {
            src: '/static/img/cases/vileda/icon.png',
            width: 128,
            height: 128,
            alt: 'Vileda Professional favicon',
        },
    },
    {
        slug: 'sibfarm',
        title: { ru: 'Сибфармконтракт', en: 'Sibpharmcontract' },
        metaDescription: {
            ru: 'Сопровождение лендинга «Сибфармконтракт». Как я доработал мобильное меню, форму обратной связи и галерею производства.',
            en: 'Frontend support for the Sibpharmcontract landing page. I improved the mobile menu, contact form and production gallery.',
        },
        teaser: {
            ru: 'Доработал меню, форму связи и галерею на лендинге производителя БАД и косметики.',
            en: 'I updated the mobile menu, contact form and gallery on a manufacturer’s landing page.',
        },
        description: {
            ru: [
                'На одной странице «Сибфармконтракт» показывает, как устроено производство. Здесь можно посмотреть фотографии цехов, изучить сертификаты и задать вопрос о сотрудничестве.',
                'На телефонах меню иногда закрывалось от касания внутри него. Я исправил эту ошибку и убрал смещение шапки при открытии всплывающих окон. В форме «Задать вопрос» поправил оформление полей при автозаполнении и настроил их очистку при закрытии.',
                'Для фотографий ниже первого экрана добавил отложенную загрузку. В галерее настроил длительность анимации, чтобы снимки сменялись плавнее.',
            ],
            en: [
                'Sibpharmcontract presents its manufacturing process on a single page. Visitors can browse photos of the production facilities, review certificates and send a partnership enquiry.',
                'On phones, tapping inside the menu sometimes closed it. I fixed the tap handling and kept the header in place when dialogs opened. I also adjusted the styling of autofilled fields and made the contact form clear when closed.',
                'I added lazy loading for photos below the fold and adjusted the gallery timing for smoother transitions between slides.',
            ],
        },
        role: 'support',
        formats: ['landing'],
        tags: ['Frontend', 'TypeScript', 'SCSS', 'GSAP', 'Support'],
        liveUrl: 'https://sibphcontract.ru/',
        image: {
            src: '/static/img/cases/sibfarm/cover.jpg',
            width: 1024,
            height: 613,
            alt: {
                ru: 'Первый экран лендинга «Сибфармконтракт»',
                en: 'Sibpharmcontract landing page',
            },
        },
        gallery: [
            {
                src: '/static/img/cases/sibfarm/cover.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Первый экран лендинга «Сибфармконтракт»',
                    en: 'Sibpharmcontract landing page',
                },
            },
            {
                src: '/static/img/cases/sibfarm/gallery-01.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Преимущества производства',
                    en: 'Manufacturing capabilities',
                },
            },
            {
                src: '/static/img/cases/sibfarm/gallery-02.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Этапы производства и входной контроль',
                    en: 'Production stages and incoming quality control',
                },
            },
            {
                src: '/static/img/cases/sibfarm/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Галерея производственных помещений',
                    en: 'Production facility photo gallery',
                },
            },
            {
                src: '/static/img/cases/sibfarm/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Окно с информацией о компании',
                    en: 'Company information dialog',
                },
            },
            {
                src: '/static/img/cases/sibfarm/gallery-05.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Форма «Задать вопрос»', en: 'Contact form' },
            },
        ],
        icon: {
            src: '/static/img/cases/sibfarm/icon.png',
            width: 128,
            height: 128,
            alt: 'Sibpharmcontract',
        },
    },
    {
        slug: 'energoline',
        title: { ru: 'Энерголайн', en: 'Energoline' },
        metaDescription: {
            ru: 'Сопровождение сайта «Энерголайн». Как я адаптировал первую версию для телефонов и планшетов, настроил навигацию по разделам и форму связи.',
            en: 'Frontend support for Energoline. I adapted the original site for phones and tablets and updated section navigation, equipment lists and the contact form.',
        },
        teaser: {
            ru: 'Адаптировал сайт поставщика энергетического оборудования для телефонов и планшетов. Добавил мобильное меню и форму связи по кнопке «Написать нам».',
            en: 'I adapted an energy equipment supplier’s website for phones and tablets, added a mobile menu and connected the contact buttons to a form.',
        },
        description: {
            ru: [
                'В первой версии «Энерголайна» направления работы, проекты и контакты компании помещались на одной странице. Я настроил переходы из меню к нужным разделам и сверстал мобильное меню.',
                'У каждого направления есть список оборудования. Я настроил его так, чтобы при выборе новой категории предыдущая сворачивалась. Ко всем кнопкам «Написать нам» подключил всплывающую форму. Теперь посетитель может задать вопрос, оставаясь в том же разделе.',
                'В галерее показана первая версия, над которой я работал. Позже компания вынесла услуги, проекты и новости на отдельные страницы.',
            ],
            en: [
                'The original Energoline website presented services, projects and contact details on one page. I linked the menu to each section and built the mobile navigation.',
                'Each service includes a list of equipment. I set up the list to close the previous category when a visitor opens another one. Every contact button opens a form without taking visitors away from the section they are reading.',
                'The gallery shows the original version I worked on. The company has since moved services, projects and news to separate pages.',
            ],
        },
        role: 'support',
        formats: ['corporate'],
        tags: ['B2B', 'Frontend', 'Astro', 'TypeScript', 'SCSS', 'Support'],
        liveUrl: 'https://nrgoline.ru/',
        image: {
            src: '/static/img/cases/energoline/cover.jpg',
            width: 1024,
            height: 613,
            alt: { ru: 'Первый экран сайта «Энерголайн»', en: 'Energoline homepage' },
        },
        gallery: [
            {
                src: '/static/img/cases/energoline/cover.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Первый экран сайта «Энерголайн»',
                    en: 'Energoline homepage',
                },
            },
            {
                src: '/static/img/cases/energoline/gallery-01.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Раскрытый список бурового оборудования',
                    en: 'Expanded drilling equipment category',
                },
            },
            {
                src: '/static/img/cases/energoline/gallery-02.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Проекты по поставке и ремонту оборудования',
                    en: 'Equipment supply and repair projects',
                },
            },
            {
                src: '/static/img/cases/energoline/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'География работы компании',
                    en: 'Regions served by Energoline',
                },
            },
            {
                src: '/static/img/cases/energoline/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Форма по кнопке «Написать нам»',
                    en: 'Contact form opened from the header',
                },
            },
            {
                src: '/static/img/cases/energoline/gallery-05.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Раздел «Свяжитесь с нами»', en: 'Contact section' },
            },
        ],
        icon: {
            src: '/static/img/cases/energoline/icon.png',
            width: 128,
            height: 128,
            alt: 'Energoline',
        },
    },
    {
        slug: 'bkk',
        title: { ru: 'БКК', en: 'BKK' },
        metaDescription: {
            ru: 'Сопровождение сайта Белгородского консервного комбината. Как я доработал слайдеры, мобильную вёрстку и анимацию на страницах двух брендов.',
            en: 'Frontend support for Belgorod Cannery. I updated product sliders, mobile layouts and animations on the Znak Zaboty and Soyuz Spelykh brand pages.',
        },
        teaser: {
            ru: 'Доработал страницы брендов «Знак заботы» и «Союз спелых» на сайте Белгородского консервного комбината.',
            en: 'I updated two brand pages on the Belgorod Cannery website, Znak Zaboty and Soyuz Spelykh.',
        },
        description: {
            ru: [
                'У каждого бренда на сайте комбината своя страница. На ней можно познакомиться с линейкой продуктов, рассмотреть упаковку и перейти в общий каталог.',
                'Для «Знака заботы» я добавил продукты в слайдер, скорректировал размер банок и поправил вёрстку для горизонтальной ориентации телефона. На странице бренда «Союз спелых» убрал круговую анимацию во втором блоке.',
                'На основном сайте доработал кнопку обратной связи и добавил в контакты ссылки на Яндекс Карты и Google Maps.',
            ],
            en: [
                'Each brand has its own page where visitors can explore the product range, see the packaging and open the full catalogue.',
                'For Znak Zaboty, I added products to the slider, adjusted the size of the cans and fixed the layout on phones in landscape orientation. On the Soyuz Spelykh page, I removed a circular animation from the second section.',
                'I also updated the contact button on the main site and added links to Yandex Maps and Google Maps on the contact page.',
            ],
        },
        role: 'support',
        formats: ['corporate'],
        hasLandingPage: true,
        tags: ['Frontend', 'JavaScript', 'SCSS', 'GSAP', 'Support'],
        liveUrl: 'https://belkk.ru/',
        image: {
            src: '/static/img/cases/bkk/cover.jpg',
            width: 1024,
            height: 613,
            alt: {
                ru: 'Бренд «Знак заботы» на главной странице БКК',
                en: 'Znak Zaboty on the BKK homepage',
            },
        },
        gallery: [
            {
                src: '/static/img/cases/bkk/cover.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Бренд «Знак заботы» на главной странице БКК',
                    en: 'Znak Zaboty on the BKK homepage',
                },
            },
            {
                src: '/static/img/cases/bkk/gallery-01.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Главная страница Белгородского консервного комбината',
                    en: 'Belgorod Cannery homepage',
                },
            },
            {
                src: '/static/img/cases/bkk/gallery-02.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Производственная линия комбината',
                    en: 'Production line at the cannery',
                },
            },
            {
                src: '/static/img/cases/bkk/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Первый экран страницы «Знак заботы»',
                    en: 'Znak Zaboty brand page',
                },
            },
            {
                src: '/static/img/cases/bkk/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Слайдер продуктов без добавления сахара',
                    en: 'Product slider for the no-added-sugar range',
                },
            },
            {
                src: '/static/img/cases/bkk/gallery-05.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Упаковки овощей бренда «Союз спелых»',
                    en: 'Soyuz Spelykh vegetable packaging',
                },
            },
            {
                src: '/static/img/cases/bkk/gallery-06.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Преимущества бренда «Союз спелых»',
                    en: 'Soyuz Spelykh brand benefits',
                },
            },
        ],
        icon: {
            src: '/static/img/cases/bkk/icon.png',
            width: 128,
            height: 128,
            alt: 'BKK',
        },
    },
    {
        slug: 'chillbase',
        metaDescription: {
            ru: 'Как я поддерживал сайт Chillbase, исправлял ошибки интерфейса и дорабатывал компоненты в рамках существующей архитектуры.',
            en: 'Maintaining the Chillbase website, fixing interface bugs and refining components within the existing frontend architecture.',
        },
        title: { ru: 'Chillbase', en: 'Chillbase' },
        teaser: {
            ru: 'Для игровой студии Chillbase доработал карту офисов и раздел о карьере.',
            en: 'I updated the office map and careers section for game studio Chillbase.',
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
        formats: ['careers', 'corporate'],
        tags: ['Frontend', 'SCSS', 'Support'],
        liveUrl: 'https://chillbase.net/',
        image: {
            src: '/static/img/cases/chillbase/cover.jpg',
            width: 1024,
            height: 611,
            alt: {
                ru: 'Chillbase — главная страница сайта',
                en: 'Chillbase — homepage',
            },
        },
        gallery: [
            {
                src: '/static/img/cases/chillbase/cover.jpg',
                width: 1024,
                height: 611,
                alt: {
                    ru: 'Chillbase — главная страница сайта',
                    en: 'Chillbase — homepage',
                },
            },
            {
                src: '/static/img/cases/chillbase/gallery-01.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Chillbase — OneState', en: 'Chillbase — OneState' },
            },
            {
                src: '/static/img/cases/chillbase/gallery-02.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Chillbase — бренд и футер',
                    en: 'Chillbase — branding and footer',
                },
            },
            {
                src: '/static/img/cases/chillbase/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Chillbase — открытые вакансии',
                    en: 'Chillbase — open positions',
                },
            },
            {
                src: '/static/img/cases/chillbase/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Chillbase — карточка вакансии',
                    en: 'Chillbase — job description',
                },
            },
            {
                src: '/static/img/cases/chillbase/gallery-05.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Chillbase — ценности и релокация',
                    en: 'Chillbase — values and relocation',
                },
            },
            {
                src: '/static/img/cases/chillbase/gallery-06.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Chillbase — FAQ найма', en: 'Chillbase — recruitment FAQ' },
            },
            {
                src: '/static/img/cases/chillbase/gallery-07.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Chillbase — новости', en: 'Chillbase — news' },
            },
        ],
        icon: {
            src: '/static/img/cases/chillbase/icon.png',
            width: 128,
            height: 128,
            alt: 'Chillbase favicon',
        },
    },
    {
        slug: 'chipsa',
        metaDescription: {
            ru: 'Поддержка сайта дизайн-студии Chipsa. Как я обновляю структуру страниц, внедряю редизайн блоков и дорабатываю компоненты интерфейса.',
            en: 'Ongoing frontend work for design studio Chipsa, from updating page layouts to implementing redesigned sections and refining existing components.',
        },
        title: { ru: 'Chipsa', en: 'Chipsa' },
        teaser: {
            ru: 'Поддерживаю сайт дизайн-студии. Обновляю вёрстку разделов и дорабатываю интерактивные блоки.',
            en: 'I maintain the design studio’s website, updating page layouts and refining interactive elements.',
        },
        description: {
            ru: [
                'Я поддерживаю фронтенд сайта дизайн-студии Chipsa. По мере появления новых задач внедряю обновлённый дизайн отдельных блоков и дорабатываю поведение компонентов.',
                'Также вношу изменения в структуру и визуальные элементы страниц, улучшаю уже реализованные компоненты и поддерживаю корректную работу существующих решений.',
            ],
            en: [
                'I maintain the frontend of the Chipsa design studio website, implementing redesigned sections and refining how components behave.',
                'I also update page structure and visuals, improve components already in place and keep existing solutions working correctly.',
            ],
        },
        role: 'support',
        formats: ['corporate'],
        tags: ['Frontend', 'SCSS', 'Microdata', 'Support'],
        liveUrl: 'https://chipsa.ru/',
        image: {
            src: '/static/img/cases/chipsa/cover.jpg',
            width: 1024,
            height: 585,
            alt: { ru: 'Chipsa — главная страница сайта', en: 'Chipsa — homepage' },
        },
        gallery: [
            {
                src: '/static/img/cases/chipsa/cover.jpg',
                width: 1024,
                height: 585,
                alt: { ru: 'Chipsa — главная страница сайта', en: 'Chipsa — homepage' },
            },
            {
                src: '/static/img/cases/chipsa/gallery-01.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Chipsa — кейсы', en: 'Chipsa — case studies' },
            },
            {
                src: '/static/img/cases/chipsa/gallery-02.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Chipsa — ключевые клиенты', en: 'Chipsa — key clients' },
            },
            {
                src: '/static/img/cases/chipsa/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Chipsa — награды', en: 'Chipsa — awards' },
            },
            {
                src: '/static/img/cases/chipsa/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Chipsa — наша жизнь', en: 'Chipsa — studio life' },
            },
        ],
        icon: {
            src: '/static/img/cases/chipsa/icon.png',
            width: 128,
            height: 128,
            alt: 'Chipsa favicon',
        },
    },
    {
        slug: 'vki',
        metaDescription: {
            ru: 'Редизайн сайта VKI по готовым макетам. Как я обновил меню продукции, каталог, карточки товаров и раздел с отзывами.',
            en: 'Implementing new designs for VKI within the existing website, from the product menu and catalogue to product pages and customer reviews.',
        },
        title: { ru: 'VKI', en: 'VKI' },
        teaser: {
            ru: 'Переработал меню продукции, каталог, карточки товаров и раздел с отзывами.',
            en: 'I reworked the product menu, catalogue, product pages and reviews.',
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
        formats: ['corporate'],
        tags: ['Frontend', 'SCSS', 'Microdata', 'Support', 'Redesign'],
        liveUrl: 'https://vk-ing.ru/',
        image: {
            src: '/static/img/cases/vki/cover.jpg',
            width: 1024,
            height: 587,
            alt: { ru: 'VKI — главная страница сайта', en: 'VKI — homepage' },
        },
        gallery: [
            {
                src: '/static/img/cases/vki/cover.jpg',
                width: 1024,
                height: 587,
                alt: { ru: 'VKI — главная страница сайта', en: 'VKI — homepage' },
            },
            {
                src: '/static/img/cases/vki/gallery-01.jpg',
                width: 1024,
                height: 548,
                alt: { ru: 'VKI — меню продукции', en: 'VKI — product menu' },
            },
            {
                src: '/static/img/cases/vki/gallery-02.jpg',
                width: 1024,
                height: 621,
                alt: { ru: 'VKI — каталог с фильтрами', en: 'VKI — catalogue filters' },
            },
            {
                src: '/static/img/cases/vki/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'VKI — карточка товара', en: 'VKI — product details' },
            },
            {
                src: '/static/img/cases/vki/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'VKI — характеристики товара',
                    en: 'VKI — product specifications',
                },
            },
            {
                src: '/static/img/cases/vki/gallery-05.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'VKI — проект поставки', en: 'VKI — supply project' },
            },
            {
                src: '/static/img/cases/vki/gallery-06.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'VKI — доставка и оплата',
                    en: 'VKI — delivery and payment',
                },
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
        metaDescription: {
            ru: 'Как одностраничный сайт Composit вырос в B2B-магазин. Разработка интерактивной карты на Яндекс Картах и новых разделов сайта.',
            en: 'How Composit grew from a single page with an interactive Yandex map into a B2B store, with new sections for packaging and contacts.',
        },
        title: { ru: 'Composit', en: 'Composit' },
        teaser: {
            ru: 'Развитие сайта от интерактивной карты до полноценного B2B-магазина.',
            en: 'The evolution of a single page with an interactive map into a B2B store.',
        },
        description: {
            ru: [
                'Работа над Composit началась с разработки сложной интерактивной карты на Яндекс.Картах. Изначально проект представлял собой одностраничный сайт, полностью реализованный на вёрстке. Основной задачей стала разработка карты с большим количеством данных и интерактивных элементов, которые заполнялись вручную.',
                'По мере развития проекта я расширял его структуру, добавляя новые страницы и разделы: упаковку, контакты и другие направления компании. Постепенно сайт трансформировался в полноценный B2B-магазин.',
                'Для каталога я сверстал карточки товаров, реализовал навигацию по вложенным категориям и интерфейс фильтров. Для покупателей разработал формы создания и оформления заказа.',
                'В результате первоначальный одностраничный сайт превратился в масштабный проект с развитой структурой и функциональностью интернет-магазина.',
            ],
            en: [
                'Work on Composit started with a complex interactive Yandex Maps build. At first it was a single-page site built entirely in markup. The main task was a map with a large volume of data and interactive elements, filled in by hand.',
                'As the project grew, I expanded its structure with new pages and sections: packaging, contacts and other company areas. Gradually the site became a full B2B store.',
                'I built product cards, navigation for nested categories and filter controls for the catalogue. I also built the order and checkout forms.',
                'In the end the original one-pager became a large project with a mature e-commerce structure and feature set.',
            ],
        },
        role: 'key',
        formats: ['shop'],
        tags: ['Frontend', 'SCSS', 'JavaScript', 'Yandex Maps', 'B2B', 'Microdata', 'Support', 'Redesign'],
        liveUrl: 'https://kompozit.online',
        image: {
            src: '/static/img/cases/composit/cover.jpg',
            width: 1024,
            height: 611,
            alt: {
                ru: 'Composit — главная страница сайта',
                en: 'Composit — homepage',
            },
        },
        gallery: [
            {
                src: '/static/img/cases/composit/cover.jpg',
                width: 1024,
                height: 611,
                alt: {
                    ru: 'Composit — главная страница сайта',
                    en: 'Composit — homepage',
                },
            },
            {
                src: '/static/img/cases/composit/gallery-01.jpg',
                width: 1024,
                height: 609,
                alt: {
                    ru: 'Composit — экран загрузки',
                    en: 'Composit — loading screen',
                },
            },
            {
                src: '/static/img/cases/composit/gallery-02.jpg',
                width: 1024,
                height: 609,
                alt: { ru: 'Composit — вдохновение', en: 'Composit — inspiration' },
            },
            {
                src: '/static/img/cases/composit/gallery-03.jpg',
                width: 1024,
                height: 609,
                alt: {
                    ru: 'Composit — каталог с фильтром',
                    en: 'Composit — filtered catalogue',
                },
            },
            {
                src: '/static/img/cases/composit/gallery-04.jpg',
                width: 1024,
                height: 609,
                alt: {
                    ru: 'Composit — карточка товара',
                    en: 'Composit — product details',
                },
            },
            {
                src: '/static/img/cases/composit/gallery-05.jpg',
                width: 1024,
                height: 609,
                alt: { ru: 'Composit — оформление заказа', en: 'Composit — checkout' },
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
        metaDescription: {
            ru: 'Сопровождение сайта Zagranitsa. Как я создаю карточки креаторов, обновляю страницы и готовлю видеофрагменты для публикации.',
            en: 'Maintaining the Zagranitsa website, creating profiles for creators, editing page content and cutting videos to fit the site’s timing requirements.',
        },
        title: { ru: 'Заграница', en: 'Zagranitsa' },
        teaser: {
            ru: 'Доработал навигацию по портфолио видеостудии. После просмотра проекта посетитель возвращается к его карточке в списке работ.',
            en: 'I improved navigation in the video studio’s portfolio. When visitors go back, the list scrolls to the project they just viewed.',
        },
        description: {
            ru: [
                'Сайт Zagranitsa полностью реализован на вёрстке. В рамках сопровождения я занимаюсь его регулярным обновлением и поддержанием актуальности контента.',
                'Работа включает ручное наполнение страниц, создание карточек креаторов и подготовку их описаний, а также обработку и нарезку видеоматериалов под заданные тайминги и требования сайта.',
                'Помимо контентной части, я устраняю технические ошибки, дорабатываю существующий функционал и вношу необходимые изменения в интерфейс. Это позволяет поддерживать сайт в актуальном состоянии и оперативно адаптировать его под новые материалы и задачи проекта.',
            ],
            en: [
                'The Zagranitsa site is built entirely in markup. As part of support I keep it updated and the content current.',
                'The work covers manual page filling, creator cards and their descriptions, plus editing and cutting video to the site’s timings and requirements.',
                'Beyond content I fix technical issues, refine existing features and update the UI as needed — so the site stays current and can adapt quickly to new materials and project needs.',
            ],
        },
        role: 'support',
        formats: ['portfolio', 'corporate'],
        tags: ['Frontend', 'SCSS', 'media', 'content', 'Microdata', 'Support'],
        liveUrl: 'https://zagranitsa.pro/',
        image: {
            src: '/static/img/cases/zagranitsa/cover.jpg',
            width: 1024,
            height: 611,
            alt: {
                ru: 'Заграница — главная страница сайта',
                en: 'Zagranitsa — homepage',
            },
        },
        gallery: [
            {
                src: '/static/img/cases/zagranitsa/cover.jpg',
                width: 1024,
                height: 611,
                alt: {
                    ru: 'Заграница — главная страница сайта',
                    en: 'Zagranitsa — homepage',
                },
            },
            {
                src: '/static/img/cases/zagranitsa/gallery-01.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Заграница — работы', en: 'Zagranitsa — projects' },
            },
            {
                src: '/static/img/cases/zagranitsa/gallery-02.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Заграница — видеоплеер', en: 'Zagranitsa — video player' },
            },
            {
                src: '/static/img/cases/zagranitsa/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Заграница — связанные работы',
                    en: 'Zagranitsa — related projects',
                },
            },
            {
                src: '/static/img/cases/zagranitsa/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Заграница — таланты', en: 'Zagranitsa — talent' },
            },
        ],
        icon: {
            src: '/static/img/cases/zagranitsa/icon.png',
            width: 128,
            height: 128,
            alt: 'Zagranitsa favicon',
        },
    },
    {
        slug: 'artlife',
        metaDescription: {
            ru: 'Полный редизайн сайта Artlife. Как я обновил главную страницу, каталог сырья и карточки, сохранив единый стиль во всех разделах.',
            en: 'Implementing the redesign of the Artlife biotechnology website, from the homepage and raw materials catalogue to detail pages and editorial layouts.',
        },
        title: { ru: 'Artlife', en: 'Artlife' },
        teaser: {
            ru: 'По новому дизайну сверстал главную, каталог сырья и карточки товаров для производителей.',
            en: 'I implemented the redesigned homepage, ingredients catalogue and product pages for manufacturers.',
        },
        description: {
            ru: [
                'Я реализовал новый дизайн корпоративного сайта Artlife. Обновил вёрстку главной страницы, каталога сырья, карточек и текстовых разделов.',
                'В каталоге доработал интерфейс фильтров и оформление карточек сырья. Следил за тем, чтобы общие элементы выглядели и работали одинаково во всех разделах.',
            ],
            en: [
                'I implemented the new design for the Artlife corporate website, updating the homepage, raw materials catalogue, detail pages and editorial layouts.',
                'I refined the catalogue filters and raw material cards, keeping shared components consistent across sections.',
            ],
        },
        role: 'key',
        formats: ['corporate'],
        tags: ['Frontend', 'SCSS', 'Microdata', 'Support', 'Redesign'],
        liveUrl: 'https://biotech.artlife.ru/',
        image: {
            src: '/static/img/cases/artlife/cover.jpg',
            width: 1024,
            height: 611,
            alt: { ru: 'Artlife — главная страница сайта', en: 'Artlife — homepage' },
        },
        gallery: [
            {
                src: '/static/img/cases/artlife/cover.jpg',
                width: 1024,
                height: 611,
                alt: {
                    ru: 'Artlife — главная страница сайта',
                    en: 'Artlife — homepage',
                },
            },
            {
                src: '/static/img/cases/artlife/gallery-01.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Artlife — каталог сырья',
                    en: 'Artlife — raw materials catalogue',
                },
            },
            {
                src: '/static/img/cases/artlife/gallery-02.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Artlife — фильтры сырья',
                    en: 'Artlife — raw material filters',
                },
            },
            {
                src: '/static/img/cases/artlife/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Artlife — карточка сырья',
                    en: 'Artlife — raw material details',
                },
            },
            {
                src: '/static/img/cases/artlife/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Artlife — производство', en: 'Artlife — production' },
            },
            {
                src: '/static/img/cases/artlife/gallery-05.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Artlife — статьи', en: 'Artlife — articles' },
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
        metaDescription: {
            ru: 'Развитие сайта КДЦ «Октябрь». Как я дорабатываю пользовательские сценарии, исправляю ошибки и обновляю библиотеки проекта.',
            en: 'Maintaining the October cultural centre website, refining user flows, fixing reported issues and updating libraries to keep components compatible.',
        },
        title: { ru: 'КДЦ Октябрь', en: 'KDC October' },
        teaser: {
            ru: 'Доработал афишу культурного центра. Если у события несколько дат, зритель может выбрать подходящую перед покупкой билета.',
            en: 'I updated the cultural centre’s event listings so visitors can choose a date before buying tickets to an event with multiple performances.',
        },
        description: {
            ru: [
                'В рамках работы над KDC я занимаюсь развитием существующего функционала сайта и реализацией изменений по запросам заказчика и тестировщика.',
                'Работа включает исправление выявленных ошибок, доработку отдельных элементов и пользовательских сценариев, а также обновление используемых библиотек и зависимостей проекта. Это позволяет поддерживать совместимость компонентов, устранять технические недочёты и обеспечивать стабильную работу сайта по мере его развития.',
            ],
            en: [
                'On KDC I grow the existing site features and ship changes requested by the client and QA.',
                'The work covers fixing reported bugs, refining UI elements and user flows, and updating libraries and dependencies — so components stay compatible, technical debt is cleared and the site stays stable as it evolves.',
            ],
        },
        role: 'support',
        formats: ['institution', 'corporate'],
        tags: ['Frontend', 'SCSS', 'JavaScript', 'Support'],
        liveUrl: 'https://kdc-hm.ru/',
        image: {
            src: '/static/img/cases/october/cover.jpg',
            width: 1024,
            height: 611,
            alt: {
                ru: 'КДЦ Октябрь — главная страница сайта',
                en: 'October Cultural Centre — homepage',
            },
        },
        gallery: [
            {
                src: '/static/img/cases/october/cover.jpg',
                width: 1024,
                height: 611,
                alt: {
                    ru: 'КДЦ Октябрь — главная страница сайта',
                    en: 'October Cultural Centre — homepage',
                },
            },
            {
                src: '/static/img/cases/october/gallery-01.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'КДЦ Октябрь — афиша',
                    en: 'October Cultural Centre — event calendar',
                },
            },
            {
                src: '/static/img/cases/october/gallery-02.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'КДЦ Октябрь — пушкинская карта',
                    en: 'October Cultural Centre — Pushkin Card programme',
                },
            },
            {
                src: '/static/img/cases/october/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'КДЦ Октябрь — коллективы',
                    en: 'October Cultural Centre — performing groups',
                },
            },
            {
                src: '/static/img/cases/october/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'КДЦ Октябрь — версия для слабовидящих',
                    en: 'October Cultural Centre — low vision mode',
                },
            },
        ],
        icon: {
            src: '/static/img/cases/october/icon.png',
            width: 128,
            height: 128,
            alt: 'КДЦ Октябрь favicon',
        },
    },
    {
        slug: 'dvizh',
        metaDescription: {
            ru: 'Два года поддержки сайта онлайн-школы «Движение». Как я обновлял главную страницу, каталог курсов и формы записи на новые программы.',
            en: 'Two years of frontend support for Dvizh Online School, adapting its homepage, course catalogue and enrolment forms to new programmes.',
        },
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
        formats: ['school'],
        hasLandingPage: true,
        tags: ['Frontend', 'SCSS', 'forms', 'Microdata', 'Support'],
        liveUrl: 'https://dvizhenie.school',
        image: {
            src: '/static/img/cases/dvizh/cover.jpg',
            width: 1024,
            height: 611,
            alt: {
                ru: 'Dvizh Online School — главная страница сайта',
                en: 'Dvizh Online School — homepage',
            },
        },
        gallery: [
            {
                src: '/static/img/cases/dvizh/cover.jpg',
                width: 1024,
                height: 611,
                alt: {
                    ru: 'Dvizh Online School — главная страница сайта',
                    en: 'Dvizh Online School — homepage',
                },
            },
            {
                src: '/static/img/cases/dvizh/gallery-01.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Школа Движение — непрерывное обучение',
                    en: 'Dvizh Online School — continuing education',
                },
            },
            {
                src: '/static/img/cases/dvizh/gallery-02.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Школа Движение — образовательная лицензия',
                    en: 'Dvizh Online School — education licence',
                },
            },
            {
                src: '/static/img/cases/dvizh/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Школа Движение — каталог курсов',
                    en: 'Dvizh Online School — course catalogue',
                },
            },
            {
                src: '/static/img/cases/dvizh/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Школа Движение — пакет курсов',
                    en: 'Dvizh Online School — course bundle',
                },
            },
            {
                src: '/static/img/cases/dvizh/gallery-05.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Школа Движение — тарифы',
                    en: 'Dvizh Online School — pricing',
                },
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
        metaDescription: {
            ru: 'Как я обновил вёрстку главной страницы и раздела «Решения» сайта Eldis, подключил виджет Яндекс SmartCaptcha и настроил составные цели в Метрике.',
            en: 'Implementing new layouts for the Eldis homepage and Solutions section, adding the Yandex SmartCaptcha widget and setting up multi-step goals in Yandex Metrica.',
        },
        title: { ru: 'Eldis', en: 'Eldis' },
        teaser: {
            ru: 'Редизайн страниц и техническая доработка сайта.',
            en: 'Page redesign and technical site updates.',
        },
        description: {
            ru: [
                'На сайте Eldis я реализовал новый дизайн главной страницы и раздела «Решения». Обновил структуру страниц и вёрстку блоков.',
                'Подключил виджет Яндекс SmartCaptcha и добавил на страницы счётчик Яндекс Метрики. Настроил составные цели, чтобы отслеживать последовательность действий пользователей.',
            ],
            en: [
                'I implemented the new designs for the Eldis homepage and Solutions section, updating the page structure and individual components.',
                'I added the Yandex SmartCaptcha widget and the Yandex Metrica tracking script to the pages. I configured multi-step goals to track sequences of user actions.',
            ],
        },
        role: 'key',
        formats: ['product'],
        hasLandingPage: true,
        tags: ['Frontend', 'SCSS', 'Microdata', 'Support', 'Redesign'],
        liveUrl: 'https://eldis24.ru',
        image: {
            src: '/static/img/cases/eldis/cover.jpg',
            width: 1440,
            height: 900,
            alt: { ru: 'Eldis — главная страница сайта', en: 'Eldis — homepage' },
        },
        gallery: [
            {
                src: '/static/img/cases/eldis/cover.jpg',
                width: 1440,
                height: 900,
                alt: { ru: 'Eldis — главная страница сайта', en: 'Eldis — homepage' },
            },
            {
                src: '/static/img/cases/eldis/gallery-01.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Eldis — элдис в цифрах', en: 'Eldis — company statistics' },
            },
            {
                src: '/static/img/cases/eldis/gallery-02.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Eldis — страница решений', en: 'Eldis — solutions' },
            },
            {
                src: '/static/img/cases/eldis/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Eldis — новости и статьи',
                    en: 'Eldis — news and articles',
                },
            },
            {
                src: '/static/img/cases/eldis/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Eldis — вход в личный кабинет',
                    en: 'Eldis — account sign-in',
                },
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
        metaDescription: {
            ru: 'Поддержка сайта GT Energo. Как я создаю новые разделы, исправляю ошибки и дорабатываю элементы существующего интерфейса.',
            en: 'Frontend support for GT Energo, adding sections to the corporate website, fixing interface issues and extending existing components.',
        },
        title: { ru: 'GT Energo', en: 'GT Energo' },
        teaser: {
            ru: 'Добавляю разделы на сайт энергетической компании и дорабатываю существующие компоненты.',
            en: 'I build new sections for the energy company’s website and update existing components.',
        },
        description: {
            ru: [
                'В рамках работы над GT Energo я занимаюсь доработкой существующего функционала и расширением структуры сайта. Работа включает исправление технических ошибок, устранение некорректного поведения отдельных элементов и создание новых секций в соответствии с задачами проекта.',
                'При этом важно сохранить целостность существующего интерфейса и обеспечить корректную работу новых элементов в рамках уже реализованной структуры сайта.',
            ],
            en: [
                'On GT Energo I refine existing features and expand the site structure. The work covers fixing technical bugs, correcting broken element behaviour and building new sections to match project needs.',
                'At the same time the existing interface has to stay coherent, and new pieces must work cleanly inside the structure already in place.',
            ],
        },
        role: 'support',
        formats: ['corporate'],
        tags: ['Frontend', 'SCSS', 'JavaScript', 'Microdata', 'Support'],
        liveUrl: 'https://www.gtenergo.ru',
        image: {
            src: '/static/img/cases/gtenergo/cover.jpg',
            width: 1024,
            height: 611,
            alt: {
                ru: 'GT Energo — главная страница сайта',
                en: 'GT Energo — homepage',
            },
        },
        gallery: [
            {
                src: '/static/img/cases/gtenergo/cover.jpg',
                width: 1024,
                height: 611,
                alt: {
                    ru: 'GT Energo — главная страница сайта',
                    en: 'GT Energo — homepage',
                },
            },
            {
                src: '/static/img/cases/gtenergo/gallery-01.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'GT Energo — главная, объекты генерации',
                    en: 'GT Energo — power plants on the homepage',
                },
            },
            {
                src: '/static/img/cases/gtenergo/gallery-02.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'GT Energo — о компании',
                    en: 'GT Energo — about the company',
                },
            },
            {
                src: '/static/img/cases/gtenergo/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'GT Energo — филиал и предупреждение о мошенниках',
                    en: 'GT Energo — branch information and fraud warning',
                },
            },
        ],
        icon: {
            src: '/static/img/cases/gtenergo/icon.png',
            width: 128,
            height: 128,
            alt: 'GT Energo favicon',
        },
    },

    {
        slug: 'daigo',
        metaDescription: {
            ru: 'Поддержка интерфейса Daigo после запуска. Как я доработал формы заказа, обновил компоненты и реализовал тёмную тему.',
            en: 'Frontend support for Daigo after launch, including updates to order forms, checkout screens and UI components, plus a new dark theme.',
        },
        title: { ru: 'Daigo', en: 'Daigo' },
        teaser: {
            ru: 'Сопровождение и развитие функционала сайта.',
            en: 'Support and growth of site features.',
        },
        description: {
            ru: [
                'После запуска Daigo я поддерживал фронтенд сайта. Основной задачей была доработка форм, которые покупатели заполняют при создании и оформлении заказа.',
                'Также в рамках работы реализовал тёмную тему интерфейса и вносил изменения в существующие компоненты сайта.',
                'Позднее заказчик принял решение прекратить дальнейшее развитие проекта. В текущей версии Daigo сохранился в формате сайта-визитки, размещённого на тестовом домене.',
            ],
            en: [
                'After launch I maintained the Daigo frontend. Most of my work focused on the forms customers use to create orders and complete checkout.',
                'I also shipped a dark theme and updated existing site components.',
                'Later the client stopped further development. Daigo now remains as a brochure site on a staging domain.',
            ],
        },
        role: 'support',
        formats: ['catalogue'],
        tags: ['Frontend', 'SCSS', 'Microdata', 'Support'],
        liveUrl: 'https://daigo.chipsa.design',
        image: {
            src: '/static/img/cases/daigo/cover.jpg',
            width: 1024,
            height: 611,
            alt: { ru: 'Daigo — главная страница сайта', en: 'Daigo — homepage' },
        },
        gallery: [
            {
                src: '/static/img/cases/daigo/cover.jpg',
                width: 1024,
                height: 611,
                alt: { ru: 'Daigo — главная страница сайта', en: 'Daigo — homepage' },
            },
            {
                src: '/static/img/cases/daigo/gallery-04.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Daigo — Daigo Dent, светлая тема',
                    en: 'Daigo — Daigo Dent, light mode',
                },
            },
            {
                src: '/static/img/cases/daigo/gallery-05.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Daigo — Daigo Dent, тёмная тема',
                    en: 'Daigo — Daigo Dent, dark mode',
                },
            },
            {
                src: '/static/img/cases/daigo/gallery-01.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Daigo — каталог', en: 'Daigo — catalogue' },
            },
            {
                src: '/static/img/cases/daigo/gallery-02.jpg',
                width: 1024,
                height: 613,
                alt: { ru: 'Daigo — Daigo Lux', en: 'Daigo — Daigo Lux' },
            },
            {
                src: '/static/img/cases/daigo/gallery-03.jpg',
                width: 1024,
                height: 613,
                alt: {
                    ru: 'Daigo — состав и эффекты',
                    en: 'Daigo — ingredients and effects',
                },
            },
        ],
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

const isTelegramMiniApp = (item: ICase): boolean => item.formats.includes('telegram');

export const BUILT_CASES = CASES.filter((item) => item.role === 'built' && !isTelegramMiniApp(item));

export const TELEGRAM_CASES = CASES.filter(isTelegramMiniApp);

const KEY_CASE_SLUGS = ['composit', 'vki', 'eldis', 'artlife', 'dvizh'] as const;

export const KEY_CASES = KEY_CASE_SLUGS.map((slug) => CASES.find((item) => item.slug === slug)!);

export const SUPPORT_CASES = CASES.filter((item) => item.role === 'support');

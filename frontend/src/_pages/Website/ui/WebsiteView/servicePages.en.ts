import {
    estimate,
    extraBlockPrice,
    extraPagePrice,
    extraScreenPrice,
    formatPrice,
    offers,
} from './sections/Services/prices';
import type { ServicePage } from './types';

type ServiceCopy = Omit<ServicePage, 'offer' | 'slug' | 'projects' | 'heroShape'>;

const usd = (amount: number) => formatPrice(amount, true);
const landing = offers[0]!;
const corporate = offers[1]!;
const shop = offers[2]!;
const creative = offers[3]!;
const telegram = offers[4]!;
const withDesign = usd(estimate(landing, landing.included, [0]).total);
const withScene = usd(estimate(creative, creative.included, [0]).total);

export const englishCopy: Record<ServicePage['offer'], ServiceCopy> = {
    0: {
        title: `Landing page development from ${usd(landing.price)} — Andrew Melnichenko`,
        description: `A responsive landing page in as little as ${landing.days} days. From ${usd(landing.price)} with your design or ${withDesign} with custom design. See an example and get an estimate.`,
        heading: ['Landing page', 'development'],
        intro: 'I’ll build a one-page site for your course or service that explains what you offer, shows the price and makes it easy to sign up.',
        pricing: [
            'How much does a landing page cost?',
            `A page with up to ${landing.included} sections starts at ${usd(landing.price)} if you have a design, or ${withDesign} if you’d like me to design it. Choose an example to tailor the estimate.`,
        ],
        projectsTitle: 'A landing page example',
        structureTitle: 'Inside a course landing page',
        structure: [
            [
                'Course overview',
                'Visitors see what they’ll learn, when the next group starts and how long the course lasts. A sign-up button beside the date takes them straight to the form.',
            ],
            [
                'Syllabus',
                'I’ll break the course into modules, each with a sample assignment and the skill students will practise.',
            ],
            [
                'Instructor',
                'I’ll show examples of the instructor’s work and explain how they give feedback on assignments.',
            ],
            [
                'Fees and schedule',
                'Students can check the price, class times and how long they’ll have access to recordings. If you offer several plans, I’ll show what each one includes.',
            ],
            [
                'Sign-up form',
                'Students leave their name and contact details. Once they submit the form, they’ll see a confirmation with instructions for joining the first class.',
            ],
        ],
        stepsTitle: 'How I build your landing page',
        steps: [
            [
                'Define the goal',
                'We’ll look at where visitors come from and what they need to know before signing up. If you’re running ads, send me one so I can match the opening section to the offer they clicked on.',
            ],
            [
                'Design and build the page',
                'We’ll agree on the order of the sections. If you have a Figma file, I’ll review it and start coding. If you need a design, I’ll show you the desktop and mobile layouts first.',
            ],
            [
                'Test the form and go live',
                'I’ll send you a preview link. We’ll follow the sign-up process from the first click and check that you receive the enquiry. Then I’ll publish the page on your domain.',
            ],
        ],
        questions: [
            [
                'What do you need to get started?',
                'Send a description of your service, the price and a couple of work samples. For a course, a syllabus and start date are a good starting point. I can also write the copy and source images.',
            ],
            [
                'What’s included if I supply the design?',
                'I’ll build a responsive page, connect the enquiry form and publish the site. You supply the design, text and images. Domain registration and hosting are separate costs.',
            ],
            [
                'What if I need more than five sections?',
                `Each extra section costs ${usd(extraBlockPrice)} to build. With your design, a six-section page starts at ${usd(estimate(landing, landing.included + 1, []).total)}. If you add design, the calculator includes it for every section.`,
            ],
            [
                'How long does a landing page take?',
                `Allow at least ${landing.days} days. Timing depends on the number of sections, the complexity of the design and whether your content is ready. If sales open on a specific date, tell me up front.`,
            ],
            [
                'How is a landing page different from a digital business card?',
                'A digital business card gives people your contact details, services and work samples. A landing page focuses on one offer, such as a course. You can use the same calculator for a one-page business card.',
            ],
            [
                'Can you build a page for a Yandex Direct campaign?',
                'Yes. Send me the ad and tell me what visitors should do next. For a free lesson, I’d put the topic, date and sign-up button at the top of the page.',
            ],
            [
                'Can I change the price and start date myself?',
                `Yes. A content management system starts at ${usd(landing.admin)}. If you only need an update once a year, you can send it to me for a separate quote.`,
            ],
        ],
        contact: [
            'Discuss a landing page',
            'Tell me what you offer and when you need the page. If you have a design or ad copy, send a link. I’ll check the details and give you a price and launch date.',
        ],
    },
    1: {
        title: `Business website development from ${usd(corporate.price)} — Andrew Melnichenko`,
        description: `Design and development for up to ${corporate.included} pages with an enquiry form, from ${usd(corporate.price)}. Explore business websites and price a catalogue, CRM integration or CMS.`,
        heading: ['Business website', 'development'],
        intro: 'I’ll build a company website where clients can find the right service, see similar projects and request a quote.',
        pricing: [
            'How much does a business website cost?',
            `Prices start at ${usd(corporate.price)} for up to ${corporate.included} pages, including design, development, an enquiry form and launch. Extra pages start at ${usd(extraPagePrice)} each. Choose an example to customise your estimate.`,
        ],
        projectsTitle: 'Business website examples',
        structureTitle: 'A five-page company website',
        structure: [
            [
                'Home',
                'Take a bespoke furniture maker. The home page shows finished kitchens and wardrobes, lists delivery areas and invites visitors to request a quote.',
            ],
            [
                'Services',
                'We’ll explain how the team takes measurements, makes the furniture and installs it. Clients can see what’s included and what costs extra.',
            ],
            [
                'Projects',
                'We’ll pair photos of each project with dimensions, materials and production time. The whole portfolio can fit on one page.',
            ],
            [
                'About',
                'We’ll introduce the team, take visitors inside the workshop and explain what the warranty covers.',
            ],
            [
                'Contact',
                'Clients can check the showroom address and opening hours, describe their project and leave a phone number for a call back.',
            ],
        ],
        stepsTitle: 'How I build your business website',
        steps: [
            [
                'Plan the pages',
                'We’ll start with the questions clients ask your sales team. We’ll decide which services need their own pages, choose relevant projects and agree on scope, price and timing.',
            ],
            [
                'Design and build the site',
                'I’ll show you the home page and a service page on mobile and desktop. Once you approve the design, I’ll build the other pages, set up navigation and connect the forms.',
            ],
            [
                'Check enquiries and launch',
                'I’ll share a preview with your team. We’ll check the contact details and send a test enquiry. If you’ve chosen CRM integration, we’ll check it reaches your sales team there. Then I’ll publish the site and set up the pages for search.',
            ],
        ],
        questions: [
            [
                'What should I prepare for a new company website?',
                'Send your list of services, a few projects and your contact details. Your logo, brand guidelines or sales presentation will help me plan the structure and design.',
            ],
            [
                'What if each service needs its own page?',
                `Each page beyond the first ${corporate.included} starts at ${usd(extraPagePrice)}. Adding two service pages brings the total to at least ${usd(estimate(corporate, corporate.included + 2, []).total)}, before a catalogue or other extras.`,
            ],
            [
                'How long does a business website take?',
                `Allow at least ${corporate.days} days. I’ll confirm the schedule once we know the page count, catalogue size and where enquiries need to go.`,
            ],
            [
                'Do I need a content management system?',
                `A content management system lets your team change prices and publish new projects independently. It starts at ${usd(corporate.admin)}. Hosting and domain registration are separate costs.`,
            ],
            [
                'Can I add a catalogue and CRM integration separately?',
                'Yes. I can connect your enquiry form directly to your CRM. A filterable catalogue helps customers compare products by specification. You can select either option in the calculator.',
            ],
            [
                'Can I keep my existing web address?',
                'Yes, provided you have access to the domain. Before launch, we’ll compare the old and new page addresses and decide which ones need redirects.',
            ],
        ],
        contact: [
            'Discuss a business website',
            'Tell me what your company does, which pages you need and who will update them. Send your existing site or a presentation if you have one. I’ll suggest a structure and give you an estimate.',
        ],
    },
    2: {
        title: `Online store development from ${usd(shop.price)} — Andrew Melnichenko`,
        description: `Custom ecommerce websites from ${usd(shop.price)}, including design, a filterable catalogue, product pages, cart and checkout. See B2B stores and estimate your costs.`,
        heading: ['Online store', 'development'],
        intro: 'I’ll build a store where customers can filter products by specification and place an order. Your team gets the order and contact details by email.',
        pricing: [
            'How much does an online store cost?',
            `Prices start at ${usd(shop.price)} for design, a filterable catalogue, product pages, cart, checkout and launch. I’ll quote separately for online payments and shipping estimates.`,
        ],
        projectsTitle: 'Online store examples',
        structureTitle: 'How an online store works',
        structure: [
            [
                'Home',
                'Take a packaging supplier. The home page shows the main categories so customers can go straight to boxes, bags or wrapping film.',
            ],
            [
                'Catalogue',
                'Customers looking for boxes can filter by length, width and height. The results show matching sizes and the price per box.',
            ],
            [
                'Product page',
                'I’ll show photos, internal dimensions, cardboard weight and the number of boxes in a pack. The price per pack sits next to the Add to cart button.',
            ],
            [
                'Shopping cart',
                'If each pack contains 20 boxes, customers who select three packs will see they’re ordering 60 boxes. The total updates as they change the quantity.',
            ],
            [
                'Checkout',
                'Customers enter their contact details and see an order confirmation. Your team receives an email with product codes, quantities and the total so they can arrange payment and delivery.',
            ],
        ],
        stepsTitle: 'How I build your online store',
        steps: [
            [
                'Plan the catalogue',
                'Show me a price list and a few products from different categories. We’ll look at how customers choose items, how you sell them and how you update stock. Then we’ll agree on the catalogue structure and cost.',
            ],
            [
                'Design and build the store',
                'I’ll use your products to demonstrate the filters, product page and cart on mobile and desktop. Once you approve the design, I’ll build the pages and set up order emails.',
            ],
            [
                'Test an order and launch',
                'We’ll place an order for several items and check the prices and quantities in the email against the cart. I’ll check how category and product pages are set up for search, then launch the store on your domain.',
            ],
        ],
        questions: [
            [
                'What should I send you to get started?',
                'Send a price list with product codes, prices and specifications, a few photos and your terms of sale. If you keep a catalogue on your website or in an inventory system, show me how you organise it.',
            ],
            [
                'How long does it take to build an online store from scratch?',
                `Allow at least ${shop.days} days. Timing depends on the format of your product data, how many different layouts your products need and which services you want to connect.`,
            ],
            [
                'Does the number of products affect the price?',
                `The starting price covers ${shop.included} page templates. A hundred products with the same layout need just one product template. Extra templates start at ${usd(extraPagePrice)} each. I’ll review your file before quoting for data preparation and bulk import.`,
            ],
            [
                'Can I add products and update prices myself?',
                `Yes. A content management system starts at ${usd(shop.admin)} and lets you edit prices, descriptions and photos. If you use 1C, we’ll agree on which data to sync and how often.`,
            ],
            [
                'Are online payments and shipping calculations included?',
                'The basic store emails orders to your team so they can contact customers. I’ll quote separately for online payments and shipping calculations once you choose a payment provider and delivery services.',
            ],
            [
                'Can you build a B2B store for wholesale customers?',
                'Yes. We can set minimum quantities and take orders by the case. If each dealer has a different price list, we’ll work out how to identify customers and retrieve their prices.',
            ],
        ],
        contact: [
            'Discuss an online store',
            'Tell me what you sell and how you take orders today. Send a catalogue link or a few lines from your price list. I’ll suggest a store structure, price and launch date.',
        ],
    },
    3: {
        motionHint: 'Tap the crystal to scatter the particles.',
        title: `Interactive website design from ${usd(creative.price)} — Andrew Melnichenko`,
        description: `Custom product websites with scroll animation from ${usd(creative.price)} or an interactive 3D scene from ${withScene}. Explore a project and estimate your costs.`,
        heading: ['Interactive', 'website design'],
        intro: 'I’ll showcase your product with scroll animations or a 3D model visitors can rotate.',
        pricing: [
            'How much does an animated website cost?',
            `A complete promotional page starts at ${usd(creative.price)}. That includes custom design, responsive development, launch and an original animation sequence tailored to your product. An interactive 3D scene adds at least ${usd(creative.extras[0]!.price)}.`,
        ],
        projectsTitle: 'An interactive page example',
        structureTitle: 'A website for a jewellery collection',
        structure: [
            [
                'Introducing the collection',
                'The first screen shows the whole ring, the collection name and a button to book a fitting. Customers who already know what they want can book straight away.',
            ],
            [
                'Close-ups on scroll',
                'As visitors scroll, the ring fills the screen. A sequence of close-ups shows the cut of the stone, the setting and the engraving, with a caption beside each detail.',
            ],
            [
                'Interactive 3D model',
                'With an optional 3D scene, visitors can rotate the ring with a mouse or finger. A side view lets them see how far the stone sits above the band.',
            ],
            [
                'Matching pieces',
                'I’ll show earrings and a pendant from the same collection alongside the ring. Each piece lists the material, price and availability by store.',
            ],
            [
                'Booking a fitting',
                'Customers choose a piece and a store, then leave a phone number. The adviser receives the model name with the request and can have it ready for the visit.',
            ],
        ],
        stepsTitle: 'How I build an interactive website',
        steps: [
            [
                'Plan the sequence',
                'We’ll decide what customers need to see before ordering. We’ll sketch out the key views and decide which ones work as photos and where customers should control the model.',
            ],
            [
                'Try the animation',
                'I’ll build the main scene in the browser and share a preview link. You can try it on your phone and computer, check the pace and see if you have enough time to read the captions.',
            ],
            [
                'Build, test and launch',
                'I’ll build the remaining sections, optimise the images and models, and test scrolling, touch controls and reduced motion. We’ll send a test enquiry before I publish the site.',
            ],
        ],
        questions: [
            [
                'How does a promotional website differ from a landing page?',
                'Both can fit on one page. A description, price and form may be enough to book a service. An interactive site helps people see a product in action, like how a chair folds or how a lamp changes the light in a room.',
            ],
            [
                'What should I prepare?',
                'Send a product description, photos, your logo and the launch date. If you like an animation on another site, share the link and point out the moment that caught your eye.',
            ],
            [
                'How long does an animated website take?',
                `Allow at least ${creative.days} days. Timing depends on the number of scenes, the materials available and how visitors interact with the model. If you have a product launch coming up, we’ll agree on what to include in the first release.`,
            ],
            [
                'When is interactive 3D worth adding?',
                'A model helps when customers want to choose their own angle and inspect how a product fits together. If a few fixed views tell the story, I can switch between photos as visitors scroll.',
            ],
            [
                'Do I need to supply a 3D model?',
                'If you have a model, send the file. I’ll check it in a browser and see what I can simplify for mobile. If you have only photos or drawings, I’ll quote separately for modelling before we start.',
            ],
            [
                'How will the animation work on a phone?',
                'I’ll simplify the scene for smaller screens and check that rotating the model doesn’t interfere with scrolling. Visitors who prefer reduced motion will still see the photos, description and enquiry button.',
            ],
            [
                'Can I update the collection myself?',
                `Yes. A content management system starts at ${usd(creative.admin)} and lets you change photos, descriptions and prices. I’ll quote separately if your next collection needs a new animation sequence.`,
            ],
        ],
        contact: [
            'Discuss an interactive website',
            'Send a photo or video of your product and tell me what you want to show in motion. I’ll suggest a sequence, estimate the cost and give you a launch date.',
        ],
    },
    4: {
        title: `Telegram Mini App development from ${usd(telegram.price)} — Andrew Melnichenko`,
        description: `A custom Telegram Mini App from ${usd(telegram.price)} with Telegram sign-in, two screens, data storage and launch in your bot. See examples and estimate your costs.`,
        heading: ['Telegram Mini App', 'development'],
        intro: 'I’ll build a Mini App that opens inside Telegram so your customers can place an order, book a class or keep a personal journal.',
        pricing: [
            'How much does a Telegram Mini App cost?',
            `The first version starts at ${usd(telegram.price)}. That covers one main task, up to ${telegram.included} screens, Telegram sign-in, data storage and launch in your bot. Extra screens start at ${usd(extraScreenPrice)} each.`,
        ],
        projectsTitle: 'Telegram Mini App examples',
        structureTitle: 'A workout log in Telegram',
        structure: [
            [
                'Opening the app',
                'In Trenlog, you open the app from a Telegram bot and go straight to your workout log. There’s no separate username or password to remember.',
            ],
            ['Calendar', 'Choose a date and plan a workout. At the gym, open that day to see your exercises.'],
            [
                'Workout screen',
                'After each set, enter the weight and number of reps. The app saves the results so you can check them at your next session.',
            ],
            [
                'Templates',
                'Save a recurring workout as a template. Next time the exercises are already there, so you only need to enter your results.',
            ],
            [
                'History and statistics',
                'Compare past sessions to track progress. A first release can start with a list and an entry form. We can add a calendar, templates and statistics later.',
            ],
        ],
        author: [
            'Who will build your Mini App?',
            'I was the full-stack developer for SOMA and Trenlog. In SOMA, I added invitations to a shared calendar. In Trenlog, I built workout templates and progress tracking.',
            'You’ll work directly with me. I’ll show you a prototype, write the code and connect the app to your bot.',
        ],
        stepsTitle: 'How I build your Telegram Mini App',
        steps: [
            [
                'Choose the first feature',
                'We’ll look at how customers order in chat today. They might ask for a price list, pick products and message your team. I’ll show you how to do all three with just a catalogue screen and a cart.',
            ],
            [
                'Build and test the app',
                'We’ll agree on screen designs and decide what data to save. I’ll set up Telegram sign-in, connect a database and share a link so you can try the app on your phone.',
            ],
            [
                'Launch in your bot',
                'We’ll try the app as a customer would. For a store, we’ll send a test order and check the message against the cart. Then I’ll add a launch button to your bot and show you how to open the app with a link.',
            ],
        ],
        questions: [
            [
                'How is a Telegram Mini App different from a chatbot?',
                'A bot uses messages and buttons, which can work well for a short survey. A Mini App gives people a full screen for tasks like picking a date, reviewing a cart or checking a workout chart.',
            ],
            [
                'What do you need to start building my Mini App?',
                'Describe one task people should be able to complete. For a catalogue, send a few products and prices. For class bookings, send a timetable. If you already have a bot, include a link.',
            ],
            [
                'Can you add a Mini App to my existing bot?',
                'Yes. I’ll review the menu and commands first. We’ll decide where people can open the app and which messages the bot should send after they use it.',
            ],
            [
                'How long does Telegram Mini App development take?',
                `Allow at least ${telegram.days} days for the first release. Timing depends on the number of screens, access permissions and integrations. If orders need to go to your system, I’ll check how it receives data before we start.`,
            ],
            [
                'Where do you store entries and who can see them?',
                'The app saves entries in a database on the server. In Trenlog, each user has a private log. In SOMA, you can invite a partner and choose which entries appear in the shared calendar. We’ll agree on access rules for your app before development.',
            ],
            [
                'How much would a four-screen app cost?',
                `Four screens for one main task start at ${usd(estimate(telegram, 4, []).total)}. You can add notifications, analytics, payments and third-party integrations in the calculator.`,
            ],
            [
                'Can I manage products and prices myself?',
                `Yes. A content management system for a Mini App starts at ${usd(telegram.admin)}. If you already have a catalogue, we can look at importing products and prices from your system.`,
            ],
        ],
        contact: [
            'Discuss a Telegram Mini App',
            'Tell me who will use your app and what they need to do in the first version. I’ll suggest a set of screens, estimate the cost and give you a launch date.',
        ],
    },
};

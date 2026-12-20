import debounce from 'lodash.debounce';
import { isMobileDevice, isTelegramWebView } from './mobile';

const DEBOUNCE_TIME = 50;

const getScreenOrientation = () =>
    window.screen.orientation?.type ?? (window.screen.width > window.screen.height ? 'landscape' : 'portrait');

const measureMobileVh = () => {
    const visualHeight = window.visualViewport?.height || window.innerHeight;
    const unusedHeight = visualHeight - window.innerHeight;

    return (window.screen.height - unusedHeight) * 0.01;
};

export default () => {
    const isTelegramMobile = isTelegramWebView() && isMobileDevice();
    let screenOrientation = '';
    let mobileVh = 0;

    const setVh = (target: Document) => {
        const vh = window.innerHeight * 0.01;

        target.documentElement.style.setProperty('--vh', `${vh}px`);

        if (!isTelegramMobile) return;

        const currentOrientation = getScreenOrientation();

        if (screenOrientation !== currentOrientation) {
            screenOrientation = currentOrientation;
            mobileVh = measureMobileVh();
        }

        target.body.classList.add('telegram-web-view');
        target.documentElement.style.setProperty('--mobile-vh', `${mobileVh}px`);
        target.documentElement.style.setProperty('--mobile-difference-minvh-vh', `${(mobileVh - vh) * 100}px`);
    };

    const calculateVhOnResize = debounce(() => setVh(document), DEBOUNCE_TIME);
    const prepareIncoming = (event: DocumentEventMap['astro:before-swap']) => setVh(event.newDocument);

    window.addEventListener('resize', calculateVhOnResize);
    window.addEventListener('load', calculateVhOnResize);
    window.addEventListener('orientationchange', calculateVhOnResize);
    document.addEventListener('astro:before-swap', prepareIncoming);
    setVh(document);

    return () => {
        window.removeEventListener('resize', calculateVhOnResize);
        window.removeEventListener('load', calculateVhOnResize);
        window.removeEventListener('orientationchange', calculateVhOnResize);
        document.removeEventListener('astro:before-swap', prepareIncoming);
        calculateVhOnResize.cancel();
    };
};

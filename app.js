/**
 * EcoSense AI - Dashboard Integration Script
 * Standalone CarbonWise AI & Platform Navigation
 */

import './env.js';
import greenPathVideoUrl from './assets/videos/card-greenpath.mp4';
import geoGuardianVideoUrl from './assets/videos/card-geoguardian.mp4';
import carbonWiseVideoUrl from './assets/videos/card-carbonwise.mp4';
import plantWiseVideoUrl from './assets/videos/card-plantwise.mp4';
import agriSenseVideoUrl from './assets/videos/card-agrisense.mp4';

const CARD_VIDEO_URLS = {
    greenpath: greenPathVideoUrl,
    geoguardian: geoGuardianVideoUrl,
    carbonwise: carbonWiseVideoUrl,
    plantwise: plantWiseVideoUrl,
    agrisense: agriSenseVideoUrl,
};

(function () {
    'use strict';

    const GREENPATH_URL = (window.ENV && window.ENV.VITE_GREENPATH_URL)
        || 'https://green-path-opal.vercel.app/';
    const GEOGUARDIAN_URL = (window.ENV && window.ENV.VITE_GEOGUARDIAN_URL)
        || 'https://geo-rho-six.vercel.app';
    const CARBONWISE_URL = (window.ENV && window.ENV.VITE_CARBONWISE_URL)
        || 'https://carbonwise-git-main-sunderganesh7s-projects.vercel.app';
    const PLANTWISE_URL = (window.ENV && window.ENV.VITE_PLANTWISE_URL)
        || 'https://plantwise-git-main-sunderganesh7s-projects.vercel.app';
    const AGRISENSE_URL = (window.ENV && window.ENV.VITE_AGRISENSE_URL)
        || 'https://agri-neon-theta.vercel.app';

    function buildModuleUrlWithPortal(baseUrl) {
        try {
            const target = new URL(baseUrl);
            target.searchParams.set('portal', window.location.origin);
            return target.toString();
        } catch (e) {
            return baseUrl;
        }
    }

    function getGreenPathTargetUrl() {
        return buildModuleUrlWithPortal(GREENPATH_URL);
    }

    function getGeoGuardianTargetUrl() {
        return buildModuleUrlWithPortal(GEOGUARDIAN_URL);
    }

    function getCarbonWiseTargetUrl() {
        return buildModuleUrlWithPortal(CARBONWISE_URL);
    }

    function getPlantWiseTargetUrl() {
        return buildModuleUrlWithPortal(PLANTWISE_URL);
    }

    function getAgriSenseTargetUrl() {
        return buildModuleUrlWithPortal(AGRISENSE_URL);
    }

    const navItemDashboard = document.getElementById('nav-item-dashboard');
    const navItemGreenpath = document.getElementById('nav-item-greenpath');
    const cardGreenpath = document.getElementById('card-greenpath');
    const navItemGeoguardian = document.getElementById('nav-item-geoguardian');
    const cardGeoguardian = document.getElementById('card-geoguardian');
    const navItemCarbonwise = document.getElementById('nav-item-carbonwise');
    const cardCarbonwise = document.getElementById('card-carbonwise');
    const navItemPlantwise = document.getElementById('nav-item-plantwise');
    const cardPlantwise = document.getElementById('card-plantwise');
    const navItemAgrisense = document.getElementById('nav-item-agrisense');
    const cardAgrisense = document.getElementById('card-agrisense');
    const viewAllFeaturesBtn = document.getElementById('view-all-features-btn');
    const solutionsGrid = document.getElementById('solutions-grid');
    const brandElement = document.querySelector('.brand');

    /**
     * Navigate directly to standalone GreenPath AI
     */
    function openGreenPath() {
        window.location.href = getGreenPathTargetUrl();
    }

    /**
     * Navigate directly to standalone GeoGuardian
     */
    function openGeoGuardian() {
        window.location.href = getGeoGuardianTargetUrl();
    }

    /**
     * Navigate directly to standalone CarbonWise AI
     */
    function openCarbonWise() {
        window.location.href = getCarbonWiseTargetUrl();
    }

    /**
     * Navigate directly to standalone PlantWise AI
     */
    function openPlantWise() {
        window.location.href = getPlantWiseTargetUrl();
    }

    /**
     * Navigate directly to standalone AgriSense AI
     */
    function openAgriSense() {
        window.location.href = getAgriSenseTargetUrl();
    }

    /**
     * Return to Platform Overview
     */
    function showPlatformOverview() {
        if (navItemDashboard) navItemDashboard.classList.add('active');
        if (window.location.hash) {
            try {
                history.pushState(null, '', window.location.pathname + window.location.search);
            } catch (e) {
                window.location.hash = '';
            }
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (cardGreenpath) {
        cardGreenpath.addEventListener('click', function (e) {
            e.preventDefault();
            openGreenPath();
        });
        cardGreenpath.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openGreenPath();
            }
        });
    }

    if (navItemGreenpath) {
        navItemGreenpath.href = getGreenPathTargetUrl();
        navItemGreenpath.addEventListener('click', function (e) {
            e.preventDefault();
            openGreenPath();
        });
    }

    if (cardGeoguardian) {
        cardGeoguardian.addEventListener('click', function (e) {
            e.preventDefault();
            openGeoGuardian();
        });
        cardGeoguardian.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openGeoGuardian();
            }
        });
    }

    if (navItemGeoguardian) {
        navItemGeoguardian.href = getGeoGuardianTargetUrl();
        navItemGeoguardian.addEventListener('click', function (e) {
            e.preventDefault();
            openGeoGuardian();
        });
    }

    if (cardCarbonwise) {
        cardCarbonwise.addEventListener('click', function (e) {
            e.preventDefault();
            openCarbonWise();
        });
        cardCarbonwise.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openCarbonWise();
            }
        });
    }

    if (navItemCarbonwise) {
        navItemCarbonwise.href = getCarbonWiseTargetUrl();
        navItemCarbonwise.addEventListener('click', function (e) {
            e.preventDefault();
            openCarbonWise();
        });
    }

    if (cardPlantwise) {
        cardPlantwise.addEventListener('click', function (e) {
            e.preventDefault();
            openPlantWise();
        });
        cardPlantwise.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openPlantWise();
            }
        });
    }

    if (navItemPlantwise) {
        navItemPlantwise.href = getPlantWiseTargetUrl();
        navItemPlantwise.addEventListener('click', function (e) {
            e.preventDefault();
            openPlantWise();
        });
    }

    if (cardAgrisense) {
        cardAgrisense.addEventListener('click', function (e) {
            e.preventDefault();
            openAgriSense();
        });
        cardAgrisense.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openAgriSense();
            }
        });
    }

    if (navItemAgrisense) {
        navItemAgrisense.href = getAgriSenseTargetUrl();
        navItemAgrisense.addEventListener('click', function (e) {
            e.preventDefault();
            openAgriSense();
        });
    }

    if (navItemDashboard) {
        navItemDashboard.addEventListener('click', function (e) {
            e.preventDefault();
            showPlatformOverview();
        });
    }

    if (brandElement) {
        brandElement.style.cursor = 'pointer';
        brandElement.addEventListener('click', function () {
            showPlatformOverview();
        });
    }

    if (viewAllFeaturesBtn && solutionsGrid) {
        viewAllFeaturesBtn.addEventListener('click', function (e) {
            e.preventDefault();
            solutionsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }

    if (window.location.hash === '#carbonwise') {
        showPlatformOverview();
    }

    // ================= VIDEO LIFECYCLE & FAST RECOVERY =================
    const bgVideo = document.getElementById('eco-theme-bg-video');
    const heroVideo = document.getElementById('hero-video-single');
    const cardVideos = Array.from(document.querySelectorAll('.card-bg-video'));
    const visibleCardVideos = new Set();

    function bindVideoStability(video) {
        if (!video || video.dataset.lifecycleBound) return;
        video.dataset.lifecycleBound = '1';

        video.addEventListener('playing', function () {
            video.classList.add('is-ready');
        });

        video.addEventListener('ended', function () {
            if (video.loop && !document.hidden) {
                video.currentTime = 0;
                ensureVideoPlaying(video);
            }
        });

        video.addEventListener('stalled', function () {
            if (document.hidden) return;
            const isPrimary = video === bgVideo || video === heroVideo;
            if (isPrimary || visibleCardVideos.has(video)) {
                setTimeout(function () {
                    if (!document.hidden && (isPrimary || visibleCardVideos.has(video))) {
                        ensureVideoPlaying(video);
                    }
                }, 400);
            }
        });

        video.addEventListener('error', function () {
            video.classList.remove('is-ready');
        });
    }

    function ensureVideoPlaying(video) {
        if (!video) return;
        bindVideoStability(video);
        video.muted = true;
        video.playsInline = true;
        if (video.readyState >= 2) {
            video.classList.add('is-ready');
        }
        if (video.paused) {
            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(function () { });
            }
        }
    }

    function hydrateAndPlayCardVideo(video) {
        if (!video) return;
        bindVideoStability(video);
        const source = video.querySelector('source');
        const key = video.dataset.videoKey;
        const resolvedUrl = (key && CARD_VIDEO_URLS[key]) || (source && source.dataset.src);
        if (source && resolvedUrl && !source.getAttribute('src')) {
            source.setAttribute('src', resolvedUrl);
            video.preload = 'metadata';
            video.load();
        }
        ensureVideoPlaying(video);
    }

    function setupCardVideoObserver() {
        if (!cardVideos.length) return;
        if (!('IntersectionObserver' in window)) {
            cardVideos.forEach(hydrateAndPlayCardVideo);
            return;
        }
        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                const video = entry.target;
                if (entry.isIntersecting) {
                    visibleCardVideos.add(video);
                    hydrateAndPlayCardVideo(video);
                } else {
                    visibleCardVideos.delete(video);
                    if (!video.paused) video.pause();
                }
            });
        }, { rootMargin: '120px 0px', threshold: 0.05 });

        cardVideos.forEach(function (video) {
            observer.observe(video);
        });
    }

    ensureVideoPlaying(bgVideo);
    ensureVideoPlaying(heroVideo);

    // Defer offscreen card video hydration until primary videos/main thread settle
    if ('requestIdleCallback' in window) {
        window.requestIdleCallback(setupCardVideoObserver, { timeout: 600 });
    } else {
        setTimeout(setupCardVideoObserver, 250);
    }

    window.addEventListener('pageshow', function () {
        ensureVideoPlaying(bgVideo);
        ensureVideoPlaying(heroVideo);
        visibleCardVideos.forEach(ensureVideoPlaying);
    });

    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            cardVideos.forEach(function (video) {
                if (!video.paused) video.pause();
            });
        } else {
            ensureVideoPlaying(bgVideo);
            ensureVideoPlaying(heroVideo);
            visibleCardVideos.forEach(ensureVideoPlaying);
        }
    });

    window.addEventListener('pagehide', function () {
        cardVideos.forEach(function (video) {
            if (!video.paused) video.pause();
        });
    });

    window.EcoSenseDashboard = {
        openGreenPath,
        openGeoGuardian,
        openCarbonWise,
        openPlantWise,
        openAgriSense,
        showPlatformOverview,
        GREENPATH_URL,
        GEOGUARDIAN_URL,
        CARBONWISE_URL,
        PLANTWISE_URL,
        AGRISENSE_URL
    };
})();

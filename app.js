/**
 * EcoSense AI - Dashboard Integration Script
 * Standalone CarbonWise AI & Platform Navigation
 */

import './env.js';

(function () {
    'use strict';

    const CARBONWISE_URL = (window.ENV && window.ENV.VITE_CARBONWISE_URL)
        || 'https://carbonwise-git-main-sunderganesh7s-projects.vercel.app';
    const PLANTWISE_URL = (window.ENV && window.ENV.VITE_PLANTWISE_URL)
        || 'https://plantwise-git-main-sunderganesh7s-projects.vercel.app';

    function buildModuleUrlWithPortal(baseUrl) {
        try {
            const target = new URL(baseUrl);
            target.searchParams.set('portal', window.location.origin);
            return target.toString();
        } catch (e) {
            return baseUrl;
        }
    }

    function getCarbonWiseTargetUrl() {
        return buildModuleUrlWithPortal(CARBONWISE_URL);
    }

    function getPlantWiseTargetUrl() {
        return buildModuleUrlWithPortal(PLANTWISE_URL);
    }

    const navItemDashboard = document.getElementById('nav-item-dashboard');
    const navItemCarbonwise = document.getElementById('nav-item-carbonwise');
    const cardCarbonwise = document.getElementById('card-carbonwise');
    const navItemPlantwise = document.getElementById('nav-item-plantwise');
    const cardPlantwise = document.getElementById('card-plantwise');
    const brandElement = document.querySelector('.brand');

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

    if (window.location.hash === '#carbonwise') {
        showPlatformOverview();
    }

    window.EcoSenseDashboard = {
        openCarbonWise,
        openPlantWise,
        showPlatformOverview,
        CARBONWISE_URL,
        PLANTWISE_URL
    };
})();

import {createRouter, createWebHistory} from "vue-router";
import Home from "./shared/presentation/views/home.vue";

import iamRoutes from "./iam/presentation/iam-routes.js";
import profilesRoutes from "./profiles/presentation/profiles-routes.js";
import parkingManagementRoutes from "./parking-management/presentation/parking-management-routes.js";
import reservationsRoutes from "./reservations/presentation/reservations-routes.js";
import accessControlRoutes from "./access-control/presentation/access-control-routes.js";
import analyticsReportingRoutes from "./analytics-reporting/presentation/analytics-reporting-routes.js";

import monitoringAlertsRoutes from "./monitoring-alerts/presentation/monitoring-alerts-routes.js";
import notificationsRoutes from "./notifications/presentation/notifications-routes.js";
import {authenticationGuard} from "./iam/infrastructure/authentication.guard.js";

const about = () => import('./shared/presentation/views/about.vue');
const legalDocument = () => import('./shared/presentation/views/legal-document.vue');
const pageNotFound = () => import('./shared/presentation/views/page-not-found.vue');

const routes = [
    {
        path: '/home',
        name: 'home',
        component: Home,
        meta: {title: 'Home'}
    },
    {
        path: '/about',
        name: 'about',
        component: about,
        meta: {title: 'About', public: true}
    },
    {
        path: '/legal/terms',
        name: 'legal-terms',
        component: legalDocument,
        meta: {title: 'Terms of Service', public: true, document: 'terms'}
    },
    {
        path: '/legal/privacy',
        name: 'legal-privacy',
        component: legalDocument,
        meta: {title: 'Privacy Policy', public: true, document: 'privacy'}
    },
    {
        path: '/iam',
        name: 'iam',
        children: iamRoutes
    },
    {
        path: '/profiles',
        name: 'profiles',
        children: profilesRoutes
    },
    {
        path: '/parking-management',
        name: 'parking-management',
        children: parkingManagementRoutes
    },
    {
        path: '/reservations',
        name: 'reservations',
        children: reservationsRoutes
    },
    {
        path: '/access-control',
        name: 'access-control',
        children: accessControlRoutes
    },
    {
        path: '/analytics-reporting',
        name: 'analytics-reporting',
        children: analyticsReportingRoutes
    },
    {
        path: '/monitoring-alerts',
        name: 'monitoring-alerts',
        children: monitoringAlertsRoutes
    },
    {
        path: '/notifications',
        name: 'notifications',
        children: notificationsRoutes
    },
    {
        path: '/',
        redirect: '/home'
    },
    {
        path: '/:pathMatch(.*)*',
        name: 'not-found',
        component: pageNotFound,
        meta: {title: 'Page Not Found', public: true}
    }
];

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: routes
});

router.beforeEach((to) => {
    document.title = `EasyPark - ${to.meta['title']}`;
    return authenticationGuard(to);
});

export default router;
import axiosClient from './axiosClient';

export const fetchAnalytics = () => axiosClient.get('/dashboard/analytics');

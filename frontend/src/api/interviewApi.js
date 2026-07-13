import axiosClient from './axiosClient';

export const startInterview = (payload) => axiosClient.post('/interviews/start', payload);

export const submitAnswer = (interviewId, payload) =>
  axiosClient.post(`/interviews/${interviewId}/answer`, payload);

export const listInterviews = () => axiosClient.get('/interviews');

export const getInterview = (id) => axiosClient.get(`/interviews/${id}`);

export const deleteInterview = (id) => axiosClient.delete(`/interviews/${id}`);

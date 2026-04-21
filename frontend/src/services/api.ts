import request from './request';

export const login = (username: string, password: string) =>
  request.post('/api/login', { username, password });

export const fetchDashboardSummary = () => request.get('/api/dashboard/summary');

export const fetchCases = () => request.get('/api/cases');
export const createCase = (payload: any) => request.post('/api/cases', payload);
export const fetchCaseDetail = (id: string) => request.get(`/api/cases/${id}`);

export const fetchSession = (id: string) => request.get(`/api/sessions/${id}`);
export const fetchTranscripts = (id: string) => request.get(`/api/sessions/${id}/transcripts`);
export const fetchMetrics = (id: string) => request.get(`/api/sessions/${id}/metrics`);
export const fetchSuggestions = (id: string) => request.get(`/api/sessions/${id}/suggestions`);
export const fetchStage = (id: string) => request.get(`/api/sessions/${id}/stage`);
export const moveStage = (id: string, direction: 'next' | 'prev') =>
  request.post(`/api/sessions/${id}/stage/move`, null, { params: { direction } });
export const fetchReport = (id: string) => request.get(`/api/sessions/${id}/report`);

import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Athletes
export const athleteApi = {
    getAll: (params?: { position?: string; status?: string }) =>
        api.get('/athletes', { params }).then((r) => r.data),
    getOne: (id: string) => api.get(`/athletes/${id}`).then((r) => r.data),
    create: (data: any) => api.post('/athletes', data).then((r) => r.data),
    update: (id: string, data: any) => api.put(`/athletes/${id}`, data).then((r) => r.data),
    delete: (id: string) => api.delete(`/athletes/${id}`).then((r) => r.data),
    getEvaluations: (id: string) => api.get(`/athletes/${id}/evaluations`).then((r) => r.data),
    addEvaluation: (id: string, data: any) =>
        api.post(`/athletes/${id}/evaluations`, data).then((r) => r.data),
    getTeamAverages: () => api.get('/athletes/team-averages').then((r) => r.data),
    uploadPhoto: (id: string, file: File) => {
        const form = new FormData();
        form.append('photo', file);
        return api.post(`/athletes/${id}/photo`, form, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }).then((r) => r.data);
    },
};

// Competitions
export const competitionApi = {
    getAll: () => api.get('/competitions').then((r) => r.data),
    getOne: (id: string) => api.get(`/competitions/${id}`).then((r) => r.data),
    create: (data: any) => api.post('/competitions', data).then((r) => r.data),
    update: (id: string, data: any) => api.put(`/competitions/${id}`, data).then((r) => r.data),
    delete: (id: string) => api.delete(`/competitions/${id}`).then((r) => r.data),
    getMatches: (id: string) => api.get(`/competitions/${id}/matches`).then((r) => r.data),
    createMatch: (id: string, data: any) =>
        api.post(`/competitions/${id}/matches`, data).then((r) => r.data),
    uploadClassification: (id: string, file: File) => {
        const form = new FormData();
        form.append('image', file);
        return api.post(`/competitions/${id}/classification-image`, form, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }).then((r) => r.data);
    },
};

// Analytics
export const analyticsApi = {
    getScout: () => api.get('/analytics/scout').then((r) => r.data),
    getTeamSummary: () => api.get('/analytics/team-summary').then((r) => r.data),
};

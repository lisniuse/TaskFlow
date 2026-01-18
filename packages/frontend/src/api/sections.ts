import api from './client';

export const getSections = async (teamId?: number) => {
  const params = teamId ? { teamId } : {};
  const response = await api.get('/sections', { params });
  return response.data;
};

export const createSection = async (data: { name: string; teamId: number }) => {
  const response = await api.post('/sections', data);
  return response.data;
};

export const updateSection = async (id: number, data: any) => {
  const response = await api.patch(`/sections/${id}`, data);
  return response.data;
};

export const deleteSection = async (id: number) => {
  const response = await api.delete(`/sections/${id}`);
  return response.data;
};

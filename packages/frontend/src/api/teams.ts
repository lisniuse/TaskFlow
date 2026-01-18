import api from './client';

export const getTeams = async () => {
  const response = await api.get('/teams');
  return response.data;
};

export const createTeam = async (data: any) => {
  const response = await api.post('/teams', data);
  return response.data;
};

export const addMember = async (teamId: number, userId: number) => {
  const response = await api.post(`/teams/${teamId}/members`, { userId });
  return response.data;
};

export const removeMember = async (teamId: number, userId: number) => {
  const response = await api.delete(`/teams/${teamId}/members/${userId}`);
  return response.data;
};

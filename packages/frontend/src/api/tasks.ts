import api from './client';

export const getTasks = async (params: any) => {
  const response = await api.get('/tasks', { params });
  return response.data;
};

export const createTask = async (data: any) => {
  const response = await api.post('/tasks', data);
  return response.data;
};

export const updateTask = async (id: number, data: any) => {
  const response = await api.patch(`/tasks/${id}`, data);
  return response.data;
};

export const deleteTask = async (id: number) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};

export const getTask = async (id: number) => {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
}

export const addComment = async (id: number, content: string) => {
    const response = await api.post(`/tasks/${id}/comments`, { content });
    return response.data;
}

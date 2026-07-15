import client from './client';

export const getDepartments = () => client.get('/departments').then((res) => res.data);

export const createDepartment = (data) =>
  client.post('/departments', data).then((res) => res.data);

export const updateDepartment = (id, data) =>
  client.put(`/departments/${id}`, data).then((res) => res.data);

export const deleteDepartment = (id) =>
  client.delete(`/departments/${id}`).then((res) => res.data);

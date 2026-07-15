import client from './client';

export const getEmployees = (params = {}) =>
  client.get('/employees', { params }).then((res) => res.data);

export const createEmployee = (data) =>
  client.post('/employees', data).then((res) => res.data);

export const updateEmployee = (id, data) =>
  client.put(`/employees/${id}`, data).then((res) => res.data);

export const deleteEmployee = (id) =>
  client.delete(`/employees/${id}`).then((res) => res.data);

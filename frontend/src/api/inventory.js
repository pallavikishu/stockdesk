import client from './client';

export const getInventory = (params = {}) =>
  client.get('/inventory', { params }).then((res) => res.data);

export const getLowStockAlerts = () =>
  client.get('/inventory/alerts').then((res) => res.data);

export const createInventoryItem = (data) =>
  client.post('/inventory', data).then((res) => res.data);

export const updateInventoryItem = (id, data) =>
  client.put(`/inventory/${id}`, data).then((res) => res.data);

export const adjustStock = (id, delta) =>
  client.patch(`/inventory/${id}/adjust`, { delta }).then((res) => res.data);

export const deleteInventoryItem = (id) =>
  client.delete(`/inventory/${id}`).then((res) => res.data);

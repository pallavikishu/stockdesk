import { useState, useEffect, useCallback } from 'react';
import InventoryModal from '../components/InventoryModal';
import AlertBanner from '../components/AlertBanner';
import {
  getInventory,
  getLowStockAlerts,
  createInventoryItem,
  updateInventoryItem,
  adjustStock,
  deleteInventoryItem,
} from '../api/inventory';
import { getDepartments } from '../api/departments';

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [modalItem, setModalItem] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    try {
      const [itemsData, alertsData, deptData] = await Promise.all([
        getInventory(),
        getLowStockAlerts(),
        getDepartments(),
      ]);
      setItems(itemsData);
      setAlerts(alertsData);
      setDepartments(deptData);
    } catch {
      setError('Could not load inventory data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSave = async (payload) => {
    try {
      if (modalItem?.id) {
        await updateInventoryItem(modalItem.id, payload);
      } else {
        await createInventoryItem(payload);
      }
      setModalItem(null);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save item.');
    }
  };

  const handleAdjust = async (id, delta) => {
    try {
      await adjustStock(id, delta);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not adjust stock.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this inventory item?')) return;
    await deleteInventoryItem(id);
    setModalItem(null);
    loadAll();
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Inventory</h2>
        <button className="btn-primary btn-small" onClick={() => setModalItem({})}>
          + Add Item
        </button>
      </div>

      <AlertBanner items={alerts} />

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <p className="loading-text">Loading inventory...</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>SKU</th>
              <th>Quantity</th>
              <th>Reorder At</th>
              <th>Unit Price</th>
              <th>Department</th>
              <th>Adjust</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr><td colSpan={7} className="empty-hint">No inventory items yet.</td></tr>
            )}
            {items.map((item) => (
              <tr key={item.id} className={item.lowStock ? 'row-low-stock' : ''}>
                <td className="clickable-row" onClick={() => setModalItem(item)}>{item.name}</td>
                <td>{item.sku}</td>
                <td>{item.quantity}</td>
                <td>{item.reorderThreshold}</td>
                <td>₹{Number(item.unitPrice).toFixed(2)}</td>
                <td>{item.department?.name || '—'}</td>
                <td className="adjust-cell">
                  <button className="btn-icon" onClick={() => handleAdjust(item.id, -1)} title="Remove one">−</button>
                  <button className="btn-icon" onClick={() => handleAdjust(item.id, 1)} title="Add one">+</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {modalItem !== null && (
        <InventoryModal
          item={modalItem}
          departments={departments}
          onClose={() => setModalItem(null)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

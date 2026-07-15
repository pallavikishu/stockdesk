import { useState, useEffect } from 'react';

export default function InventoryModal({ item, departments, onClose, onSave, onDelete }) {
  const isEditing = Boolean(item?.id);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [reorderThreshold, setReorderThreshold] = useState(10);
  const [unitPrice, setUnitPrice] = useState('');
  const [departmentId, setDepartmentId] = useState('');

  useEffect(() => {
    setName(item?.name || '');
    setSku(item?.sku || '');
    setQuantity(item?.quantity ?? 0);
    setReorderThreshold(item?.reorderThreshold ?? 10);
    setUnitPrice(item?.unitPrice ?? '');
    setDepartmentId(item?.department?.id || '');
  }, [item]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      name,
      sku,
      quantity: Number(quantity),
      reorderThreshold: Number(reorderThreshold),
      unitPrice: Number(unitPrice),
      departmentId: departmentId || null,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{isEditing ? 'Edit Item' : 'New Inventory Item'}</h3>
        <form onSubmit={handleSubmit} className="entity-form">
          <label>Item name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required autoFocus />

          <label>SKU</label>
          <input value={sku} onChange={(e) => setSku(e.target.value)} required disabled={isEditing} />

          <div className="form-row">
            <div>
              <label>Quantity</label>
              <input type="number" min="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
            </div>
            <div>
              <label>Reorder threshold</label>
              <input type="number" min="0" value={reorderThreshold} onChange={(e) => setReorderThreshold(e.target.value)} required />
            </div>
          </div>

          <div className="form-row">
            <div>
              <label>Unit price</label>
              <input type="number" step="0.01" min="0" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} required />
            </div>
            <div>
              <label>Department</label>
              <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
                <option value="">Unassigned</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-actions">
            {isEditing && (
              <button type="button" className="btn-danger" onClick={() => onDelete(item.id)}>
                Delete
              </button>
            )}
            <div className="modal-actions-right">
              <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn-primary">
                {isEditing ? 'Save Changes' : 'Add Item'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

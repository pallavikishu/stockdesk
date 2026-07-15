import { useState, useEffect } from 'react';

export default function EmployeeModal({ employee, departments, onClose, onSave, onDelete, canEdit }) {
  const isEditing = Boolean(employee?.id);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [position, setPosition] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [hireDate, setHireDate] = useState('');
  const [status, setStatus] = useState('ACTIVE');

  useEffect(() => {
    setFirstName(employee?.firstName || '');
    setLastName(employee?.lastName || '');
    setEmail(employee?.email || '');
    setPhone(employee?.phone || '');
    setPosition(employee?.position || '');
    setDepartmentId(employee?.department?.id || '');
    setHireDate(employee?.hireDate || '');
    setStatus(employee?.status || 'ACTIVE');
  }, [employee]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      firstName,
      lastName,
      email,
      phone,
      position,
      departmentId: departmentId || null,
      hireDate: hireDate || null,
      status,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{isEditing ? 'Edit Employee' : 'New Employee'}</h3>
        <form onSubmit={handleSubmit} className="entity-form">
          <div className="form-row">
            <div>
              <label>First name</label>
              <input value={firstName} onChange={(e) => setFirstName(e.target.value)} required disabled={!canEdit} autoFocus />
            </div>
            <div>
              <label>Last name</label>
              <input value={lastName} onChange={(e) => setLastName(e.target.value)} required disabled={!canEdit} />
            </div>
          </div>

          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={!canEdit} />

          <label>Phone</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} disabled={!canEdit} />

          <label>Position</label>
          <input value={position} onChange={(e) => setPosition(e.target.value)} required disabled={!canEdit} />

          <div className="form-row">
            <div>
              <label>Department</label>
              <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} disabled={!canEdit}>
                <option value="">Unassigned</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} disabled={!canEdit}>
                <option value="ACTIVE">Active</option>
                <option value="ON_LEAVE">On Leave</option>
                <option value="TERMINATED">Terminated</option>
              </select>
            </div>
          </div>

          <label>Hire date</label>
          <input type="date" value={hireDate} onChange={(e) => setHireDate(e.target.value)} disabled={!canEdit} />

          <div className="modal-actions">
            {isEditing && canEdit && (
              <button type="button" className="btn-danger" onClick={() => onDelete(employee.id)}>
                Delete
              </button>
            )}
            <div className="modal-actions-right">
              <button type="button" className="btn-ghost" onClick={onClose}>
                {canEdit ? 'Cancel' : 'Close'}
              </button>
              {canEdit && (
                <button type="submit" className="btn-primary">
                  {isEditing ? 'Save Changes' : 'Add Employee'}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

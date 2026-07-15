import { useState, useEffect, useCallback } from 'react';
import EmployeeModal from '../components/EmployeeModal';
import { useAuth } from '../context/AuthContext';
import { getEmployees, createEmployee, updateEmployee, deleteEmployee } from '../api/employees';
import { getDepartments } from '../api/departments';

const STATUS_LABELS = {
  ACTIVE: 'Active',
  ON_LEAVE: 'On Leave',
  TERMINATED: 'Terminated',
};

export default function Employees() {
  const { hasRole } = useAuth();
  const canEdit = hasRole('ADMIN', 'MANAGER');

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [modalEmployee, setModalEmployee] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadEmployees = useCallback(async (query) => {
    try {
      const data = await getEmployees(query ? { search: query } : {});
      setEmployees(data);
    } catch {
      setError('Could not load employees.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getDepartments().then(setDepartments).catch(() => setError('Could not load departments.'));
    loadEmployees('');
  }, [loadEmployees]);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearch(value);
    loadEmployees(value);
  };

  const handleSave = async (payload) => {
    try {
      if (modalEmployee?.id) {
        const updated = await updateEmployee(modalEmployee.id, payload);
        setEmployees((prev) => prev.map((emp) => (emp.id === updated.id ? updated : emp)));
      } else {
        const created = await createEmployee(payload);
        setEmployees((prev) => [...prev, created]);
      }
      setModalEmployee(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save employee.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this employee record?')) return;
    await deleteEmployee(id);
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    setModalEmployee(null);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Employees</h2>
        <div className="page-header-actions">
          <input
            className="search-input"
            placeholder="Search by name..."
            value={search}
            onChange={handleSearch}
          />
          {canEdit && (
            <button className="btn-primary btn-small" onClick={() => setModalEmployee({})}>
              + Add Employee
            </button>
          )}
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <p className="loading-text">Loading employees...</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Position</th>
              <th>Department</th>
              <th>Status</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 && (
              <tr><td colSpan={5} className="empty-hint">No employees found.</td></tr>
            )}
            {employees.map((emp) => (
              <tr key={emp.id} onClick={() => setModalEmployee(emp)} className="clickable-row">
                <td>{emp.firstName} {emp.lastName}</td>
                <td>{emp.position}</td>
                <td>{emp.department?.name || '—'}</td>
                <td>
                  <span className={`status-pill status-${emp.status?.toLowerCase()}`}>
                    {STATUS_LABELS[emp.status] || emp.status}
                  </span>
                </td>
                <td>{emp.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {modalEmployee !== null && (
        <EmployeeModal
          employee={modalEmployee}
          departments={departments}
          canEdit={canEdit}
          onClose={() => setModalEmployee(null)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

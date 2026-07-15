import { useState } from 'react';
import Navbar from '../components/Navbar';
import Employees from './Employees';
import Inventory from './Inventory';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('employees');

  return (
    <div className="dashboard">
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="dashboard-body">
        {activeTab === 'employees' ? <Employees /> : <Inventory />}
      </main>
    </div>
  );
}

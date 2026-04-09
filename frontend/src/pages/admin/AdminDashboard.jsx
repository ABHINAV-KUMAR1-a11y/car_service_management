import React from 'react';
import { Users, ClipboardList, TrendingUp, AlertCircle } from 'lucide-react';

const AdminDashboard = () => {
  // Mock Data
  const stats = { customers: 120, bookings: 450, revenue: 15400, pending: 12 };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl">Admin Dashboard</h1>
        <p className="text-muted">System metrics and oversight.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4">
        <div className="card flex items-center gap-4">
          <div className="bg-primary-light text-primary p-4 rounded-full">
            <Users size={32} />
          </div>
          <div>
            <p className="text-muted text-sm font-medium">Total Customers</p>
            <h2 className="text-2xl mt-1">{stats.customers}</h2>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="bg-info text-info p-4 rounded-full" style={{backgroundColor: '#dbeafe', color: '#1e40af'}}>
            <ClipboardList size={32} />
          </div>
          <div>
            <p className="text-muted text-sm font-medium">Total Bookings</p>
            <h2 className="text-2xl mt-1">{stats.bookings}</h2>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="bg-success text-success p-4 rounded-full" style={{backgroundColor: '#d1fae5', color: '#065f46'}}>
            <TrendingUp size={32} />
          </div>
          <div>
            <p className="text-muted text-sm font-medium">Revenue</p>
            <h2 className="text-2xl mt-1">${stats.revenue}</h2>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="bg-warning text-warning p-4 rounded-full" style={{backgroundColor: '#fef3c7'}}>
            <AlertCircle size={32} />
          </div>
          <div>
            <p className="text-muted text-sm font-medium">Pending Approvals</p>
            <h2 className="text-2xl mt-1">{stats.pending}</h2>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;

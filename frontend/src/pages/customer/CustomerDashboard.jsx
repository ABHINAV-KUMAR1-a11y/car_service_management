import React, { useEffect, useState } from 'react';
import { ClipboardList, Wrench, CreditCard } from 'lucide-react';
import api from '../../services/api';

const CustomerDashboard = () => {
  const [stats, setStats] = useState({ bookings: 0, activeServices: 0, unpaidBills: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app we'd fetch these from the backend
    // Since distinct stat endpoints are not provided, we mock it 
    // or fetch list endpoints and calculate the stats.
    setTimeout(() => {
      setStats({ bookings: 4, activeServices: 1, unpaidBills: 1 });
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) return <div className="loading-spinner"></div>;

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl">Customer Dashboard</h1>
        <p className="text-muted">Welcome back! Here is your service overview.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3">
        <div className="card flex items-center gap-4">
          <div className="bg-primary-light text-primary p-4 rounded-full">
            <ClipboardList size={32} />
          </div>
          <div>
            <p className="text-muted text-sm font-medium">Total Bookings</p>
            <h2 className="text-2xl mt-1">{stats.bookings}</h2>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="bg-warning text-warning p-4 rounded-full" style={{backgroundColor: '#fef3c7'}}>
            <Wrench size={32} />
          </div>
          <div>
            <p className="text-muted text-sm font-medium">Active Services</p>
            <h2 className="text-2xl mt-1">{stats.activeServices}</h2>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="bg-danger text-danger p-4 rounded-full" style={{backgroundColor: '#fee2e2'}}>
            <CreditCard size={32} />
          </div>
          <div>
            <p className="text-muted text-sm font-medium">Pending Payments</p>
            <h2 className="text-2xl mt-1">{stats.unpaidBills}</h2>
          </div>
        </div>
      </div>
      
      {/* Recent Activity Mockup */}
      <div className="card mt-6">
        <h3 className="mb-4">Recent Bookings</h3>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Vehicle</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>#BKG-101</td>
                <td>Honda Civic (JH-01-XX)</td>
                <td>Oct 20, 2023</td>
                <td><span className="badge badge-warning">In Progress</span></td>
              </tr>
              <tr>
                <td>#BKG-100</td>
                <td>Toyota Corolla (UP-16-AB)</td>
                <td>Oct 10, 2023</td>
                <td><span className="badge badge-success">Completed</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default CustomerDashboard;

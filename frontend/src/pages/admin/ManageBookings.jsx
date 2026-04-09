import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);

  const fetchBookings = async () => {
    try {
      const [bRes, cRes, vRes, uRes] = await Promise.all([
        api.get('/bookings/'),
        api.get('/customers/'),
        api.get('/vehicles/'),
        api.get('/users/')
      ]);
      const customers = cRes.data;
      const vehicles = vRes.data;
      const users = uRes.data;

      const mapped = bRes.data.map(b => {
        const c = customers.find(cust => cust.id === b.customer_id);
        const u = c ? users.find(usr => usr.id === c.user_id) : null;
        const v = vehicles.find(veh => veh.id === b.vehicle_id);
        
        return {
          ...b,
          customer_name: u ? u.full_name : `Customer ${b.customer_id}`,
          customer_email: u ? u.email : 'No email',
          vehicle: v ? `${v.make} ${v.model}` : `Vehicle ${b.vehicle_id}`,
          service_type: b.service_types ? b.service_types.join(", ") : "N/A"
        };
      });
      setBookings(mapped);
    } catch(err) {
      console.error("Error fetching bookings", err);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/bookings/${id}`, { status });
      setBookings(bookings.map(b => b.id === id ? { ...b, status } : b));
      alert('Status updated successfully');
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.response?.data?.message || err.message;
      alert(`Error updating status: ${errorMsg}`);
    }
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl">Manage Bookings</h1>
        <p className="text-muted">Review, assign, and update booking statuses.</p>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>BKG ID</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Service Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.id}>
                  <td>#{b.id}</td>
                  <td>
                    <div>{b.customer_name}</div>
                    <div className="text-sm text-muted">{b.customer_email}</div>
                  </td>
                  <td>{b.vehicle}</td>
                  <td>{b.service_type}</td>
                  <td>
                    <span className={`badge ${b.status === 'Requested' ? 'badge-warning' : 'badge-success'}`}>
                      {b.status}
                    </span>
                  </td>
                  <td>
                    <select 
                      className="form-control" 
                      style={{padding: '0.25rem', height: 'auto', display: 'inline-block', width: 'auto'}}
                      value={b.status}
                      onChange={(e) => updateStatus(b.id, e.target.value)}
                    >
                      <option value="Requested">Requested</option>
                      <option value="Quote Sent">Quote Sent</option>
                      <option value="Approved">Approved</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default ManageBookings;

import React, { useState } from 'react';
import api from '../../services/api';
import { CreditCard, Plus, CheckCircle } from 'lucide-react';

const AdminBilling = () => {
  const [formData, setFormData] = useState({ booking_id: '', total_amount: '', discount: 0 });
  const [loading, setLoading] = useState(false);
  const [bills, setBills] = useState([
    { id: 501, booking_id: 101, total_amount: 150.00, discount: 0, status: 'Pending' }
  ]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        quote_id: parseInt(formData.booking_id),
        final_amount: parseFloat(formData.total_amount),
        discount_percentage: parseFloat(formData.discount),
        notes: "Generated Bill"
      };
      const res = await api.post('/billings/', payload);
      setBills([...bills, { ...res.data, status: 'Pending' }]);
      setFormData({ booking_id: '', total_amount: '', discount: 0 });
      alert('Invoice generated');
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.detail || 'Error generating invoice';
      alert(`Error: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const markPaid = async (id) => {
    try {
      await api.put(`/billings/${id}`, { status: 'Paid' });
      setBills(bills.map(b => b.id === id ? { ...b, status: 'Paid' } : b));
      alert('Marked as Paid');
    } catch (err) {
      alert('Error updating status');
    }
  };

  return (
    <>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl">Billing & Invoices</h1>
          <p className="text-muted">Generate final bills and track payments.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="card md:col-span-1">
          <h3 className="mb-4 flex items-center gap-2"><CreditCard size={18}/> Generate Invoice</h3>
          <form onSubmit={handleGenerate}>
            <div className="form-group">
              <label className="form-label">Booking ID</label>
              <input type="number" className="form-control" required value={formData.booking_id} onChange={e => setFormData({...formData, booking_id: e.target.value})}/>
            </div>
            <div className="form-group">
              <label className="form-label">Total Amount ($)</label>
              <input type="number" step="0.01" className="form-control" required value={formData.total_amount} onChange={e => setFormData({...formData, total_amount: e.target.value})}/>
            </div>
            <div className="form-group">
              <label className="form-label">Discount ($)</label>
              <input type="number" step="0.01" className="form-control" value={formData.discount} onChange={e => setFormData({...formData, discount: e.target.value})}/>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
               <Plus size={16}/> {loading ? 'Processing...' : 'Generate Invoice'}
            </button>
          </form>
        </div>

        <div className="card md:col-span-2">
          <h3 className="mb-4">Recent Invoices</h3>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>INV ID</th>
                  <th>BKG ID</th>
                  <th>Gross Total</th>
                  <th>Discount</th>
                  <th>Final</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bills.map(b => (
                  <tr key={b.id}>
                    <td>#{b.id}</td>
                    <td>#{b.booking_id}</td>
                    <td>${Number(b.total_amount).toFixed(2)}</td>
                    <td>${Number(b.discount).toFixed(2)}</td>
                    <td>${(Number(b.total_amount) - Number(b.discount)).toFixed(2)}</td>
                    <td>
                      <span className={`badge ${b.status === 'Paid' ? 'badge-success' : 'badge-danger'}`}>
                        {b.status}
                      </span>
                    </td>
                    <td>
                        {b.status === 'Pending' && (
                          <button className="btn btn-secondary" style={{padding: '0.25rem 0.5rem', color: 'var(--success)', borderColor: 'var(--success)'}} onClick={() => markPaid(b.id)}>
                            <CheckCircle size={14}/> Paid
                          </button>
                        )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminBilling;

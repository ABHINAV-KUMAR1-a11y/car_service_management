import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { Send, Plus, FileText, RefreshCw, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const map = {
    draft:    { cls: 'badge-info',    label: 'Draft' },
    sent:     { cls: 'badge-warning', label: 'Sent – Awaiting Response' },
    approved: { cls: 'badge-success', label: 'Approved ✓' },
    rejected: { cls: 'badge-danger',  label: 'Rejected ✗' },
  };
  const { cls, label } = map[status?.toLowerCase()] || { cls: 'badge-info', label: status };
  return <span className={`badge ${cls}`}>{label}</span>;
};

const AdminQuotes = () => {
  const [formData, setFormData]   = useState({ booking_id: '', total_amount: '', description: '' });
  const [loading, setLoading]     = useState(false);
  const [sending, setSending]     = useState(null);   // quote id being sent
  const [quotes, setQuotes]       = useState([]);
  const [fetching, setFetching]   = useState(true);
  const [error, setError]         = useState('');

  const fetchQuotes = useCallback(async () => {
    setFetching(true);
    setError('');
    try {
      const res = await api.get('/quotes/admin/details');
      setQuotes(res.data);
    } catch (err) {
      // Fallback: plain quotes without join info
      try {
        const res2 = await api.get('/quotes/');
        setQuotes(res2.data);
      } catch {
        setError('Failed to load quotes.');
      }
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => { fetchQuotes(); }, [fetchQuotes]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.booking_id || !formData.total_amount || !formData.description) {
      alert('Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        booking_id:       parseInt(formData.booking_id),
        estimated_amount: parseFloat(formData.total_amount),
        description:      formData.description,
      };
      await api.post('/quotes/', payload);
      setFormData({ booking_id: '', total_amount: '', description: '' });
      await fetchQuotes();
      alert('Quote created successfully!');
    } catch (err) {
      alert('Error creating quote: ' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (id) => {
    setSending(id);
    try {
      await api.post(`/quotes/${id}/send`);
      await fetchQuotes();
      alert('Quote sent to customer! An email notification has been dispatched.');
    } catch (err) {
      alert('Error sending quote: ' + (err.response?.data?.detail || err.message));
    } finally {
      setSending(null);
    }
  };

  return (
    <>
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl">Manage Quotes</h1>
          <p className="text-muted">Create quotes for bookings and send them to customers for approval.</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchQuotes} disabled={fetching} style={{display:'flex',alignItems:'center',gap:'0.4rem'}}>
          <RefreshCw size={16} className={fetching ? 'spin' : ''} /> Refresh
        </button>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'1fr 2fr', gap:'1.5rem'}}>
        {/* ─── Create Quote Form ─── */}
        <div className="card" style={{borderTop:'3px solid var(--primary)'}}>
          <h3 className="mb-4" style={{display:'flex',alignItems:'center',gap:'0.5rem'}}>
            <FileText size={18}/> Create New Quote
          </h3>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">Booking ID</label>
              <input
                id="quote-booking-id"
                type="number"
                className="form-control"
                placeholder="e.g. 5"
                required
                value={formData.booking_id}
                onChange={e => setFormData({...formData, booking_id: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Estimated Amount (₹)</label>
              <input
                id="quote-amount"
                type="number"
                step="0.01"
                min="0"
                className="form-control"
                placeholder="e.g. 2500.00"
                required
                value={formData.total_amount}
                onChange={e => setFormData({...formData, total_amount: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Description / Services</label>
              <textarea
                id="quote-description"
                className="form-control"
                rows={3}
                placeholder="e.g. Oil change, brake pad replacement, wheel alignment"
                required
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                style={{resize:'vertical'}}
              />
            </div>
            <button id="create-quote-btn" type="submit" className="btn btn-primary" disabled={loading} style={{width:'100%'}}>
              <Plus size={16}/> {loading ? 'Creating…' : 'Create Draft Quote'}
            </button>
          </form>

          {/* Legend */}
          <div style={{marginTop:'1.5rem', padding:'0.75rem', background:'var(--bg-secondary)', borderRadius:'8px', fontSize:'0.8rem'}}>
            <p style={{marginBottom:'0.4rem', fontWeight:600}}>Quote Status Flow:</p>
            <div style={{display:'flex',flexDirection:'column',gap:'0.25rem'}}>
              {[
                ['Draft',    'badge-info',    'Quote created, not yet sent'],
                ['Sent',     'badge-warning', 'Email sent, awaiting customer response'],
                ['Approved', 'badge-success', 'Customer approved – proceed with service'],
                ['Rejected', 'badge-danger',  'Customer rejected – follow up needed'],
              ].map(([s,c,d]) => (
                <div key={s} style={{display:'flex',alignItems:'center',gap:'0.5rem'}}>
                  <span className={`badge ${c}`} style={{fontSize:'0.7rem'}}>{s}</span>
                  <span className="text-muted">{d}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ─── Quotes Table ─── */}
        <div className="card">
          <h3 className="mb-4">All Quotes</h3>

          {error && (
            <div style={{display:'flex',alignItems:'center',gap:'0.5rem',color:'var(--danger)',marginBottom:'1rem'}}>
              <AlertCircle size={16}/> {error}
            </div>
          )}

          {fetching ? (
            <div className="text-center text-muted" style={{padding:'2rem'}}>Loading quotes…</div>
          ) : quotes.length === 0 ? (
            <div className="text-center text-muted" style={{padding:'2rem'}}>
              No quotes found. Create your first quote using the form.
            </div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Booking</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Services</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {quotes.map(q => (
                    <tr key={q.id}>
                      <td style={{fontWeight:600}}>Q{q.id}</td>
                      <td>
                        <span className="text-primary" style={{fontWeight:600}}>#{q.booking_id}</span>
                      </td>
                      <td>
                        {q.customer_name ? (
                          <div>
                            <div style={{fontWeight:500}}>{q.customer_name}</div>
                            <div className="text-muted" style={{fontSize:'0.75rem'}}>{q.customer_email}</div>
                          </div>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td style={{fontWeight:600}}>₹{Number(q.estimated_amount).toFixed(2)}</td>
                      <td>
                        <span style={{fontSize:'0.8rem', maxWidth:'140px', display:'block', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}} title={q.description}>
                          {q.description}
                        </span>
                      </td>
                      <td>
                        <StatusBadge status={q.status} />
                        {q.customer_notes && (
                          <div className="text-muted" style={{fontSize:'0.7rem', marginTop:'0.2rem', fontStyle:'italic'}}>
                            "{q.customer_notes}"
                          </div>
                        )}
                      </td>
                      <td>
                        {q.status === 'draft' && (
                          <button
                            id={`send-quote-${q.id}`}
                            className="btn btn-primary"
                            style={{padding:'0.3rem 0.8rem', fontSize:'0.8rem', display:'flex', alignItems:'center', gap:'0.3rem'}}
                            disabled={sending === q.id}
                            onClick={() => handleSend(q.id)}
                          >
                            <Send size={13}/>
                            {sending === q.id ? 'Sending…' : 'Send to Customer'}
                          </button>
                        )}
                        {q.status === 'sent' && (
                          <div style={{display:'flex',alignItems:'center',gap:'0.3rem',color:'var(--warning)',fontSize:'0.8rem'}}>
                            <Clock size={13}/> Pending response
                          </div>
                        )}
                        {q.status === 'approved' && (
                          <div style={{display:'flex',alignItems:'center',gap:'0.3rem',color:'var(--success)',fontSize:'0.8rem'}}>
                            <CheckCircle size={13}/> Approved
                          </div>
                        )}
                        {q.status === 'rejected' && (
                          <div style={{display:'flex',alignItems:'center',gap:'0.3rem',color:'var(--danger)',fontSize:'0.8rem'}}>
                            <XCircle size={13}/> Rejected
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .badge-success { background: rgba(16,185,129,0.15); color: #10b981; }
        .badge-danger  { background: rgba(239,68,68,0.15);  color: #ef4444; }
        .badge-warning { background: rgba(245,158,11,0.15); color: #f59e0b; }
        .badge-info    { background: rgba(99,102,241,0.15); color: #6366f1; }
      `}</style>
    </>
  );
};

export default AdminQuotes;

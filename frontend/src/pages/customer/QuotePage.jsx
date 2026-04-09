import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { Check, X, RefreshCw, Clock, CheckCircle, XCircle, FileText, MessageSquare } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const map = {
    draft:    { cls: 'badge-info',    icon: null,                           label: 'Draft' },
    sent:     { cls: 'badge-warning', icon: <Clock size={12}/>,             label: 'Awaiting Your Response' },
    approved: { cls: 'badge-success', icon: <CheckCircle size={12}/>,       label: 'Approved' },
    rejected: { cls: 'badge-danger',  icon: <XCircle size={12}/>,           label: 'Rejected' },
  };
  const { cls, icon, label } = map[status?.toLowerCase()] || { cls: 'badge-info', icon: null, label: status };
  return (
    <span className={`badge ${cls}`} style={{display:'inline-flex',alignItems:'center',gap:'0.3rem'}}>
      {icon} {label}
    </span>
  );
};

const QuotePage = () => {
  const [quotes, setQuotes]               = useState([]);
  const [selectedId, setSelectedId]       = useState('');
  const [loading, setLoading]             = useState(false);
  const [fetching, setFetching]           = useState(true);
  const [notes, setNotes]                 = useState('');
  const [showNotes, setShowNotes]         = useState(false);
  const [pendingAction, setPendingAction] = useState(null); // 'approve' | 'reject'

  const userId = localStorage.getItem('user_id');

  const fetchQuotes = useCallback(async () => {
    setFetching(true);
    try {
      const res = await api.get(`/quotes/customer/${userId}`);
      setQuotes(res.data);
      if (res.data.length > 0) {
        setSelectedId(res.data[0].id.toString());
      }
    } catch (err) {
      console.error('Error fetching quotes:', err);
    } finally {
      setFetching(false);
    }
  }, [userId]);

  useEffect(() => { fetchQuotes(); }, [fetchQuotes]);

  const selectedQuote = quotes.find(q => q.id.toString() === selectedId);

  // Show notes dialog before confirming action
  const initiateAction = (action) => {
    setPendingAction(action);
    setNotes('');
    setShowNotes(true);
  };

  const confirmAction = async () => {
    if (!selectedQuote || !pendingAction) return;
    setLoading(true);
    setShowNotes(false);
    try {
      const isApproved = pendingAction === 'approve';
      await api.post(`/quotes/${selectedQuote.id}/approve`, {
        is_approved:    isApproved,
        customer_notes: notes || null,
      });
      alert(isApproved
        ? '✅ Quote Approved! Our team will proceed with the service.'
        : '❌ Quote Rejected. Our team will contact you shortly.');
      await fetchQuotes();
    } catch (err) {
      alert('Error: ' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
      setPendingAction(null);
      setNotes('');
    }
  };

  const canRespond = selectedQuote?.status?.toLowerCase() === 'sent';

  return (
    <div style={{maxWidth:'800px', margin:'0 auto'}}>
      {/* Page header */}
      <div className="mb-6" style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start'}}>
        <div>
          <h1 className="text-2xl">My Service Quotes</h1>
          <p className="text-muted">Review quotes sent by our service team and approve or reject them.</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchQuotes} disabled={fetching}
          style={{display:'flex', alignItems:'center', gap:'0.4rem'}}>
          <RefreshCw size={16} className={fetching ? 'spin' : ''}/> Refresh
        </button>
      </div>

      {/* Loading */}
      {fetching && (
        <div className="card text-center text-muted" style={{padding:'2rem'}}>
          Loading your quotes…
        </div>
      )}

      {/* No quotes */}
      {!fetching && quotes.length === 0 && (
        <div className="card text-center" style={{padding:'3rem'}}>
          <FileText size={48} className="text-muted" style={{margin:'0 auto 1rem'}}/>
          <h3>No Quotes Yet</h3>
          <p className="text-muted">No service quotes have been sent to you yet. Check back after your booking is reviewed.</p>
        </div>
      )}

      {/* Quote selector */}
      {!fetching && quotes.length > 0 && (
        <>
          {quotes.length > 1 && (
            <div className="card mb-4">
              <label className="form-label">Select a Quote</label>
              <select
                id="quote-selector"
                className="form-control"
                value={selectedId}
                onChange={e => setSelectedId(e.target.value)}
              >
                {quotes.map(q => (
                  <option key={q.id} value={q.id}>
                    Quote #{q.id} — Booking #{q.booking_id} — ₹{Number(q.estimated_amount).toFixed(2)} ({q.status})
                  </option>
                ))}
              </select>
            </div>
          )}

          {selectedQuote && (
            <div className="card">
              {/* Quote header */}
              <div style={{
                display:'flex', justifyContent:'space-between', alignItems:'center',
                marginBottom:'1.5rem', paddingBottom:'1rem',
                borderBottom:'1px solid var(--border-color)'
              }}>
                <div>
                  <h2 style={{margin:0}}>Quote #{selectedQuote.id}</h2>
                  <p className="text-muted" style={{margin:'0.25rem 0 0', fontSize:'0.9rem'}}>
                    For Booking #{selectedQuote.booking_id}
                    {selectedQuote.service_types && (
                      <> &mdash; {Array.isArray(selectedQuote.service_types)
                        ? selectedQuote.service_types.join(', ')
                        : selectedQuote.service_types}
                      </>
                    )}
                  </p>
                </div>
                <StatusBadge status={selectedQuote.status} />
              </div>

              {/* Quote body */}
              <table className="table" style={{marginBottom:'1.5rem'}}>
                <thead>
                  <tr>
                    <th>Services / Description</th>
                    <th style={{textAlign:'right'}}>Estimated Cost</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{selectedQuote.description}</td>
                    <td style={{textAlign:'right'}}>₹{Number(selectedQuote.estimated_amount).toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{fontWeight:700}}>Total Estimated Amount</td>
                    <td style={{textAlign:'right', fontWeight:700, fontSize:'1.2rem', color:'var(--primary)'}}>
                      ₹{Number(selectedQuote.estimated_amount).toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Customer notes (if already responded) */}
              {selectedQuote.customer_notes && (
                <div style={{
                  padding:'0.75rem 1rem', borderRadius:'8px', marginBottom:'1rem',
                  background: selectedQuote.status === 'approved'
                    ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                  border: `1px solid ${selectedQuote.status === 'approved' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                  fontSize:'0.9rem'
                }}>
                  <strong>Your note:</strong> {selectedQuote.customer_notes}
                </div>
              )}

              {/* Action area — only when status is 'sent' */}
              {canRespond ? (
                <div style={{
                  paddingTop:'1.25rem', borderTop:'1px solid var(--border-color)',
                  display:'flex', flexDirection:'column', gap:'1rem'
                }}>
                  <p style={{margin:0, fontSize:'0.9rem', color:'var(--text-muted)'}}>
                    Please review the quote above and choose an action:
                  </p>
                  <div style={{display:'flex', gap:'1rem', justifyContent:'flex-end'}}>
                    <button
                      id="reject-quote-btn"
                      className="btn btn-secondary"
                      disabled={loading}
                      onClick={() => initiateAction('reject')}
                      style={{display:'flex', alignItems:'center', gap:'0.4rem', borderColor:'var(--danger)', color:'var(--danger)'}}
                    >
                      <X size={18}/> Reject Quote
                    </button>
                    <button
                      id="approve-quote-btn"
                      className="btn btn-primary"
                      disabled={loading}
                      onClick={() => initiateAction('approve')}
                      style={{display:'flex', alignItems:'center', gap:'0.4rem'}}
                    >
                      <Check size={18}/> Approve Quote
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{
                  paddingTop:'1rem', borderTop:'1px solid var(--border-color)',
                  fontSize:'0.85rem', color:'var(--text-muted)', textAlign:'center'
                }}>
                  {selectedQuote.status === 'approved' && '✅ You approved this quote. We will proceed with the service.'}
                  {selectedQuote.status === 'rejected' && '❌ You rejected this quote. Our team will follow up with you.'}
                  {selectedQuote.status === 'draft'    && 'This quote has not been sent to you yet.'}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ── Confirmation Dialog (Notes) ── */}
      {showNotes && (
        <div style={{
          position:'fixed', inset:0, background:'rgba(0,0,0,0.6)',
          display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000
        }}>
          <div className="card" style={{width:'420px', maxWidth:'90vw'}}>
            <h3 style={{display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'1rem'}}>
              <MessageSquare size={20}/>
              {pendingAction === 'approve' ? 'Approve Quote' : 'Reject Quote'}
            </h3>
            <p className="text-muted" style={{fontSize:'0.9rem', marginBottom:'1rem'}}>
              {pendingAction === 'approve'
                ? 'Are you sure you want to approve this quote? Our team will proceed with the service.'
                : 'Are you sure you want to reject this quote? Please let us know why (optional).'}
            </p>

            <div className="form-group">
              <label className="form-label">Additional Note (optional)</label>
              <textarea
                className="form-control"
                rows={3}
                placeholder={pendingAction === 'approve'
                  ? 'e.g. Please schedule in the morning…'
                  : 'e.g. Price is too high, please revise…'}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                style={{resize:'vertical'}}
              />
            </div>

            <div style={{display:'flex', gap:'1rem', justifyContent:'flex-end', marginTop:'1rem'}}>
              <button className="btn btn-secondary" onClick={() => { setShowNotes(false); setPendingAction(null); }}>
                Cancel
              </button>
              <button
                className={`btn ${pendingAction === 'approve' ? 'btn-primary' : 'btn-secondary'}`}
                style={pendingAction === 'reject' ? {background:'var(--danger)', color:'#fff', border:'none'} : {}}
                id="confirm-action-btn"
                onClick={confirmAction}
              >
                {pendingAction === 'approve' ? <><Check size={16}/> Confirm Approval</> : <><X size={16}/> Confirm Rejection</>}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .badge-success { background: rgba(16,185,129,0.15); color: #10b981; }
        .badge-danger  { background: rgba(239,68,68,0.15);  color: #ef4444; }
        .badge-warning { background: rgba(245,158,11,0.15); color: #f59e0b; }
        .badge-info    { background: rgba(99,102,241,0.15); color: #6366f1; }
      `}</style>
    </div>
  );
};

export default QuotePage;

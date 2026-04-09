import React, { useState, useEffect } from 'react';
import { Download, Printer } from 'lucide-react';
import api from '../../services/api';

const BillingPage = () => {
  const [billings, setBillings] = useState([]);
  const [selectedBillingId, setSelectedBillingId] = useState('');
  const [quotes, setQuotes] = useState([]);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    const fetchBillings = async () => {
      try {
        const [bkRes, qRes, blRes] = await Promise.all([
          api.get('/bookings/customer/1'), // typical mock customer
          api.get('/quotes/'),
          api.get('/billings/')
        ]);
        
        const myBookings = bkRes.data;
        const myQuotes = qRes.data.filter(q => myBookings.some(b => b.id === q.booking_id));
        const myBillings = blRes.data.filter(bl => myQuotes.some(q => q.id === bl.quote_id));
        
        setBookings(myBookings);
        setQuotes(myQuotes);
        setBillings(myBillings);
        
        if (myBillings.length > 0) {
          setSelectedBillingId(myBillings[0].id.toString());
        }
      } catch (err) {
        console.error("Error fetching billings:", err);
      }
    };
    fetchBillings();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const selectedBill = billings.find(b => b.id.toString() === selectedBillingId);
  const relatedQuote = selectedBill ? quotes.find(q => q.id === selectedBill.quote_id) : null;

  return (
    <div className="max-w-2xl mx-auto printable-area" style={{maxWidth: '800px', margin: '0 auto'}}>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-invoice, #printable-invoice * {
            visibility: visible;
          }
          #printable-invoice {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print { 
            display: none !important; 
          }
          .card { 
            border: none !important; box-shadow: none !important; padding: 0 !important; 
          }
        }
      `}</style>
      
      <div className="mb-6 flex justify-between items-center no-print">
        <div>
          <h1 className="text-2xl">Billing & Invoices</h1>
          <p className="text-muted">Review and download your invoices</p>
        </div>
      </div>

      <div className="card mb-6 no-print">
        <label className="form-label">Select Invoice:</label>
        <select 
          className="form-control" 
          value={selectedBillingId} 
          onChange={e => setSelectedBillingId(e.target.value)}
        >
          {billings.length === 0 && <option value="">No invoices found</option>}
          {billings.map(b => (
             <option key={b.id} value={b.id}>
               Invoice #{b.id} - Date: {new Date(b.created_at).toLocaleDateString()} (Status: {b.payment_status})
             </option>
          ))}
        </select>
      </div>

      {selectedBill && (
        <div className="card" id="printable-invoice">
          <div className="flex justify-between items-center mb-6 pb-4 border-b" style={{borderColor: 'var(--border-color)', borderBottomStyle: 'solid', borderWidth: '1px'}}>
            <div>
              <h1 className="text-2xl mb-1">Invoice #{selectedBill.id}</h1>
              <p className="text-muted text-sm">Date: {new Date(selectedBill.created_at).toLocaleDateString()}</p>
            </div>
            <button className="btn btn-secondary no-print" onClick={handlePrint}><Download size={18}/> Download PDF (Print)</button>
          </div>

          <div className="flex justify-between items-center mb-6 pb-4 border-b" style={{borderColor: 'var(--border-color)', borderBottomStyle: 'solid', borderWidth: '1px'}}>
            <div>
              <h3>AutoCare Service Center</h3>
              <p className="text-sm text-muted">123 Service Road, Auto City</p>
            </div>
            <div style={{textAlign: 'right'}}>
              <h3 className="mb-1">Status</h3>
              <span className={`badge ${selectedBill.payment_status === 'paid' ? 'badge-success' : 'badge-warning'}`}>
                {selectedBill.payment_status?.toUpperCase() || 'UNKNOWN'}
              </span>
            </div>
          </div>

          <div className="mb-8">
            <table className="table" style={{width: '100%', borderCollapse: 'collapse'}}>
              <thead>
                <tr style={{borderBottom: '2px solid var(--border-color)'}}>
                  <th style={{padding: '12px 8px', textAlign: 'left'}}>Description</th>
                  <th style={{padding: '12px 8px', textAlign: 'right'}}>Amount ($)</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{borderBottom: '1px solid var(--border-color)'}}>
                  <td style={{padding: '12px 8px'}}>{relatedQuote ? relatedQuote.description : "Service provided"}</td>
                  <td style={{padding: '12px 8px', textAlign: 'right'}}>{Number(selectedBill.quote_amount).toFixed(2)}</td>
                </tr>
                {Number(selectedBill.discount_amount) > 0 && (
                <tr style={{borderBottom: '1px solid var(--border-color)'}}>
                  <td style={{padding: '12px 8px'}}>Discount ({Number(selectedBill.discount_percentage).toFixed(1)}%)</td>
                  <td style={{padding: '12px 8px', textAlign: 'right', color: 'var(--danger)'}}>-{Number(selectedBill.discount_amount).toFixed(2)}</td>
                </tr>
                )}
                {selectedBill.notes && (
                <tr style={{borderBottom: '1px solid var(--border-color)'}}>
                  <td style={{padding: '12px 8px'}}>Notes: {selectedBill.notes}</td>
                  <td style={{padding: '12px 8px', textAlign: 'right'}}>-</td>
                </tr>
                )}
                <tr style={{backgroundColor: 'rgba(0,0,0,0.02)'}}>
                  <td style={{padding: '16px 8px', fontWeight: 'bold'}}>Total Final Amount</td>
                  <td style={{padding: '16px 8px', textAlign: 'right', fontWeight: 'bold', fontSize: '1.25rem', color: selectedBill.payment_status === 'paid' ? 'var(--success)' : 'inherit'}}>
                    ${Number(selectedBill.final_amount).toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-center text-sm text-muted mt-8 mb-4">Thank you for your business!</p>
        </div>
      )}
    </div>
  );
};

export default BillingPage;

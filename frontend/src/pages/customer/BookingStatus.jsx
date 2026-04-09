import React, { useState, useEffect } from 'react';
import { CheckCircle, Clock, Check } from 'lucide-react';
import api from '../../services/api';

const BookingStatus = () => {
  const [bookings, setBookings] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [stations, setStations] = useState([]);
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const userId = localStorage.getItem('user_id');

  const STEPS_ORDER = ["Requested", "Quote Sent", "Approved", "In Progress", "Completed"];

  useEffect(() => {
    const fetchData = async () => {
      if (!userId) return;
      try {
        const [bRes, vRes, sRes] = await Promise.all([
          api.get(`/bookings/user/${userId}`),
          api.get('/vehicles/'),
          api.get('/stations/')
        ]);
        setBookings(bRes.data);
        setVehicles(vRes.data);
        setStations(sRes.data);
        
        if (bRes.data.length > 0) {
          setSelectedBookingId(bRes.data[0].id.toString());
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };
    fetchData();
  }, []);

  const selectedBooking = bookings.find(b => b.id.toString() === selectedBookingId);
  const vehicle = selectedBooking ? vehicles.find(v => v.id === selectedBooking.vehicle_id) : null;
  const station = selectedBooking ? stations.find(s => s.id === selectedBooking.station_id) : null;

  const getSteps = (currentStatus) => {
    const currentIndex = STEPS_ORDER.indexOf(currentStatus);
    
    return STEPS_ORDER.map((label, idx) => {
      let status = "pending";
      if (currentIndex === -1) {
         // handle unknown status gracefully
         if (idx === 0) status = "current";
      } else {
         if (idx < currentIndex) status = "completed";
         if (idx === currentIndex) status = "current";
      }
      
      let dateStr = "";
      if (selectedBooking && label === "Requested" && selectedBooking.created_at) {
         dateStr = new Date(selectedBooking.created_at).toLocaleString();
      }
      if (selectedBooking && label === "In Progress" && selectedBooking.scheduled_at && status !== 'pending') {
         dateStr = new Date(selectedBooking.scheduled_at).toLocaleString() + " (Scheduled)";
      }

      return { label, status, date: dateStr };
    });
  };

  const steps = selectedBooking ? getSteps(selectedBooking.status) : [];

  return (
    <div className="max-w-2xl mx-auto" style={{maxWidth: '800px', margin: '0 auto'}}>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl">Booking Status</h1>
          <p className="text-muted">Track the progress of your vehicle service</p>
        </div>
      </div>

      <div className="card mb-6">
        <label className="form-label">Select a Booking to Track:</label>
        <select 
          className="form-control" 
          value={selectedBookingId} 
          onChange={e => setSelectedBookingId(e.target.value)}
        >
          {bookings.length === 0 && <option value="">No bookings found</option>}
          {bookings.map(b => {
             const v = vehicles.find(vh => vh.id === b.vehicle_id);
             const s = stations.find(st => st.id === b.station_id);
             return (
               <option key={b.id} value={b.id}>
                 #BKG-{b.id} - {v ? `${v.make} ${v.model}` : 'Unknown Vehicle'} ({new Date(b.created_at).toLocaleDateString()})
               </option>
             );
          })}
        </select>
      </div>

      {selectedBooking && (
        <div className="card">
          <div className="mb-6 pb-6 border-b" style={{borderColor: 'var(--border-color)', borderBottomStyle: 'solid', borderWidth: '1px'}}>
            <h3 className="mb-1">{vehicle ? `${vehicle.make} ${vehicle.model} Service` : "Service"}</h3>
            <p className="text-sm text-muted">
              Station: {station ? station.name : 'Unknown Station'} | Booking ID: #BKG-{selectedBooking.id}
            </p>
            <p className="text-sm mt-2"><strong>Services:</strong> {selectedBooking.service_types?.join(', ') || 'General'}</p>
          </div>

          <div className="relative">
            <div style={{ marginLeft: '1.5rem', borderLeft: '2px solid var(--border-color)', paddingBottom: '2rem' }}>
              {steps.map((step, idx) => (
                <div key={idx} className="flex gap-4 mb-8 relative" style={{ left: '-1rem' }}>
                  <div 
                    className={`flex items-center justify-center rounded-full w-8 h-8 
                      ${step.status === 'completed' ? 'bg-primary text-white' : 
                        step.status === 'current' ? 'bg-warning text-white' : 'bg-bg-color text-muted border'}`}
                    style={{border: step.status === 'pending' ? '2px solid var(--border-color)' : 'none', backgroundColor: step.status === 'current' ? '#f59e0b': undefined}}
                  >
                    {step.status === 'completed' ? <Check size={16} /> : 
                     step.status === 'current' ? <Clock size={16} /> : <div style={{width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--border-color)'}}></div>}
                  </div>
                  <div className="mt-1">
                    <h4 className={`text-md ${step.status === 'pending' ? 'text-muted' : 'text-main'}`}>{step.label}</h4>
                    {step.date && <p className="text-sm text-muted">{step.date}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingStatus;

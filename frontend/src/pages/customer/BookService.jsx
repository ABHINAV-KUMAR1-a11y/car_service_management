import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import api from '../../services/api';

const BookService = () => {
  const [formData, setFormData] = useState({
    customer_id: null, // Will be set after fetching user info
    vehicle_id: '',
    station_id: '',
    service_types: [],
    scheduled_date: '',
    scheduled_time: '',
    additional_notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [stations, setStations] = useState([]);

  const serviceOptions = [
    "General Service", "Oil Change", "Brake Repair", "Engine Diagnostics", "Car Wash",
    "Tire Rotation", "Wheel Alignment", "Battery Replacement", "Air Conditioning Service", "Transmission Repair",
    "Exhaust System Repair", "Suspension Check", "Spark Plug Replacement", "Fuel System Cleaning", "Radiator Flush",
    "Wiper Blade Replacement", "Headlight Alignment", "Cabin Air Filter Replacement", "Engine Air Filter Replacement", "Clutch Repair",
    "Timing Belt Replacement", "Drive Belt Replacement", "Power Steering Flush", "Brake Fluid Flush", "Coolant Change",
    "Differential Service", "Transfer Case Service", "Fuel Injector Cleaning", "Emissions Test", "Warning Light Check",
    "Alternator Replacement", "Starter Replacement", "Water Pump Replacement", "Thermostat Replacement", "AC Recharge",
    "Heating System Repair", "Shock Absorber Replacement", "Strut Replacement", "CV Joint Replacement", "Axle Repair",
    "Tire Balancing", "Flat Tire Repair", "TPMS Sensor Replacement", "Window Tinting", "Paint Correction",
    "Ceramic Coating", "Interior Detailing", "Exterior Detailing", "Dent Removal", "Windshield Replacement"
  ];

  React.useEffect(() => {
    const loadData = async () => {
      try {
        const userId = localStorage.getItem('user_id');
        if (userId) {
          const custRes = await api.get(`/customers/user/${userId}`);
          setFormData(prev => ({ ...prev, customer_id: custRes.data.id }));
        }
        
        const [vRes, sRes] = await Promise.all([
          api.get('/vehicles/'),
          api.get('/stations/')
        ]);
        setVehicles(vRes.data);
        setStations(sRes.data);
      } catch (err) {
        console.error("Error loading form data", err);
        alert("Error loading your customer info. Please login again.");
      }
    };
    loadData();
  }, []);

  const handleServiceChange = (service) => {
    setFormData(prev => {
      if (prev.service_types.includes(service)) {
        return { ...prev, service_types: prev.service_types.filter(s => s !== service) };
      }
      return { ...prev, service_types: [...prev.service_types, service] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.service_types.length === 0) {
      alert("Please select at least one service type");
      return;
    }
    if (!formData.scheduled_date || !formData.scheduled_time) {
      alert("Please select both a scheduled date and time");
      return;
    }
    setLoading(true);
    try {
      const combinedDateTime = new Date(`${formData.scheduled_date}T${formData.scheduled_time}`).toISOString();
      
      const payload = {
        customer_id: formData.customer_id,
        vehicle_id: parseInt(formData.vehicle_id),
        station_id: parseInt(formData.station_id),
        service_types: formData.service_types,
        scheduled_at: combinedDateTime,
        additional_notes: formData.additional_notes
      };
      
      await api.post('/bookings/', payload);
      alert('Service booked successfully!');
      setFormData({
        ...formData,
        service_types: [],
        scheduled_date: '',
        scheduled_time: '',
        additional_notes: ''
      });
    } catch (err) {
      alert('Error booking service: ' + (err.response?.data?.detail || err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto" style={{maxWidth: '800px', margin: '0 auto'}}>
      <div className="mb-6">
        <h1 className="text-2xl">Book a Service</h1>
        <p className="text-muted">Schedule an appointment for your vehicle</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Select Vehicle</label>
              <select className="form-control" required value={formData.vehicle_id} onChange={e => setFormData({...formData, vehicle_id: e.target.value})}>
                <option value="">-- Choose Vehicle --</option>
                {vehicles.map(v => <option key={v.id} value={v.id}>{v.make} {v.model}</option>)}
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Service Station</label>
              <select className="form-control" required value={formData.station_id} onChange={e => setFormData({...formData, station_id: e.target.value})}>
                <option value="">-- Choose Station --</option>
                {stations.map(s => <option key={s.id} value={s.id}>{s.name} - {s.city || 'Location'}</option>)}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Date</label>
              <input type="date" required className="form-control" value={formData.scheduled_date} onChange={e => setFormData({...formData, scheduled_date: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Time</label>
              <input type="time" required className="form-control" value={formData.scheduled_time} onChange={e => setFormData({...formData, scheduled_time: e.target.value})} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Service Types (Select multiple)</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2 p-3 border rounded" style={{maxHeight: '300px', overflowY: 'auto', backgroundColor: 'var(--surface-color)', borderColor: 'var(--border-color)'}}>
              {serviceOptions.map(s => (
                <label key={s} className="flex items-center gap-2 cursor-pointer" style={{fontSize: '0.9rem', padding: '4px 0'}}>
                  <input type="checkbox" checked={formData.service_types.includes(s)} onChange={() => handleServiceChange(s)} className="cursor-pointer" />
                  <span>{s}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Additional Notes</label>
            <textarea 
              className="form-control" 
              rows="4" 
              value={formData.additional_notes}
              onChange={e => setFormData({...formData, additional_notes: e.target.value})}
              placeholder="Please describe any specific issues..."
            ></textarea>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Calendar size={18}/> {loading ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookService;

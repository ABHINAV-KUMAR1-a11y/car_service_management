import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Trash, Edit } from 'lucide-react';

const ManageStations = () => {
  const [stations, setStations] = useState([]);
  const [formData, setFormData] = useState({ name: '', address: '', phone: '' });
  const [loading, setLoading] = useState(false);

  const fetchStations = async () => {
    try {
      const res = await api.get('/stations/');
      setStations(res.data);
    } catch (err) {
      console.error("Error fetching stations:", err);
    }
  };

  useEffect(() => {
    fetchStations();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        address: formData.address,
        city: 'N/A', // Adding default city to satisfy backend
        phone: formData.phone
      };
      const res = await api.post('/stations/', payload);
      setStations([...stations, res.data]);
      setFormData({ name: '', address: '', phone: '' });
      alert('Station added!');
    } catch (err) {
      alert('Error adding station');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl">Service Stations</h1>
          <p className="text-muted">Manage system branches.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="card md:col-span-1">
          <h3 className="mb-4 flex items-center gap-2"><Plus size={18}/> Add Station</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Name</label>
              <input type="text" className="form-control" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Station Name"/>
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input type="text" className="form-control" required value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Location Address"/>
            </div>
            <div className="form-group">
              <label className="form-label">Contact Number</label>
              <input type="text" className="form-control" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="Phone"/>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>Save Station</button>
          </form>
        </div>

        <div className="card md:col-span-2">
          <h3 className="mb-4">All Stations</h3>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Location</th>
                  <th>Contact</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {stations.map(s => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td>{s.name}</td>
                    <td>{s.address}</td>
                    <td>{s.phone}</td>
                    <td className="flex gap-2">
                      <button className="btn btn-secondary" style={{padding: '0.25rem 0.5rem'}}><Edit size={14}/></button>
                      <button className="btn btn-danger" style={{padding: '0.25rem 0.5rem'}} onClick={async () => {
                        if(confirm('Are you sure you want to delete this station?')) {
                          try {
                            await api.delete(`/stations/${s.id}`);
                            setStations(stations.filter(st => st.id !== s.id));
                          } catch(err) {
                            const errorMsg = err.response?.data?.detail || err.response?.data?.message || 'Error deleting station';
                            alert(`Error: ${errorMsg}`);
                          }
                        }
                      }}><Trash size={14}/></button>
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

export default ManageStations;

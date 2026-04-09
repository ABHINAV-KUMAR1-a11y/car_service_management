import React, { useState, useEffect } from 'react';
import { Car, Plus } from 'lucide-react';
import api from '../../services/api';

const AddVehicle = () => {
  const [vehicles, setVehicles] = useState([]);
  const [rows, setRows] = useState([{ make: '', model: '', year: '', license_plate: '' }]);
  const [loading, setLoading] = useState(false);
  const [customerId, setCustomerId] = useState(null);

  const fetchInitialData = async () => {
    try {
      const userId = localStorage.getItem('user_id');
      if (!userId) return;

      // 1. Get the Customer ID linked to this User
      const customersRes = await api.get('/customers/');
      const currentCustomer = customersRes.data.find(c => c.user_id === parseInt(userId));
      
      if (currentCustomer) {
        setCustomerId(currentCustomer.id);
        
        // 2. Fetch vehicles for this specific customer
        const vehiclesRes = await api.get('/vehicles/');
        setVehicles(vehiclesRes.data.filter(v => v.customer_id === currentCustomer.id));
      }
    } catch (err) {
      console.error("Error loading initial data", err);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleRowChange = (index, field, value) => {
    const newRows = [...rows];
    newRows[index][field] = value;
    setRows(newRows);
  };

  const addRow = () => {
    setRows([...rows, { make: '', model: '', year: '', license_plate: '' }]);
  };

  const removeRow = (index) => {
    if (rows.length > 1) {
      setRows(rows.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerId) {
        alert("Customer profile not found. Please log out and log in again.");
        return;
    }
    
    setLoading(true);
    try {
      const validRows = rows.filter(row => row.make || row.model || row.year || row.license_plate);

      if (validRows.length === 0) {
        alert("Please fill in at least one vehicle's details.");
        setLoading(false);
        return;
      }

      for (const row of validRows) {
        if (!row.make || !row.model || !row.year || !row.license_plate) {
            alert("Please complete all details for each added vehicle row.");
            setLoading(false);
            return;
        }
      }

      for (const row of validRows) {
        await api.post('/vehicles/', { ...row, customer_id: customerId });
      }
      
      alert('Vehicle(s) added successfully!');
      setRows([{ make: '', model: '', year: '', license_plate: '' }]);
      fetchInitialData();
    } catch (err) {
      const detail = err.response?.data?.detail;
      const errorMsg = typeof detail === 'string' ? detail : JSON.stringify(detail);
      alert('Error saving vehicles: ' + (errorMsg || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl">My Vehicles</h1>
        <p className="text-muted">Register and manage your garage.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Bulk Form */}
        <div className="lg:col-span-2">
          <div className="card">
            <h3 className="mb-6 flex items-center gap-2"><Plus size={20}/> Bulk Registration</h3>
            <form onSubmit={handleSubmit}>
              {rows.map((row, idx) => (
                <div key={idx} className="mb-8 p-4 border rounded-lg bg-bg-color relative transition-all" style={{borderColor: 'var(--border-color)', borderStyle: 'solid'}}>
                  {rows.length > 1 && (
                    <button 
                      type="button" 
                      onClick={() => removeRow(idx)}
                      title="Remove Row"
                      className="absolute flex items-center justify-center hover:scale-110 transition-transform"
                      style={{
                        top: '-10px', 
                        right: '-10px', 
                        backgroundColor: 'var(--danger)', 
                        color: 'white', 
                        width: '24px', 
                        height: '24px', 
                        borderRadius: '50%', 
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        boxShadow: 'var(--shadow-sm)',
                        zIndex: 10
                      }}
                    >
                      X
                    </button>
                  )}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="form-group">
                      <label className="form-label text-sm uppercase opacity-70">Make</label>
                      <input type="text" className="form-control" placeholder="e.g. Toyota" 
                        value={row.make} onChange={e => handleRowChange(idx, 'make', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label text-sm uppercase opacity-70">Model</label>
                      <input type="text" className="form-control" placeholder="e.g. Camry" 
                        value={row.model} onChange={e => handleRowChange(idx, 'model', e.target.value)} />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4 mt-4">
                    <div className="form-group">
                      <label className="form-label text-sm uppercase opacity-70">Year</label>
                      <input type="number" className="form-control" placeholder="e.g. 2022" 
                        value={row.year} onChange={e => handleRowChange(idx, 'year', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label text-sm uppercase opacity-70">License Plate</label>
                      <input type="text" className="form-control" placeholder="e.g. DL-1C-AB-1234" 
                        value={row.license_plate} onChange={e => handleRowChange(idx, 'license_plate', e.target.value)} />
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex gap-4 mt-6">
                <button type="button" onClick={addRow} className="btn btn-secondary flex-1">
                  Add New Row
                </button>
                <button type="submit" className="btn btn-primary flex-1" disabled={loading}>
                  {loading ? 'Processing...' : `Save Vehicle(s)`}
                </button>
              </div>
              <p className="text-center text-xs text-muted mt-3">
                Tip: Only filled rows will be saved. Empty ones are ignored.
              </p>
            </form>
          </div>
        </div>

        {/* Existing Garage */}
        <div>
          <h3 className="mb-6 flex items-center gap-2"><Car size={20}/> Your Garage</h3>
          <div className="grid gap-4">
            {vehicles.map(v => (
              <div key={v.id} className="card flex items-center gap-4 py-3" style={{borderColor: 'var(--border-color)', borderStyle: 'solid', borderWidth: '1px'}}>
                <div className="bg-primary-light text-primary p-3 rounded-full">
                  <Car size={20} />
                </div>
                <div>
                  <h4 className="mb-0 text-md">{v.make} {v.model}</h4>
                  <p className="text-muted text-xs uppercase tracking-wider">{v.license_plate}</p>
                </div>
              </div>
            ))}
            {vehicles.length === 0 && (
              <div className="text-center p-8 border-2 border-dashed rounded-lg" style={{borderColor: 'var(--border-color)'}}>
                <p className="text-muted text-sm">No vehicles registered yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AddVehicle;

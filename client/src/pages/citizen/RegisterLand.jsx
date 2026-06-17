import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const RegisterLand = () => {
  const [formData, setFormData] = useState({
    surveyNumber: '',
    landArea: '',
    state: '',
    district: '',
    taluka: '',
    village: '',
    address: '',
    landType: 'Agricultural',
  });
  const [files, setFiles] = useState({
    saleDeed: null,
    aadhaarProof: null,
    taxReceipt: null,
  });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    setFiles({ ...files, [e.target.name]: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    const data = new FormData();
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    if (files.saleDeed) data.append('saleDeed', files.saleDeed);
    if (files.aadhaarProof) data.append('aadhaarProof', files.aadhaarProof);
    if (files.taxReceipt) data.append('taxReceipt', files.taxReceipt);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5001/api/lands', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: data,
      });

      const result = await res.json();
      if (res.ok) {
        setStatus({ type: 'success', message: 'Land registration submitted successfully!' });
        setTimeout(() => navigate('/dashboard/citizen/my-lands'), 2000);
      } else {
        setStatus({ type: 'error', message: result.message || 'Submission failed' });
      }
    } catch (err) {
      setStatus({ type: 'error', message: 'Server unreachable' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Register New Land</h2>
        
        {status.message && (
          <div className={`mb-6 p-4 rounded-lg ${status.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {status.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Survey Number</label>
              <input
                required
                type="text"
                className="mt-1 block w-full border border-gray-300 rounded-md p-2"
                value={formData.surveyNumber}
                onChange={(e) => setFormData({ ...formData, surveyNumber: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Land Area (sq ft)</label>
              <input
                required
                type="number"
                className="mt-1 block w-full border border-gray-300 rounded-md p-2"
                value={formData.landArea}
                onChange={(e) => setFormData({ ...formData, landArea: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">State</label>
              <input required type="text" className="mt-1 block w-full border border-gray-300 rounded-md p-2" value={formData.state} onChange={(e) => setFormData({ ...formData, state: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">District</label>
              <input required type="text" className="mt-1 block w-full border border-gray-300 rounded-md p-2" value={formData.district} onChange={(e) => setFormData({ ...formData, district: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Taluka</label>
              <input required type="text" className="mt-1 block w-full border border-gray-300 rounded-md p-2" value={formData.taluka} onChange={(e) => setFormData({ ...formData, taluka: e.target.value })} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Village</label>
              <input required type="text" className="mt-1 block w-full border border-gray-300 rounded-md p-2" value={formData.village} onChange={(e) => setFormData({ ...formData, village: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Land Type</label>
              <select className="mt-1 block w-full border border-gray-300 rounded-md p-2" value={formData.landType} onChange={(e) => setFormData({ ...formData, landType: e.target.value })}>
                <option value="Agricultural">Agricultural</option>
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Full Address</label>
            <textarea required rows="3" className="mt-1 block w-full border border-gray-300 rounded-md p-2" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })}></textarea>
          </div>

          <div className="space-y-4 pt-4 border-t border-gray-50">
            <h3 className="font-medium text-gray-800">Required Documents (PDF/Image)</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase">Sale Deed</label>
                <input required type="file" name="saleDeed" onChange={handleFileChange} className="mt-1 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase">Aadhaar Proof</label>
                <input required type="file" name="aadhaarProof" onChange={handleFileChange} className="mt-1 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase">Property Tax Receipt</label>
                <input required type="file" name="taxReceipt" onChange={handleFileChange} className="mt-1 text-xs" />
              </div>
            </div>
          </div>

          <button
            disabled={loading}
            type="submit"
            className={`w-full py-3 px-4 rounded-lg font-bold text-white transition-all ${loading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-blue-200'}`}
          >
            {loading ? 'Submitting...' : 'Register Land Application'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RegisterLand;

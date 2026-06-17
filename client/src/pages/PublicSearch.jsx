import React, { useState } from 'react';
import { Search, Landmark, ShieldCheck } from 'lucide-react';

const PublicSearch = () => {
  const [surveyNumber, setSurveyNumber] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!surveyNumber) return;
    
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch(`http://localhost:5001/api/public/search?surveyNumber=${surveyNumber}`);
      const data = await res.json();
      
      if (res.ok) {
        setResult(data);
      } else {
        setError(data.message || 'Land record not found');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="max-w-xl w-full text-center space-y-8">
        <div className="flex flex-col items-center">
          <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-200 mb-6">
            <Landmark className="text-white" size={40} />
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Public Land Registry</h1>
          <p className="mt-2 text-gray-600 font-medium italic">Official Digital Land Verification Portal</p>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-xl shadow-gray-200 border border-gray-100">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              placeholder="Enter Survey Number (e.g., SN-1234)..."
              className="w-full pl-12 pr-32 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-blue-500 focus:bg-white transition-all outline-none text-lg font-medium"
              value={surveyNumber}
              onChange={(e) => setSurveyNumber(e.target.value)}
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <button
              disabled={loading}
              type="submit"
              className="absolute right-2 top-2 bottom-2 bg-blue-600 text-white px-6 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
            >
              {loading ? '...' : 'SEARCH'}
            </button>
          </form>

          {error && <p className="mt-6 text-red-500 font-bold text-sm bg-red-50 py-2 rounded-lg">{error}</p>}

          {result && (
            <div className="mt-8 p-6 bg-blue-50 rounded-2xl border-2 border-blue-100 text-left animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center gap-2 text-blue-800 font-bold uppercase text-xs tracking-widest mb-4">
                <ShieldCheck size={16} /> VERIFIED LAND RECORD FOUND
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-blue-400 uppercase">Current Legal Owner</label>
                  <p className="text-xl font-bold text-gray-900">{result.owner}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-blue-400 uppercase">Verification Status</label>
                    <p className={`font-bold capitalize ${result.status === 'verified' ? 'text-green-600' : 'text-amber-600'}`}>
                      {result.status}
                    </p>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-blue-400 uppercase">Survey ID</label>
                    <p className="font-bold text-gray-900">{result.surveyNumber}</p>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-blue-400 uppercase">Location Mapping</label>
                  <p className="text-sm font-medium text-gray-700">{result.location}</p>
                </div>
              </div>

              <p className="mt-6 text-[10px] text-gray-400 text-center uppercase tracking-tighter">
                This information is provided for public verification purposes only. Detailed records require authorization.
              </p>
            </div>
          )}
        </div>

        <div className="flex gap-4 justify-center text-sm font-medium">
          <a href="/login" className="text-blue-600 hover:underline">Officer Login</a>
          <span className="text-gray-300">|</span>
          <a href="/register" className="text-blue-600 hover:underline">Citizen Registration</a>
        </div>
      </div>
    </div>
  );
};

export default PublicSearch;

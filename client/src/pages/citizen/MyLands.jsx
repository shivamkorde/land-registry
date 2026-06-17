import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Search, Map as MapIcon, Loader2, Download, ExternalLink } from 'lucide-react';

const MyLands = () => {
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLand, setSelectedLand] = useState(null);

  useEffect(() => {
    const fetchLands = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5001/api/lands/my-lands', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setLands(await res.json());
        }
      } catch (err) {
        console.error('Failed to fetch lands', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLands();
  }, []);

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-amber-100 text-amber-700 border-amber-200',
      verified: 'bg-green-100 text-green-700 border-green-200',
      rejected: 'bg-red-100 text-red-700 border-red-200',
    };
    return (
      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${styles[status] || 'bg-gray-100 text-gray-700 border-gray-200'}`}>
        {status === 'verified' ? 'Approved' : status}
      </span>
    );
  };

  if (loading) return (
    <div className="h-96 flex flex-col items-center justify-center text-gray-400">
      <Loader2 className="animate-spin mb-4" size={40} />
      <p className="font-medium">Retrieving land records...</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-800 tracking-tight">Registered Properties</h2>
          <p className="text-sm text-gray-500">Manage and verify your land holdings</p>
        </div>
        <div className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-blue-100">
          {lands.length} PROPERTIES FOUND
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl shadow-gray-100/50 border border-gray-100 overflow-hidden">
        {lands.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-5 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Survey Number</th>
                  <th className="px-6 py-5 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Location Detail</th>
                  <th className="px-6 py-5 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Size (SQ FT)</th>
                  <th className="px-6 py-5 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Verification</th>
                  <th className="px-6 py-5 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {lands.map((land) => (
                  <tr key={land.id} className="hover:bg-blue-50/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-white transition-colors">
                          <MapIcon size={18} className="text-blue-600" />
                        </div>
                        <span className="font-bold text-gray-900">{land.surveyNumber}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <p className="font-bold">{land.village}</p>
                      <p className="text-xs text-gray-400">{land.district}, {land.state}</p>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-700">{land.landArea.toLocaleString()}</td>
                    <td className="px-6 py-4">{getStatusBadge(land.status)}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedLand(land)}
                        className="bg-gray-900 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-600 transition-all transform active:scale-95"
                      >
                        VIEW ASSET
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-24 text-center px-6">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <MapIcon size={32} className="text-gray-300" />
            </div>
            <h3 className="text-xl font-bold text-gray-800">No properties found</h3>
            <p className="text-gray-500 mt-2 max-w-sm mx-auto">You haven't registered any land records yet. Start by submitting a new land registration application.</p>
            <a href="/dashboard/citizen/register-land" className="mt-8 inline-block bg-blue-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all">
              REGISTER NEW LAND
            </a>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedLand && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
              <div>
                <h3 className="text-2xl font-extrabold text-gray-900 tracking-tight">Property Certificate</h3>
                <p className="text-sm text-gray-500 font-medium">Survey ID: {selectedLand.surveyNumber}</p>
              </div>
              <button
                onClick={() => setSelectedLand(null)}
                className="p-2 hover:bg-white rounded-full transition-colors text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <DetailItem label="Land Type" value={selectedLand.landType} />
                    <DetailItem label="Area (Sq Ft)" value={selectedLand.landArea.toLocaleString()} />
                    <DetailItem label="Verification" value={selectedLand.status.toUpperCase()} highlight />
                    <DetailItem label="Registration" value={new Date(selectedLand.createdAt).toLocaleDateString()} />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest mb-1 block">Full Address</label>
                    <p className="text-sm font-bold text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">
                      {selectedLand.address}, {selectedLand.village}, {selectedLand.taluka}, {selectedLand.district}, {selectedLand.state}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center bg-blue-50/50 rounded-3xl border-2 border-dashed border-blue-100 p-8">
                  <p className="text-[10px] font-extrabold text-blue-600 uppercase tracking-widest mb-4 text-center">Digital Verification QR</p>
                  <div className="bg-white p-4 rounded-2xl shadow-xl shadow-blue-100/50">
                    <QRCodeSVG 
                      value={`http://localhost:5001/verify/${selectedLand.id}`} 
                      size={160}
                      level="H"
                      includeMargin={false}
                    />
                  </div>
                  <p className="mt-6 text-[10px] text-gray-400 text-center uppercase tracking-tighter max-w-[160px]">
                    Scan to verify this record on the public portal
                  </p>
                </div>
              </div>

              <div className="pt-8 border-t border-gray-100">
                <h4 className="font-extrabold text-gray-900 uppercase text-xs tracking-widest mb-4">Official Documentation</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {selectedLand.documents.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 group hover:border-blue-200 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-lg border border-gray-100">
                          <FileText size={16} className="text-blue-600" />
                        </div>
                        <span className="text-xs font-bold text-gray-700 truncate max-w-[150px]">{doc.documentName}</span>
                      </div>
                      <a
                        href={`http://localhost:5001/${doc.filePath}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 transition-colors p-2"
                      >
                        <Download size={16} />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="p-6 bg-gray-50 border-t border-gray-100 flex gap-4">
              <button className="flex-1 bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-bold text-xs hover:bg-gray-100 transition-colors flex items-center justify-center gap-2">
                <Download size={14} /> DOWNLOAD CERTIFICATE
              </button>
              <button className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold text-xs hover:bg-blue-700 shadow-lg shadow-blue-100 transition-colors flex items-center justify-center gap-2">
                <ExternalLink size={14} /> PUBLIC VERIFICATION PAGE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const DetailItem = ({ label, value, highlight }) => (
  <div>
    <label className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest mb-1 block">{label}</label>
    <p className={`text-sm font-bold ${highlight ? 'text-blue-600' : 'text-gray-900'}`}>{value}</p>
  </div>
);

const X = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
);

const FileText = ({ size, className }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
);

export default MyLands;

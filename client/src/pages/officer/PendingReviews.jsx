import React, { useState, useEffect } from 'react';

const PendingReviews = () => {
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLand, setSelectedLand] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5001/api/officer/lands?status=pending', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setLands(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (action) => {
    if (!remarks) return alert('Please enter remarks');
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5001/api/officer/lands/${selectedLand.id}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action, remarks }),
      });

      if (res.ok) {
        alert(`Land ${action === 'approve' ? 'Approved' : 'Rejected'} successfully`);
        setSelectedLand(null);
        setRemarks('');
        fetchPending();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div>Loading pending requests...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Pending Land Verifications</h2>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Survey No.</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Citizen Name</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Village</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Date</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {lands.map((land) => (
              <tr key={land.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-medium">{land.surveyNumber}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{land.owner.fullname}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{land.village}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{new Date(land.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => setSelectedLand(land)} className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                    Review
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedLand && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Review Land - {selectedLand.surveyNumber}</h3>
              <button onClick={() => setSelectedLand(null)} className="text-gray-400 text-2xl">&times;</button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 p-4 rounded-lg">
                <p><span className="text-gray-500">Applicant:</span> {selectedLand.owner.fullname}</p>
                <p><span className="text-gray-500">Email:</span> {selectedLand.owner.email}</p>
                <p><span className="text-gray-500">Area:</span> {selectedLand.landArea} sq ft</p>
                <p><span className="text-gray-500">Type:</span> {selectedLand.landType}</p>
              </div>

              <div>
                <h4 className="font-bold text-gray-800 mb-3">Verification Documents</h4>
                <div className="grid grid-cols-1 gap-2">
                  {selectedLand.documents.map((doc) => (
                    <a
                      key={doc.id}
                      href={`http://localhost:5001/${doc.filePath}`}
                      target="_blank"
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-blue-50 hover:border-blue-200 transition-colors"
                    >
                      <span className="text-sm font-medium">{doc.documentName}</span>
                      <span className="text-blue-600 text-xs font-bold">VIEW DOCUMENT</span>
                    </a>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Review Remarks</label>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="mt-1 block w-full border rounded-lg p-3 text-sm"
                  rows="3"
                  placeholder="Enter detailed reason for approval/rejection..."
                ></textarea>
              </div>

              <div className="flex gap-4">
                <button
                  disabled={submitting}
                  onClick={() => handleReview('reject')}
                  className="flex-grow bg-red-100 text-red-700 py-3 rounded-xl font-bold hover:bg-red-200 transition-colors"
                >
                  REJECT
                </button>
                <button
                  disabled={submitting}
                  onClick={() => handleReview('approve')}
                  className="flex-grow bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 shadow-lg"
                >
                  APPROVE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PendingReviews;

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [status, setStatus] = useState(null);
  const [records, setRecords] = useState([]);
  const [msg, setMsg] = useState('');
  const [allRecords, setAllRecords] = useState([]);
  const [filterDate, setFilterDate] = useState('');

  useEffect(() => {
    if (!user.id) return navigate('/login');
    fetchToday();
    fetchMyRecords();
    if (user.role === 'admin') fetchAllRecords();
  }, []);

  const fetchToday = async () => {
    const res = await api.get('/attendance/today');
    setStatus(res.data);
  };

  const fetchMyRecords = async () => {
    const res = await api.get('/attendance/my');
    setRecords(res.data);
  };

  const fetchAllRecords = async (date = '') => {
    const res = await api.get('/attendance/all', { params: date ? { date } : {} });
    setAllRecords(res.data);
  };

  const handleLogout = async () => {
    await api.post('/auth/logout');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const checkIn = async () => {
    try {
      await api.post('/attendance/checkin');
      setMsg('✅ Checked in successfully');
      fetchToday(); fetchMyRecords();
    } catch (e) { setMsg(`❌ ${e.response?.data?.error}`); }
  };

  const checkOut = async () => {
    try {
      await api.post('/attendance/checkout');
      setMsg('✅ Checked out successfully');
      fetchToday(); fetchMyRecords();
    } catch (e) { setMsg(`❌ ${e.response?.data?.error}`); }
  };

  const fmt = (iso) => iso ? new Date(iso).toLocaleTimeString() : '—';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-blue-700 text-white px-6 py-3 flex justify-between items-center">
        <span className="font-bold text-lg">Attendance System</span>
        <div className="flex items-center gap-4">
          <span className="text-sm">{user.name} ({user.role})</span>
          <button onClick={handleLogout} className="bg-blue-900 px-3 py-1 rounded text-sm hover:bg-blue-800">
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto p-6 space-y-6">

        {/* Today's status */}
        <div className="bg-white rounded shadow p-5">
          <h2 className="text-lg font-semibold mb-3">Today — {new Date().toDateString()}</h2>
          {msg && <p className="mb-3 text-sm font-medium">{msg}</p>}
          <div className="flex gap-3">
            <button onClick={checkIn}
              disabled={!!status?.check_in}
              className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50 hover:bg-green-700">
              Check In {status?.check_in ? `(${fmt(status.check_in)})` : ''}
            </button>
            <button onClick={checkOut}
              disabled={!status?.check_in || !!status?.check_out}
              className="bg-orange-500 text-white px-4 py-2 rounded disabled:opacity-50 hover:bg-orange-600">
              Check Out {status?.check_out ? `(${fmt(status.check_out)})` : ''}
            </button>
          </div>
        </div>

        {/* My records */}
        <div className="bg-white rounded shadow p-5">
          <h2 className="text-lg font-semibold mb-3">My Attendance (Last 30 days)</h2>
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="p-2">Date</th>
                <th className="p-2">Check In</th>
                <th className="p-2">Check Out</th>
                <th className="p-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr key={i} className="border-t">
                  <td className="p-2">{r.date}</td>
                  <td className="p-2">{fmt(r.check_in)}</td>
                  <td className="p-2">{fmt(r.check_out)}</td>
                  <td className="p-2">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${r.check_out ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {r.check_out ? 'Complete' : 'Checked In'}
                    </span>
                  </td>
                </tr>
              ))}
              {records.length === 0 && <tr><td colSpan={4} className="p-2 text-gray-400">No records yet</td></tr>}
            </tbody>
          </table>
        </div>

        {/* Admin panel */}
        {user.role === 'admin' && (
          <div className="bg-white rounded shadow p-5">
            <h2 className="text-lg font-semibold mb-3">Admin — All Attendance</h2>
            <div className="flex gap-3 mb-4">
              <input type="date" value={filterDate}
                onChange={e => setFilterDate(e.target.value)}
                className="border rounded px-2 py-1 text-sm" />
              <button onClick={() => fetchAllRecords(filterDate)}
                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                Filter
              </button>
              <button onClick={() => { setFilterDate(''); fetchAllRecords(); }}
                className="bg-gray-200 px-3 py-1 rounded text-sm hover:bg-gray-300">
                Clear
              </button>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="p-2">Employee</th>
                  <th className="p-2">Date</th>
                  <th className="p-2">Check In</th>
                  <th className="p-2">Check Out</th>
                </tr>
              </thead>
              <tbody>
                {allRecords.map((r, i) => (
                  <tr key={i} className="border-t">
                    <td className="p-2">{r.name}</td>
                    <td className="p-2">{r.date}</td>
                    <td className="p-2">{fmt(r.check_in)}</td>
                    <td className="p-2">{fmt(r.check_out)}</td>
                  </tr>
                ))}
                {allRecords.length === 0 && <tr><td colSpan={4} className="p-2 text-gray-400">No records</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
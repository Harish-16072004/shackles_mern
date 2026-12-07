import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Loader from '../../components/common/Loader';
import '../../styles/AdminAccommodations.css';

const AdminAccommodations = () => {
  const [loading, setLoading] = useState(true);
  const [accommodations, setAccommodations] = useState([]);
  const [filteredAccommodations, setFilteredAccommodations] = useState([]);
  const [filters, setFilters] = useState({
    status: 'all',
    gender: 'all',
    search: ''
  });
  const [stats, setStats] = useState({
    total: 0,
    totalMale: 0,
    totalFemale: 0,
    requested: 0,
    confirmed: 0,
    cancelled: 0
  });

  useEffect(() => {
    fetchAccommodations();
    fetchStats();
  }, []);

  useEffect(() => {
    applyFilters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, accommodations]);

  const fetchAccommodations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/v1/accommodation/admin/all?limit=500`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAccommodations(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch accommodations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/v1/accommodation/admin/stats`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStats(response.data.data || {
        total: 0,
        totalMale: 0,
        totalFemale: 0,
        requested: 0,
        confirmed: 0,
        cancelled: 0
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...accommodations];

    // Filter by status
    if (filters.status !== 'all') {
      filtered = filtered.filter(acc => acc.status === filters.status);
    }

    // Filter by gender
    if (filters.gender !== 'all') {
      filtered = filtered.filter(acc => acc.gender === filters.gender);
    }

    // Filter by search (name, email, phone, college)
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(acc =>
        acc.name?.toLowerCase().includes(searchLower) ||
        acc.email?.toLowerCase().includes(searchLower) ||
        acc.phone?.includes(searchLower) ||
        acc.college?.toLowerCase().includes(searchLower) ||
        acc.requestNumber?.toLowerCase().includes(searchLower)
      );
    }

    setFilteredAccommodations(filtered);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleConfirm = async (id) => {
    const roomNumber = prompt('Enter room number:');
    if (!roomNumber) return;

    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/v1/accommodation/${id}/confirm`,
        { roomNumber },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Accommodation confirmed successfully!');
      fetchAccommodations();
      fetchStats();
    } catch (error) {
      console.error('Failed to confirm accommodation:', error);
      alert('Failed to confirm accommodation');
    }
  };

  const exportToCSV = () => {
    const headers = ['Request Number', 'Name', 'Email', 'Phone', 'College', 'Gender', 'Check-in', 'Check-out', 'Status', 'Room Number'];
    const rows = filteredAccommodations.map(acc => [
      acc.requestNumber,
      acc.name,
      acc.email,
      acc.phone,
      acc.college,
      acc.gender,
      new Date(acc.checkInDate).toLocaleDateString(),
      new Date(acc.checkOutDate).toLocaleDateString(),
      acc.status,
      acc.roomNumber || 'Not Assigned'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `accommodations_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="admin-accommodations">
      <div className="accommodations-container">
        {/* Header */}
        <div className="accommodations-header">
          <div>
            <h1 className="page-title">Accommodation Management</h1>
            <p className="page-subtitle">Manage participant accommodation requests</p>
          </div>
          <Link to="/admin" className="btn-back">← Back to Dashboard</Link>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card total">
            <div className="stat-icon">🏠</div>
            <div className="stat-content">
              <h3>Total Requests</h3>
              <p className="stat-value">{stats.total}</p>
            </div>
          </div>
          <div className="stat-card male">
            <div className="stat-icon">👨</div>
            <div className="stat-content">
              <h3>Male</h3>
              <p className="stat-value">{stats.totalMale}</p>
            </div>
          </div>
          <div className="stat-card female">
            <div className="stat-icon">👩</div>
            <div className="stat-content">
              <h3>Female</h3>
              <p className="stat-value">{stats.totalFemale}</p>
            </div>
          </div>
          <div className="stat-card requested">
            <div className="stat-icon">⏳</div>
            <div className="stat-content">
              <h3>Requested</h3>
              <p className="stat-value">{stats.requested}</p>
            </div>
          </div>
          <div className="stat-card confirmed">
            <div className="stat-icon">✓</div>
            <div className="stat-content">
              <h3>Confirmed</h3>
              <p className="stat-value">{stats.confirmed}</p>
            </div>
          </div>
          <div className="stat-card cancelled">
            <div className="stat-icon">✗</div>
            <div className="stat-content">
              <h3>Cancelled</h3>
              <p className="stat-value">{stats.cancelled}</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="filters-row">
            <input
              type="text"
              placeholder="Search by name, email, phone, college..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="search-input"
            />
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="filter-select"
            >
              <option value="all">All Status</option>
              <option value="requested">Requested</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              value={filters.gender}
              onChange={(e) => handleFilterChange('gender', e.target.value)}
              className="filter-select"
            >
              <option value="all">All Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            <button onClick={exportToCSV} className="btn-export">
              📥 Export CSV
            </button>
          </div>
        </div>

        {/* Results Info */}
        <div className="results-info">
          <p>Showing {filteredAccommodations.length} of {accommodations.length} accommodations</p>
        </div>

        {/* Accommodations Table */}
        <div className="table-container">
          <table className="accommodations-table">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>College</th>
                <th>Gender</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Days</th>
                <th>Room</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAccommodations.map((acc) => (
                <tr key={acc._id}>
                  <td className="request-id">{acc.requestNumber}</td>
                  <td className="name">{acc.name}</td>
                  <td className="email">{acc.email}</td>
                  <td className="phone">{acc.phone}</td>
                  <td className="college">{acc.college}</td>
                  <td className="gender">
                    <span className={`gender-badge ${acc.gender}`}>
                      {acc.gender === 'male' ? '👨 Male' : '👩 Female'}
                    </span>
                  </td>
                  <td>{new Date(acc.checkInDate).toLocaleDateString()}</td>
                  <td>{new Date(acc.checkOutDate).toLocaleDateString()}</td>
                  <td>{acc.numberOfDays}</td>
                  <td className="room-number">
                    {acc.roomNumber || (
                      <span className="not-assigned">Not Assigned</span>
                    )}
                  </td>
                  <td>
                    <span className={`status-badge ${acc.status}`}>
                      {acc.status === 'confirmed' && '✓ Confirmed'}
                      {acc.status === 'requested' && '⏳ Requested'}
                      {acc.status === 'cancelled' && '✗ Cancelled'}
                    </span>
                  </td>
                  <td className="actions">
                    {acc.status === 'requested' && (
                      <button
                        onClick={() => handleConfirm(acc._id)}
                        className="btn-confirm"
                      >
                        Confirm
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredAccommodations.length === 0 && (
            <div className="no-data">
              <p>No accommodation requests found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAccommodations;

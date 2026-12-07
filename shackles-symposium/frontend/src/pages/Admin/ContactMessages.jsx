import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Loader from '../../components/common/Loader';
import ScrollToTop from '../../components/common/ScrollToTop';
import { useFocusTrap } from '../../utils/focusManagement';
import '../../styles/ContactMessages.css';

const ContactMessages = () => {
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    today: 0,
    thisWeek: 0,
    byStatus: []
  });
  const [filters, setFilters] = useState({
    status: '',
    search: '',
    page: 1,
    limit: 20
  });
  const [pagination, setPagination] = useState({});
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const modalRef = useFocusTrap(showModal);
  const [replyText, setReplyText] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  const fetchStats = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/v1/contact/stats`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStats(response.data.data || {
        total: 0,
        today: 0,
        thisWeek: 0,
        byStatus: []
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  }, []);

  const fetchMessages = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      
      if (filters.status) params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);
      params.append('page', filters.page);
      params.append('limit', filters.limit);

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/v1/contact?${params.toString()}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessages(response.data.data || []);
      setPagination(response.data.pagination || {});
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchStats();
    fetchMessages();
  }, [fetchStats, fetchMessages]);

  const handleViewMessage = (message) => {
    setSelectedMessage(message);
    setShowModal(true);
    setReplyText(message.reply || '');
    setAdminNotes(message.adminNotes || '');
    
    // Mark as read if pending
    if (message.status === 'pending') {
      markAsRead(message._id);
    }
  };

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/v1/contact/${id}/mark-read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchMessages();
      fetchStats();
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/v1/contact/${selectedMessage._id}/reply`,
        { reply: replyText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Reply sent successfully!');
      setShowModal(false);
      fetchMessages();
      fetchStats();
    } catch (error) {
      console.error('Failed to send reply:', error);
      alert('Failed to send reply');
    }
  };

  const handleUpdateStatus = async (status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/v1/contact/${selectedMessage._id}/status`,
        { status, adminNotes },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Status updated successfully!');
      setShowModal(false);
      fetchMessages();
      fetchStats();
    } catch (error) {
      console.error('Failed to update status:', error);
      alert('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/api/v1/contact/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Message deleted successfully');
      setShowModal(false);
      fetchMessages();
      fetchStats();
    } catch (error) {
      console.error('Failed to delete message:', error);
      alert('Failed to delete message');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { class: 'badge-pending', text: '⏳ Pending' },
      read: { class: 'badge-read', text: '👁️ Read' },
      replied: { class: 'badge-replied', text: '✓ Replied' },
      archived: { class: 'badge-archived', text: '📦 Archived' }
    };
    return badges[status] || badges.pending;
  };

  const getStatusCount = (status) => {
    const statusObj = stats.byStatus.find(s => s._id === status);
    return statusObj ? statusObj.count : 0;
  };

  if (loading && messages.length === 0) {
    return <Loader />;
  }

  return (
    <div className="contact-messages-page">
      <main id="main-content">
        <div className="messages-container">
          {/* Header */}
          <div className="page-header">
            <div>
              <h1 className="page-title">Contact Messages</h1>
              <p className="page-subtitle">Manage inquiries from visitors</p>
            </div>
          <Link to="/admin" className="btn-back">← Back to Dashboard</Link>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card total">
            <div className="stat-icon">📧</div>
            <div className="stat-content">
              <h3>Total Messages</h3>
              <p className="stat-value">{stats.total}</p>
            </div>
          </div>
          <div className="stat-card today">
            <div className="stat-icon">📅</div>
            <div className="stat-content">
              <h3>Today</h3>
              <p className="stat-value">{stats.today}</p>
            </div>
          </div>
          <div className="stat-card week">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>This Week</h3>
              <p className="stat-value">{stats.thisWeek}</p>
            </div>
          </div>
          <div className="stat-card pending">
            <div className="stat-icon">⏳</div>
            <div className="stat-content">
              <h3>Pending</h3>
              <p className="stat-value">{getStatusCount('pending')}</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="filter-group">
            <label htmlFor="filter-status">Status:</label>
            <select
              id="filter-status"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
            >
              <option value="">All</option>
              <option value="pending">Pending</option>
              <option value="read">Read</option>
              <option value="replied">Replied</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="filter-search">Search:</label>
            <input
              id="filter-search"
              type="text"
              placeholder="Search by name, email, or subject..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            />
          </div>
        </div>

        {/* Messages Table */}
        <div className="messages-section">
          <div className="section-header">
            <h2>Messages ({messages.length})</h2>
          </div>
          <div className="table-container">
            <table className="messages-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {messages.map((message) => (
                  <tr key={message._id} className={message.status === 'pending' ? 'unread' : ''}>
                    <td>{new Date(message.createdAt).toLocaleDateString()}</td>
                    <td className="name">{message.name}</td>
                    <td className="email">{message.email}</td>
                    <td>{message.phone}</td>
                    <td className="subject">{message.subject}</td>
                    <td>
                      <span className={`badge ${getStatusBadge(message.status).class}`}>
                        {getStatusBadge(message.status).text}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn-view"
                        onClick={() => handleViewMessage(message)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {(pagination.prev || pagination.next) && (
            <div className="pagination">
              <button
                onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                disabled={!pagination.prev}
                className="btn-page"
              >
                ← Previous
              </button>
              <span className="page-info">Page {filters.page}</span>
              <button
                onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                disabled={!pagination.next}
                className="btn-page"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Message Detail Modal */}
      {showModal && selectedMessage && (
        <div 
          className="modal-overlay"
          role="button"
          tabIndex={-1}
          onClick={() => setShowModal(false)}
          onKeyPress={(e) => {
            if (e.key === 'Escape') {
              setShowModal(false);
            }
          }}
        >
          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
          <div 
            ref={modalRef}
            className="modal-content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="message-modal-title"
            onClick={(e) => e.stopPropagation()}
            onKeyPress={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 id="message-modal-title">Message Details</h2>
              <button 
                className="btn-close" 
                onClick={() => setShowModal(false)} 
                aria-label="Close message details"
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="message-details">
                <div className="detail-row">
                  <strong>From:</strong>
                  <span>{selectedMessage.name}</span>
                </div>
                <div className="detail-row">
                  <strong>Email:</strong>
                  <span><a href={`mailto:${selectedMessage.email}`}>{selectedMessage.email}</a></span>
                </div>
                <div className="detail-row">
                  <strong>Phone:</strong>
                  <span><a href={`tel:${selectedMessage.phone}`}>{selectedMessage.phone}</a></span>
                </div>
                <div className="detail-row">
                  <strong>Subject:</strong>
                  <span>{selectedMessage.subject}</span>
                </div>
                <div className="detail-row">
                  <strong>Date:</strong>
                  <span>{new Date(selectedMessage.createdAt).toLocaleString()}</span>
                </div>
                <div className="detail-row">
                  <strong>Status:</strong>
                  <span className={`badge ${getStatusBadge(selectedMessage.status).class}`}>
                    {getStatusBadge(selectedMessage.status).text}
                  </span>
                </div>
                {selectedMessage.readAt && (
                  <div className="detail-row">
                    <strong>Read At:</strong>
                    <span>{new Date(selectedMessage.readAt).toLocaleString()}</span>
                  </div>
                )}
                {selectedMessage.repliedAt && (
                  <div className="detail-row">
                    <strong>Replied At:</strong>
                    <span>{new Date(selectedMessage.repliedAt).toLocaleString()}</span>
                  </div>
                )}
              </div>

              <div className="message-content">
                <h3>Message:</h3>
                <p>{selectedMessage.message}</p>
              </div>

              {selectedMessage.reply && (
                <div className="reply-content">
                  <h3>Your Reply:</h3>
                  <p>{selectedMessage.reply}</p>
                </div>
              )}

              {/* Reply Form */}
              <div className="reply-section">
                <h3>Reply to Message:</h3>
                <form onSubmit={handleReply}>
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type your reply here..."
                    rows="4"
                    required
                  />
                  <button type="submit" className="btn-send-reply">
                    Send Reply
                  </button>
                </form>
              </div>

              {/* Admin Notes */}
              <div className="notes-section">
                <h3>Admin Notes:</h3>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add internal notes..."
                  rows="3"
                  maxLength="500"
                />
                <div className="char-count">{adminNotes.length}/500</div>
              </div>

              {/* Status Actions */}
              <div className="status-actions">
                <h3>Update Status:</h3>
                <div className="status-buttons">
                  <button
                    onClick={() => handleUpdateStatus('read')}
                    className="btn-status btn-read"
                    disabled={selectedMessage.status === 'read'}
                  >
                    Mark as Read
                  </button>
                  <button
                    onClick={() => handleUpdateStatus('replied')}
                    className="btn-status btn-replied"
                    disabled={selectedMessage.status === 'replied'}
                  >
                    Mark as Replied
                  </button>
                  <button
                    onClick={() => handleUpdateStatus('archived')}
                    className="btn-status btn-archived"
                  >
                    Archive
                  </button>
                  <button
                    onClick={() => handleDelete(selectedMessage._id)}
                    className="btn-status btn-delete"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      </main>

      <ScrollToTop theme="admin" />
    </div>
  );
};

export default ContactMessages;

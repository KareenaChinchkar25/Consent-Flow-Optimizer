import React, { useState, useEffect } from 'react';
import './App.css';

const App = () => {
  const [activeView, setActiveView] = useState('overview');
  const [consents, setConsents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('30d');

  useEffect(() => {
    const loadData = async () => {
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      const sampleData = [
        {
          id: 'CT-2024-0017',
          application: 'Salesforce CRM',
          vendor: 'Salesforce Inc.',
          category: 'Customer Data',
          permission: 'Contact Database Access',
          purpose: 'Sales pipeline management and customer tracking',
          status: 'active',
          riskLevel: 'elevated',
          riskScore: 72,
          grantedDate: '2024-01-15',
          reviewDate: '2024-07-15',
          dataProcessors: ['AWS East', 'Backup Service', 'Analytics Team'],
          retention: 24,
          compliance: ['GDPR', 'CCPA'],
          lastAccessed: '2024-03-20'
        },
        {
          id: 'CT-2024-0034',
          application: 'Workday HR',
          vendor: 'Workday Inc.',
          category: 'Employee Data',
          permission: 'HR Records Access',
          purpose: 'Employee management and payroll processing',
          status: 'active',
          riskLevel: 'low',
          riskScore: 28,
          grantedDate: '2024-02-01',
          reviewDate: '2024-08-01',
          dataProcessors: ['Workday Cloud', 'Internal HR'],
          retention: 36,
          compliance: ['GDPR', 'SOC2'],
          lastAccessed: '2024-03-18'
        },
        {
          id: 'CT-2023-0289',
          application: 'Google Analytics',
          vendor: 'Google LLC',
          category: 'Marketing Data',
          permission: 'User Behavior Tracking',
          purpose: 'Website analytics and conversion optimization',
          status: 'expired',
          riskLevel: 'high',
          riskScore: 85,
          grantedDate: '2023-11-10',
          reviewDate: '2024-05-10',
          dataProcessors: ['Google Cloud', 'Data Studio'],
          retention: 12,
          compliance: ['GDPR'],
          lastAccessed: '2024-02-15'
        },
        {
          id: 'CT-2024-0056',
          application: 'Slack Enterprise',
          vendor: 'Salesforce Inc.',
          category: 'Communication',
          permission: 'Message History',
          purpose: 'Team collaboration and knowledge retention',
          status: 'active',
          riskLevel: 'medium',
          riskScore: 45,
          grantedDate: '2024-01-28',
          reviewDate: '2024-04-28',
          dataProcessors: ['Slack Infrastructure', 'Compliance Archive'],
          retention: 18,
          compliance: ['SOC2', 'ISO27001'],
          lastAccessed: '2024-03-22'
        }
      ];
      
      setConsents(sampleData);
      setLoading(false);
    };

    loadData();
  }, []);

  const stats = {
    total: consents.length,
    active: consents.filter(c => c.status === 'active').length,
    requiresReview: consents.filter(c => {
      const reviewDate = new Date(c.reviewDate);
      const today = new Date();
      const diffTime = reviewDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 30 && c.status === 'active';
    }).length,
    highRisk: consents.filter(c => c.riskLevel === 'high').length
  };

  const handleStatusChange = (consentId, newStatus) => {
    setConsents(prev => prev.map(consent => 
      consent.id === consentId ? { ...consent, status: newStatus } : consent
    ));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDaysUntil = (futureDate) => {
    const future = new Date(futureDate);
    const today = new Date();
    const diffTime = future - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-content">
          <div className="loading-indicator"></div>
          <h3>Loading Consent Center</h3>
          <p>Preparing your compliance dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="consent-manager">
      <header className="main-header">
        <div className="header-container">
          <div className="brand">
            <div className="logo">CM</div>
            <div className="brand-text">
              <h1>ConsentManager</h1>
              <span className="product-edition">Enterprise</span>
            </div>
          </div>
          
          <nav className="primary-nav">
            <button 
              className={`nav-link ${activeView === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveView('overview')}
            >
              Overview
            </button>
            <button 
              className={`nav-link ${activeView === 'consents' ? 'active' : ''}`}
              onClick={() => setActiveView('consents')}
            >
              Consents
            </button>
            <button 
              className={`nav-link ${activeView === 'reports' ? 'active' : ''}`}
              onClick={() => setActiveView('reports')}
            >
              Reports
            </button>
            <button 
              className={`nav-link ${activeView === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveView('settings')}
            >
              Settings
            </button>
          </nav>

          <div className="user-controls">
            <div className="timeframe-selector">
              <select 
                value={timeframe} 
                onChange={(e) => setTimeframe(e.target.value)}
                className="timeframe-dropdown"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last quarter</option>
                <option value="1y">Last year</option>
              </select>
            </div>
            <div className="user-profile">
              <div className="profile-avatar">AJ</div>
            </div>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="content-area">
          
          {activeView === 'overview' && (
            <div className="overview-view">
              <div className="page-title">
                <h2>Compliance Overview</h2>
                <p>Monitor your organization's consent management status</p>
              </div>

              <div className="metrics-panel">
                <div className="metric-tile">
                  <div className="metric-value">{stats.total}</div>
                  <div className="metric-info">
                    <div className="metric-label">Active Consents</div>
                    <div className="metric-change">+2 this month</div>
                  </div>
                  <div className="metric-icon">📋</div>
                </div>

                <div className="metric-tile">
                  <div className="metric-value">{stats.requiresReview}</div>
                  <div className="metric-info">
                    <div className="metric-label">Requiring Review</div>
                    <div className="metric-change">Due within 30 days</div>
                  </div>
                  <div className="metric-icon">⏰</div>
                </div>

                <div className="metric-tile">
                  <div className="metric-value">{stats.highRisk}</div>
                  <div className="metric-info">
                    <div className="metric-label">High Risk Items</div>
                    <div className="metric-change">Needs attention</div>
                  </div>
                  <div className="metric-icon">⚠️</div>
                </div>

                <div className="metric-tile">
                  <div className="metric-value">94%</div>
                  <div className="metric-info">
                    <div className="metric-label">Compliance Score</div>
                    <div className="metric-change positive">+2% from last month</div>
                  </div>
                  <div className="metric-icon">✅</div>
                </div>
              </div>

              <div className="content-grid">
                <div className="card recent-activity">
                  <div className="card-header">
                    <h3>Recent Activity</h3>
                    <button className="text-button">View All</button>
                  </div>
                  <div className="activity-list">
                    {consents.slice(0, 4).map(consent => (
                      <div key={consent.id} className="activity-item">
                        <div className="activity-icon">
                          {consent.status === 'active' ? '🔵' : '⚪'}
                        </div>
                        <div className="activity-details">
                          <div className="activity-title">{consent.application}</div>
                          <div className="activity-description">
                            {consent.permission} • {formatDate(consent.lastAccessed)}
                          </div>
                        </div>
                        <div className={`risk-indicator ${consent.riskLevel}`}>
                          {consent.riskScore}%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card quick-actions">
                  <div className="card-header">
                    <h3>Quick Actions</h3>
                  </div>
                  <div className="actions-grid">
                    <button className="action-button">
                      <div className="action-icon">➕</div>
                      <span>New Consent</span>
                    </button>
                    <button className="action-button">
                      <div className="action-icon">📊</div>
                      <span>Generate Report</span>
                    </button>
                    <button className="action-button">
                      <div className="action-icon">👥</div>
                      <span>Team Access</span>
                    </button>
                    <button className="action-button">
                      <div className="action-icon">⚙️</div>
                      <span>Settings</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeView === 'consents' && (
            <div className="consents-view">
              <div className="view-header">
                <div className="header-content">
                  <h2>Consent Management</h2>
                  <p>Manage and monitor all data processing consents</p>
                </div>
                <div className="header-actions">
                  <button className="btn btn-primary">
                    <span className="btn-icon">+</span>
                    Add Consent
                  </button>
                  <button className="btn btn-secondary">
                    Export
                  </button>
                </div>
              </div>

              <div className="filters-bar">
                <div className="filter-group">
                  <label>Status</label>
                  <select className="filter-select">
                    <option>All Status</option>
                    <option>Active</option>
                    <option>Expired</option>
                    <option>Revoked</option>
                  </select>
                </div>
                <div className="filter-group">
                  <label>Risk Level</label>
                  <select className="filter-select">
                    <option>All Risks</option>
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>
                <div className="filter-group">
                  <label>Category</label>
                  <select className="filter-select">
                    <option>All Categories</option>
                    <option>Customer Data</option>
                    <option>Employee Data</option>
                    <option>Marketing Data</option>
                  </select>
                </div>
                <div className="search-box">
                  <input 
                    type="text" 
                    placeholder="Search consents..." 
                    className="search-input"
                  />
                </div>
              </div>

              <div className="consents-list">
                {consents.map(consent => (
                  <ConsentItem 
                    key={consent.id}
                    consent={consent}
                    onStatusChange={handleStatusChange}
                    formatDate={formatDate}
                    getDaysUntil={getDaysUntil}
                  />
                ))}
              </div>
            </div>
          )}

          {activeView === 'reports' && (
            <div className="reports-view">
              <div className="page-title">
                <h2>Compliance Reports</h2>
                <p>Generate and view compliance reports</p>
              </div>
              <div className="reports-grid">
                <div className="report-card">
                  <h3>GDPR Compliance</h3>
                  <p>Current status: Compliant</p>
                  <button className="btn btn-secondary">View Report</button>
                </div>
                <div className="report-card">
                  <h3>Data Retention</h3>
                  <p>24 of 28 consents compliant</p>
                  <button className="btn btn-secondary">View Report</button>
                </div>
              </div>
            </div>
          )}

          {activeView === 'settings' && (
            <div className="settings-view">
              <div className="page-title">
                <h2>Settings</h2>
                <p>Configure your consent management preferences</p>
              </div>
              <div className="settings-panel">
                <div className="setting-item">
                  <label>Automatic Renewal Notifications</label>
                  <input type="checkbox" defaultChecked />
                </div>
                <div className="setting-item">
                  <label>Risk Assessment Alerts</label>
                  <input type="checkbox" defaultChecked />
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const ConsentItem = ({ consent, onStatusChange, formatDate, getDaysUntil }) => {
  const daysUntilReview = getDaysUntil(consent.reviewDate);
  
  return (
    <div className={`consent-item ${consent.riskLevel}-risk`}>
      <div className="consent-main">
        <div className="consent-info">
          <div className="consent-header">
            <h4 className="consent-title">{consent.application}</h4>
            <span className="consent-id">{consent.id}</span>
          </div>
          <div className="consent-details">
            <div className="detail">
              <span className="label">Vendor:</span>
              <span>{consent.vendor}</span>
            </div>
            <div className="detail">
              <span className="label">Permission:</span>
              <span>{consent.permission}</span>
            </div>
            <div className="detail">
              <span className="label">Purpose:</span>
              <span>{consent.purpose}</span>
            </div>
          </div>
        </div>

        <div className="consent-meta">
          <div className="meta-item">
            <span className="meta-label">Status</span>
            <span className={`status-tag status-${consent.status}`}>
              {consent.status}
            </span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Risk Level</span>
            <span className={`risk-tag risk-${consent.riskLevel}`}>
              {consent.riskLevel}
            </span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Review Date</span>
            <span className={daysUntilReview <= 30 ? 'date-warning' : ''}>
              {formatDate(consent.reviewDate)}
            </span>
          </div>
        </div>
      </div>

      <div className="consent-actions">
        {consent.status === 'active' && (
          <>
            <button 
              className="btn btn-outline"
              onClick={() => onStatusChange(consent.id, 'revoked')}
            >
              Revoke
            </button>
            <button className="btn btn-outline">
              Modify
            </button>
            {daysUntilReview <= 30 && (
              <button className="btn btn-primary">
                Renew
              </button>
            )}
          </>
        )}
        <button className="btn btn-text">
          Details
        </button>
      </div>
    </div>
  );
};

export default App;
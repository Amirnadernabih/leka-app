import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Input from '../../components/ui/Input';
import { Pagination } from '../../components/ui/Table';
import { Modal, ModalBody, ModalFooter, ModalHeader } from '../../components/ui/Modal';
import { useApi } from '../../hooks/useApi';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Domain, LeakSearchResult, Notification, PaginatedResponse, CompanyDashboardData, LeakReportRecord } from '../../types/api';
import { apiService } from '../../services/api';
import { toast } from 'react-hot-toast';

interface CompanyDashboardProps {
  initialTab?: 'overview' | 'domains' | 'search' | 'notifications';
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fira+Code:wght@400;500&display=swap');

  .adm * { box-sizing: border-box; }

  .adm {
    --white:       #ffffff;
    --bg:          #f5f7fa;
    --surface:     #ffffff;
    --border:      #e8ecf0;
    --border-mid:  #d0d7df;

    --blue:        #2563eb;
    --blue-lt:     #eff4ff;
    --blue-mid:    #bfcffd;

    --green:       #16a34a;
    --green-lt:    #f0fdf4;
    --green-mid:   #bbf7d0;

    --amber:       #d97706;
    --amber-lt:    #fffbeb;
    --amber-mid:   #fde68a;

    --red:         #dc2626;
    --red-lt:      #fef2f2;
    --red-mid:     #fecaca;

    --purple:      #7c3aed;
    --purple-lt:   #f5f3ff;
    --purple-mid:  #ddd6fe;

    --slate-50:    #f8fafc;
    --slate-100:   #f1f5f9;
    --slate-200:   #e2e8f0;
    --slate-400:   #94a3b8;
    --slate-500:   #64748b;
    --slate-700:   #334155;
    --slate-900:   #0f172a;

    --radius-sm:   8px;
    --radius-md:   12px;
    --radius-lg:   16px;

    --shadow-xs:   0 1px 2px rgba(15,23,42,0.04);
    --shadow-sm:   0 1px 3px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04);
    --shadow-md:   0 4px 12px rgba(15,23,42,0.08), 0 1px 3px rgba(15,23,42,0.04);

    font-family: 'Plus Jakarta Sans', sans-serif;
    color: var(--slate-900);
  }

  .adm-page-hdr { margin-bottom: 28px; }
  .adm-page-title {
    font-size: 22px; font-weight: 800; color: var(--slate-900);
    letter-spacing: -0.03em; line-height: 1.2;
  }
  .adm-page-subtitle {
    font-size: 13px; color: var(--slate-400); margin-top: 3px; font-weight: 400;
  }

  .adm-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 16px; margin-bottom: 28px;
  }
  .adm-stat {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius-lg); padding: 22px 24px 22px 28px;
    box-shadow: var(--shadow-sm); display: flex; align-items: center;
    gap: 18px; transition: box-shadow 0.2s, transform 0.2s;
    position: relative; overflow: hidden;
  }
  .adm-stat:hover { box-shadow: var(--shadow-md); transform: translateY(-1px); }
  .adm-stat-bar {
    position: absolute; left: 0; top: 0; bottom: 0;
    width: 4px; border-radius: 4px 0 0 4px;
  }
  .adm-stat-bar.green  { background: var(--green); }
  .adm-stat-bar.blue   { background: var(--blue); }
  .adm-stat-bar.purple { background: var(--purple); }
  .adm-stat-bar.amber  { background: var(--amber); }
  .adm-stat-icon {
    width: 48px; height: 48px; border-radius: var(--radius-md);
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .adm-stat-icon svg { width: 22px; height: 22px; }
  .adm-stat-icon.green  { background: var(--green-lt);  color: var(--green); }
  .adm-stat-icon.blue   { background: var(--blue-lt);   color: var(--blue); }
  .adm-stat-icon.purple { background: var(--purple-lt); color: var(--purple); }
  .adm-stat-icon.amber  { background: var(--amber-lt);  color: var(--amber); }
  .adm-stat-label {
    font-size: 11px; font-weight: 700; letter-spacing: 0.07em;
    text-transform: uppercase; color: var(--slate-400); margin-bottom: 6px;
  }
  .adm-stat-value {
    font-size: 28px; font-weight: 800; letter-spacing: -0.03em;
    color: var(--slate-900); line-height: 1;
  }
  .adm-stat-value.sm { font-size: 17px; letter-spacing: -0.01em; }
  .adm-stat-value.green-text { color: var(--green); }

  .adm-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); overflow: hidden;
  }
  .adm-card-hdr {
    padding: 16px 24px; border-bottom: 1px solid var(--border);
    display: flex; align-items: center; justify-content: space-between;
    background: var(--slate-50);
  }
  .adm-card-title {
    font-size: 13.5px; font-weight: 700; color: var(--slate-700);
    display: flex; align-items: center; gap: 8px;
  }
  .title-pip {
    width: 7px; height: 7px; border-radius: 50%;
    background: var(--blue); flex-shrink: 0;
  }

  .adm-tbl-wrap { overflow-x: auto; }
  .adm-tbl { width: 100%; border-collapse: collapse; }
  .adm-tbl thead tr { background: var(--slate-50); border-bottom: 2px solid var(--border); }
  .adm-tbl th {
    padding: 11px 18px; text-align: left;
    font-size: 10.5px; font-weight: 700; letter-spacing: 0.09em;
    text-transform: uppercase; color: var(--slate-400); white-space: nowrap;
  }
  .adm-tbl td {
    padding: 13px 18px; font-size: 13.5px; color: var(--slate-700);
    border-bottom: 1px solid var(--border); vertical-align: middle;
  }
  .adm-tbl tr:last-child td { border-bottom: none; }
  .adm-tbl tbody tr { transition: background 0.12s; }
  .adm-tbl tbody tr:hover td { background: var(--slate-50); }

  .cell-name { font-weight: 700; color: var(--slate-900); }
  .cell-mono { font-family: 'Fira Code', monospace; font-size: 12px; color: var(--slate-500); }
  .cell-muted { color: var(--slate-400); font-size: 13px; }

  .name-cell { display: flex; align-items: center; gap: 10px; }
  .row-av {
    width: 32px; height: 32px; border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-size: 11.5px; font-weight: 700; flex-shrink: 0;
  }

  .badge {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 4px 10px; border-radius: 20px;
    font-size: 11.5px; font-weight: 600; white-space: nowrap;
  }
  .bdot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; opacity: 0.7; }
  .bg-green  { background: var(--green-lt);  color: var(--green);  border: 1px solid var(--green-mid); }
  .bg-red    { background: var(--red-lt);    color: var(--red);    border: 1px solid var(--red-mid); }
  .bg-amber  { background: var(--amber-lt);  color: var(--amber);  border: 1px solid var(--amber-mid); }
  .bg-blue   { background: var(--blue-lt);   color: var(--blue);   border: 1px solid var(--blue-mid); }
  .bg-purple { background: var(--purple-lt); color: var(--purple); border: 1px solid var(--purple-mid); }
  .bg-slate  { background: var(--slate-100); color: var(--slate-500); border: 1px solid var(--slate-200); }

  .btn {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 6px 13px; border-radius: var(--radius-sm);
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 12px; font-weight: 600;
    cursor: pointer; border: 1px solid transparent;
    transition: all 0.14s; white-space: nowrap;
  }
  .btn:disabled { opacity: 0.4; pointer-events: none; }
  .btn svg { width: 13px; height: 13px; }
  .btn-primary { background: var(--blue); color: #fff; border-color: var(--blue); box-shadow: 0 1px 3px rgba(37,99,235,.3); }
  .btn-primary:hover { background: #1d4ed8; box-shadow: 0 3px 8px rgba(37,99,235,.35); }
  .btn-ghost { background: transparent; color: var(--slate-500); border-color: var(--border); }
  .btn-ghost:hover { background: var(--slate-50); color: var(--slate-700); border-color: var(--border-mid); }
  .btn-danger { background: var(--red-lt); color: var(--red); border-color: var(--red-mid); }
  .btn-danger:hover { background: #fee2e2; }
  .btn-success { background: var(--green-lt); color: var(--green); border-color: var(--green-mid); }
  .btn-success:hover { background: #dcfce7; }
  .btn-lg { padding: 9px 20px; font-size: 13px; border-radius: var(--radius-md); }
  .action-row { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }

  .filter-bar {
    display: grid; grid-template-columns: 1fr 1fr 1fr;
    gap: 12px; padding: 16px 24px;
    background: var(--slate-50); border-bottom: 1px solid var(--border);
  }
  @media (max-width: 640px) { .filter-bar { grid-template-columns: 1fr; } }
  .f-input {
    background: var(--white); border: 1px solid var(--border);
    border-radius: var(--radius-sm); color: var(--slate-900);
    font-family: 'Plus Jakarta Sans', sans-serif; font-size: 13px;
    padding: 8px 12px; outline: none; transition: border-color .15s;
    width: 100%; box-shadow: var(--shadow-xs);
  }
  .f-input::placeholder { color: var(--slate-400); }
  .f-input:focus { border-color: var(--blue); box-shadow: 0 0 0 3px rgba(37,99,235,.08); }

  .activity-item {
    display: flex; align-items: flex-start; gap: 14px;
    padding: 14px 24px; border-bottom: 1px solid var(--border);
    transition: background .12s;
  }
  .activity-item:last-child { border-bottom: none; }
  .activity-item:hover { background: var(--slate-50); }
  .activity-ico {
    width: 34px; height: 34px; border-radius: 10px;
    background: var(--blue-lt); color: var(--blue);
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .activity-ico svg { width: 15px; height: 15px; }
  .activity-desc { font-size: 13.5px; color: var(--slate-700); line-height: 1.5; font-weight: 500; }
  .activity-time { font-size: 11.5px; color: var(--slate-400); margin-top: 3px; font-family: 'Fira Code', monospace; }

  .adm-pgn { padding: 13px 20px; border-top: 1px solid var(--border); background: var(--slate-50); }

  .adm-spin { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 64px; gap: 14px; }
  .spinner { width: 28px; height: 28px; border-radius: 50%; border: 2px solid var(--slate-200); border-top-color: var(--blue); animation: spin .65s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .adm-spin p { font-size: 13px; color: var(--slate-400); }
  .adm-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 64px 24px; color: var(--slate-400); gap: 10px; }
  .adm-empty svg { width: 38px; height: 38px; opacity: .35; }
  .adm-empty p { font-size: 13px; }

  .field-grp { display: flex; flex-direction: column; gap: 5px; }
  .field-lbl { font-size: 11px; font-weight: 700; letter-spacing: .07em; text-transform: uppercase; color: var(--slate-400); }
  .modal-sec-lbl { font-size: 11px; font-weight: 700; letter-spacing: .07em; text-transform: uppercase; color: var(--blue); padding-top: 4px; }
  .adm-sel {
    width: 100%; background: var(--white); border: 1px solid var(--border);
    border-radius: var(--radius-sm); color: var(--slate-900);
    font-family: 'Plus Jakarta Sans', sans-serif; font-size: 13px;
    padding: 9px 12px; outline: none; transition: border-color .15s; box-shadow: var(--shadow-xs);
  }
  .adm-sel:focus { border-color: var(--blue); box-shadow: 0 0 0 3px rgba(37,99,235,.08); }
  .adm-sel option { background: #fff; }

  .mb-6 { margin-bottom: 24px; }
  .charts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
  @media (max-width: 900px) { .charts-grid { grid-template-columns: 1fr; } }
  .chart-wrap { padding: 14px 20px 22px; height: 300px; }
`;

const CompanyDashboard: React.FC<CompanyDashboardProps> = ({ initialTab = 'overview' }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'domains' | 'search' | 'notifications'>(initialTab);
  const [showDomainModal, setShowDomainModal] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState<Domain | null>(null);
  const [domainName, setDomainName] = useState('');
  const [monitorSubdomains, setMonitorSubdomains] = useState(true);
  const [isSubmittingDomain, setIsSubmittingDomain] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'email' | 'domain' | 'username'>('email');
  const [domainPage, setDomainPage] = useState(1);
  const [notificationPage, setNotificationPage] = useState(1);
  const [searchPage, setSearchPage] = useState(1);
  const [searchTotal, setSearchTotal] = useState(0);
  const [searchLimit, setSearchLimit] = useState(10);
  const [selectedLeak, setSelectedLeak] = useState<LeakSearchResult | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false); // Items per page
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportLeak, setReportLeak] = useState<LeakSearchResult | null>(null);
  const [reportData, setReportData] = useState<LeakReportRecord | null>(null);
  const [isReportLoading, setIsReportLoading] = useState(false);
  const [isReportSaving, setIsReportSaving] = useState(false);
  
  // Discord State
  const [discordWebhook, setDiscordWebhook] = useState('');
  const [discordEnabled, setDiscordEnabled] = useState(false);
  const [isDiscordLoading, setIsDiscordLoading] = useState(false);
  const [isTestNotificationLoading, setIsTestNotificationLoading] = useState(false);

  // API hooks
  const { data: domains, loading: domainsLoading, refetch: refetchDomains } = useApi<PaginatedResponse<Domain>>(() => 
    apiService.getDomains(10, (domainPage - 1) * 10),
    [domainPage]
  );
  
  const { data: notifications, loading: notificationsLoading, refetch: refetchNotifications } = useApi<PaginatedResponse<Notification>>(() => 
    apiService.getNotifications(10, (notificationPage - 1) * 10),
    [notificationPage]
  );
  
  const { data: dashboardData, refetch: refetchDashboard } = useApi<CompanyDashboardData>(
    () => apiService.getCompanyDashboard(),
    [],
    {
      onError: (error) => {
        console.error('Dashboard API error:', error);
        toast.error('Failed to load dashboard data');
      },
      onSuccess: (data) => {
        console.log('Dashboard data loaded:', data);
      }
    }
  );
  const dashboardStats = dashboardData?.stats;
  const [searchResults, setSearchResults] = useState<LeakSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Effect to populate form when editing a domain
  useEffect(() => {
    if (selectedDomain) {
      setDomainName(selectedDomain.domain_name);
      setMonitorSubdomains(selectedDomain.monitor_subdomains);
    } else {
      setDomainName('');
      setMonitorSubdomains(true);
    }
  }, [selectedDomain]);

  const navigation = [
    {
      name: 'Overview',
      href: '#',
      icon: (
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2 2z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v4H8V5z" />
        </svg>
      ),
      current: activeTab === 'overview',
      onClick: () => setActiveTab('overview'),
    },
    {
      name: 'Domains',
      href: '#',
      icon: (
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9m0 9c-5 0-9-4-9-9s4-9 9-9" />
        </svg>
      ),
      current: activeTab === 'domains',
      onClick: () => setActiveTab('domains'),
    },
    {
      name: 'Leak Search',
      href: '#',
      icon: (
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      ),
      current: activeTab === 'search',
      onClick: () => setActiveTab('search'),
    },
    {
      name: 'Notifications',
      href: '#',
      icon: (
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4.343 12.344l1.414 1.414L12 7.515l6.243 6.243 1.414-1.414L12 4.687z" />
        </svg>
      ),
      current: activeTab === 'notifications',
      badge: notifications?.items?.filter(n => n.status !== 'read').length || 0,
      onClick: () => setActiveTab('notifications'),
    },
  ];

  useEffect(() => {
    if (activeTab === 'notifications') {
      fetchDiscordSettings();
    }
  }, [activeTab]);

  const fetchDiscordSettings = async () => {
    try {
      setIsDiscordLoading(true);
      const settings = await apiService.getDiscordSettings();
      setDiscordWebhook(settings.webhook_url || '');
      setDiscordEnabled(settings.enabled);
    } catch (error) {
      console.error('Failed to fetch Discord settings:', error);
    } finally {
      setIsDiscordLoading(false);
    }
  };

  const handleSaveDiscordSettings = async () => {
    try {
      setIsDiscordLoading(true);
      await apiService.updateDiscordSettings({
        webhook_url: discordWebhook,
        enabled: discordEnabled
      });
      toast.success('Discord settings saved successfully');
    } catch (error) {
      toast.error('Failed to save Discord settings');
      console.error(error);
    } finally {
      setIsDiscordLoading(false);
    }
  };

  const handleTestNotification = async () => {
    if (!discordWebhook) {
      toast.error('Please enter a webhook URL first');
      return;
    }
    
    try {
      setIsTestNotificationLoading(true);
      await apiService.sendTestDiscordNotification(discordWebhook);
      toast.success('Test notification sent successfully');
    } catch (error) {
      toast.error('Failed to send test notification');
      console.error(error);
    } finally {
      setIsTestNotificationLoading(false);
    }
  };

  const handleDomainSubmit = async () => {
    if (!domainName.trim()) {
      toast.error('Please enter a domain name');
      return;
    }

    setIsSubmittingDomain(true);
    try {
      if (selectedDomain) {
        // Update existing domain
        await apiService.updateDomain(selectedDomain.id, {
          monitor_subdomains: monitorSubdomains
        });
        toast.success('Domain updated successfully');
      } else {
        // Create new domain
        await apiService.createDomain({
          domain_name: domainName.trim(),
          monitor_subdomains: monitorSubdomains
        });
        toast.success('Domain added successfully');
      }
      
      setShowDomainModal(false);
      setSelectedDomain(null);
      setDomainName('');
      setMonitorSubdomains(true);
      refetchDomains();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || `Failed to ${selectedDomain ? 'update' : 'add'} domain`);
    } finally {
      setIsSubmittingDomain(false);
    }
  };

  const handleDomainDelete = async (domain: Domain) => {
    try {
      await apiService.deleteDomain(domain.id);
      toast.success('Domain deleted successfully');
      refetchDomains();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to delete domain');
    }
  };

  const handleSearch = async (page: number = 1) => {
    if (!searchQuery.trim()) {
      toast.error('Please enter a search query');
      return;
    }

    setIsSearching(true);
    try {
      // Use apiService to call search API endpoint
      const searchParams = {
        [searchType]: searchQuery,
        limit: searchLimit,
        offset: (page - 1) * searchLimit
      };
      
      const results = await apiService.searchLeaks(searchParams);
      setSearchResults(results.leaks || []);
      setSearchTotal(results.total || 0);
      setSearchPage(page);
      refetchDashboard();
      refetchNotifications();
      
      if (results.leaks?.length === 0) {
        toast('No leaks found for this query');
      } else {
        toast.success(`Found ${results.total || 0} potential leaks`);
      }
    } catch (error) {
      toast.error('Search failed. Please try again.');
      setSearchResults([]);
      setSearchTotal(0);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchPageChange = (page: number) => {
    handleSearch(page);
  };

  const handleViewDetails = (leak: LeakSearchResult) => {
    setSelectedLeak(leak);
    setIsDetailsModalOpen(true);
  };

  const handleCloseDetailsModal = () => {
    setSelectedLeak(null);
    setIsDetailsModalOpen(false);
  };

  const getLeakExternalId = (leak: LeakSearchResult) =>
    String(leak.id || leak.hash || `${leak.domain || 'unknown'}-${leak.email || leak.username || 'unknown'}`);

  const handleOpenReport = async (leak: LeakSearchResult) => {
    try {
      setIsReportLoading(true);
      setReportLeak(leak);
      setIsReportModalOpen(true);
      const report = await apiService.getOrCreateLeakReport({
        leak_external_id: getLeakExternalId(leak),
        domain: leak.domain,
        email: leak.email,
        username: leak.username,
        data_type: leak.data_type,
        source: leak.source,
        breach_date: leak.breach_date,
        severity: leak.severity || 'medium',
        leak_data: leak,
        time_client: new Date().toISOString()
      });
      setReportData(report);
    } catch (error) {
      toast.error('Failed to load report');
    } finally {
      setIsReportLoading(false);
    }
  };

  const handleSaveReport = async () => {
    if (!reportLeak || !reportData) return;
    try {
      setIsReportSaving(true);
      const saved = await apiService.updateLeakReport({
        leak_external_id: getLeakExternalId(reportLeak),
        severity: reportData.severity,
        status: reportData.status,
        verdict: reportData.verdict,
        time_client: reportData.time_client
      });
      setReportData(saved);
      toast.success('Report saved');
      refetchDashboard();
      refetchNotifications();
    } catch (error) {
      toast.error('Failed to save report');
    } finally {
      setIsReportSaving(false);
    }
  };

  const Spin = () => (
    <div className="adm-spin">
      <div className="spinner" />
      <p>Loading…</p>
    </div>
  );

  const Empty = ({ msg }: { msg: string }) => (
    <div className="adm-empty">
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
        />
      </svg>
      <p>{msg}</p>
    </div>
  );

  const CardHdr = ({ title, action }: { title: string; action?: React.ReactNode }) => (
    <div className="adm-card-hdr">
      <span className="adm-card-title">
        <span className="title-pip" />
        {title}
      </span>
      {action}
    </div>
  );

  const Badge = ({ cls, children }: { cls: string; children: React.ReactNode }) => (
    <span className={`badge ${cls}`}>
      <span className="bdot" />
      {children}
    </span>
  );

  const pageMeta: Record<string, { title: string; sub: string }> = {
    overview: { title: 'Overview', sub: 'Security posture and recent events' },
    domains: { title: 'Domains', sub: 'Manage monitored domains and status' },
    search: { title: 'Leak Search', sub: 'Search for potential data leaks' },
    notifications: { title: 'Notifications', sub: 'Discord integration and alert history' },
  };

  const renderOverview = () => (
    <>
      <div className="adm-stats">
        <div className="adm-stat">
          <div className="adm-stat-bar blue" />
          <div className="adm-stat-icon blue">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9m0 9c-5 0-9-4-9-9s4-9 9-9"
              />
            </svg>
          </div>
          <div>
            <div className="adm-stat-label">Monitored Domains</div>
            <div className="adm-stat-value">{dashboardStats?.total_domains || 0}</div>
          </div>
        </div>
        <div className="adm-stat">
          <div className="adm-stat-bar green" />
          <div className="adm-stat-icon green">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div>
            <div className="adm-stat-label">Verified Domains</div>
            <div className="adm-stat-value">{dashboardStats?.verified_domains || 0}</div>
          </div>
        </div>
        <div className="adm-stat">
          <div className="adm-stat-bar amber" />
          <div className="adm-stat-icon amber">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <div>
            <div className="adm-stat-label">Total Searches</div>
            <div className="adm-stat-value">{dashboardStats?.total_searches || 0}</div>
          </div>
        </div>
        <div className="adm-stat">
          <div className="adm-stat-bar purple" />
          <div className="adm-stat-icon purple">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <div>
            <div className="adm-stat-label">Potential Leaks</div>
            <div className="adm-stat-value">{dashboardStats?.potential_leaks || 0}</div>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="adm-card">
          <CardHdr title="False Positives by Date" />
          <div className="chart-wrap">
            {(dashboardData?.verdict_charts?.false_positive || []).length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboardData?.verdict_charts?.false_positive || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#dc2626" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Empty msg="No false-positive reports yet" />
            )}
          </div>
        </div>
        <div className="adm-card">
          <CardHdr title="True Positives by Date" />
          <div className="chart-wrap">
            {(dashboardData?.verdict_charts?.true_positive || []).length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboardData?.verdict_charts?.true_positive || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#16a34a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Empty msg="No true-positive reports yet" />
            )}
          </div>
        </div>
      </div>

      <div className="adm-card mb-6">
        <CardHdr title="Recent Searches" />
        {(dashboardStats?.recent_searches || []).length > 0 ? (
          (dashboardStats?.recent_searches as any[]).map((s: any, i: number) => (
            <div className="activity-item" key={i}>
              <div className="activity-ico">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="activity-desc">{s.query}</div>
                <div className="activity-time">{`${s.search_type} • ${s.timestamp}`}</div>
              </div>
              <div className="cell-mono">{`${s.results_count ?? 0} results`}</div>
            </div>
          ))
        ) : (
          <Empty msg="No recent searches to display" />
        )}
      </div>

      <div className="adm-card">
        <CardHdr title="Recent Notifications" />
        {(notifications?.items || []).slice(0, 5).length > 0 ? (
          (notifications?.items || []).slice(0, 5).map((n) => (
            <div className="activity-item" key={n.id}>
              <div className="activity-ico">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="activity-desc">{n.title}</div>
                <div className="activity-time">{n.created_at}</div>
              </div>
              {n.status !== 'read' && <Badge cls="bg-blue">New</Badge>}
            </div>
          ))
        ) : (
          <Empty msg="No recent notifications to display" />
        )}
      </div>
    </>
  );

  const renderDomains = () => (
    <div className="adm-card">
      <CardHdr
        title="All Domains"
        action={
          <button
            className="btn btn-primary btn-lg"
            onClick={() => {
              setSelectedDomain(null);
              setShowDomainModal(true);
            }}
          >
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="14" height="14">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            Add Domain
          </button>
        }
      />
      <div className="adm-tbl-wrap">
        <table className="adm-tbl">
          <thead>
            <tr>
              <th>Domain</th>
              <th>Status</th>
              <th>Verification</th>
              <th>Added</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {domainsLoading ? (
              <tr>
                <td colSpan={5}>
                  <Spin />
                </td>
              </tr>
            ) : (domains?.items?.length ?? 0) > 0 ? (
              domains!.items!.map((d: any) => (
                <tr key={d.id}>
                  <td>
                    <span className="cell-name cell-mono">{d.domain_name}</span>
                  </td>
                  <td>
                    <Badge cls={d.status === 'active' ? 'bg-green' : 'bg-slate'}>{d.status === 'active' ? 'Active' : 'Inactive'}</Badge>
                  </td>
                  <td>
                    <Badge cls={d.status === 'active' ? 'bg-green' : 'bg-amber'}>{d.status === 'active' ? 'Verified' : 'Pending'}</Badge>
                  </td>
                  <td>
                    <span className="cell-muted">{d.created_at ? new Date(d.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</span>
                  </td>
                  <td>
                    <div className="action-row">
                      <button className="btn btn-ghost" onClick={() => { setSelectedDomain(d); setShowDomainModal(true); }}>
                        Edit
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDomainDelete(d)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5}>
                  <Empty msg="No domains found" />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="adm-pgn">
        <Pagination
          currentPage={domainPage}
          totalPages={Math.ceil((domains?.total || 0) / 10)}
          totalItems={domains?.total || 0}
          itemsPerPage={10}
          onPageChange={setDomainPage}
        />
      </div>
    </div>
  );

  const renderSearch = () => (
    <>
      <div className="adm-card mb-6">
        <CardHdr title="Search for Data Leaks" />
        <div className="filter-bar">
          <input
            className="f-input"
            placeholder="Enter email or domain…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select className="f-input adm-sel" value={searchType} onChange={(e) => setSearchType(e.target.value as any)}>
            <option value="email">Email</option>
            <option value="domain">Domain</option>
          </select>
          <button
            className="btn btn-primary btn-lg"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => handleSearch(1)}
            disabled={isSearching || !searchQuery.trim()}
          >
            {isSearching ? 'Searching…' : 'Search for Leaks'}
          </button>
        </div>
      </div>

      <div className="adm-card">
        <CardHdr title="Search Results" />
        {searchResults.length > 0 ? (
          <>
            <div className="adm-tbl-wrap">
              <table className="adm-tbl">
                <thead>
                  <tr>
                    <th>Domain</th>
                    <th>Data Type</th>
                    <th>Severity</th>
                    <th>Details</th>
                    <th>Report</th>
                  </tr>
                </thead>
                <tbody>
                  {searchResults.map((r, i) => (
                    <tr key={r.id || i}>
                      <td>
                        <span className="cell-name">{r.domain || 'N/A'}</span>
                      </td>
                      <td>
                        <span className="cell-muted">{r.data_type || 'Credentials'}</span>
                      </td>
                      <td>
                        <Badge
                          cls={
                            r.severity === 'high'
                              ? 'bg-red'
                              : r.severity === 'medium'
                                ? 'bg-amber'
                                : r.severity === 'low'
                                  ? 'bg-green'
                                  : 'bg-blue'
                          }
                        >
                          {r.severity || 'Medium'}
                        </Badge>
                      </td>
                      <td>
                        <button className="btn btn-ghost" onClick={() => handleViewDetails(r)}>
                          View Details
                        </button>
                      </td>
                      <td>
                        <button className="btn btn-primary" onClick={() => handleOpenReport(r)}>
                          Report
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {searchTotal > searchLimit && (
              <div className="adm-pgn">
                <Pagination
                  currentPage={searchPage}
                  totalPages={Math.ceil(searchTotal / searchLimit)}
                  totalItems={searchTotal}
                  itemsPerPage={searchLimit}
                  onPageChange={handleSearchPageChange}
                />
              </div>
            )}
          </>
        ) : (
          <Empty msg="No search results to display" />
        )}
      </div>
    </>
  );

  const renderNotifications = () => (
    <>
      <div className="adm-card mb-6">
        <CardHdr
          title="Discord Integration"
          action={
            <button className="btn btn-primary" onClick={handleSaveDiscordSettings} disabled={isDiscordLoading}>
              {isDiscordLoading ? 'Saving…' : 'Save'}
            </button>
          }
        />
        <div style={{ padding: '16px 24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="checkbox"
                id="discordEnabled"
                checked={discordEnabled}
                onChange={(e) => setDiscordEnabled(e.target.checked)}
              />
              <label htmlFor="discordEnabled" style={{ fontSize: 13.5, color: 'var(--slate-700)', fontWeight: 600 }}>
                Enable Discord Notifications
              </label>
            </div>
            <div className="field-grp">
              <label className="field-lbl">Webhook URL</label>
              <div style={{ display: 'flex', gap: 10 }}>
                <input
                  className="f-input"
                  placeholder="https://discord.com/api/webhooks/…"
                  value={discordWebhook}
                  onChange={(e) => setDiscordWebhook(e.target.value)}
                  disabled={isDiscordLoading}
                />
                <button
                  className="btn btn-ghost"
                  onClick={handleTestNotification}
                  disabled={!discordWebhook || isTestNotificationLoading}
                >
                  {isTestNotificationLoading ? 'Sending…' : 'Send Test'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="adm-card">
        <CardHdr title="Notification History" />
        {notificationsLoading ? (
          <Spin />
        ) : (notifications?.items?.length ?? 0) > 0 ? (
          <>
            {(notifications?.items || []).map((n) => (
              <div className="activity-item" key={n.id}>
                <div className="activity-ico">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 17h5l-5 5v-5zM4.343 12.344l1.414 1.414L12 7.515l6.243 6.243 1.414-1.414L12 4.687z"
                    />
                  </svg>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="activity-desc">{n.title}</div>
                  <div className="cell-muted">{n.message}</div>
                  <div className="activity-time">{n.created_at}</div>
                </div>
                <Badge
                  cls={
                    n.notification_type === 'leak_alert'
                      ? 'bg-red'
                      : n.notification_type === 'security'
                        ? 'bg-amber'
                        : 'bg-blue'
                  }
                >
                  {n.notification_type}
                </Badge>
              </div>
            ))}
            <div className="adm-pgn">
              <Pagination
                currentPage={notificationPage}
                totalPages={Math.ceil((notifications?.total || 0) / 10)}
                onPageChange={setNotificationPage}
                totalItems={notifications?.total || 0}
                itemsPerPage={10}
              />
            </div>
          </>
        ) : (
          <Empty msg="No notifications found" />
        )}
      </div>
    </>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'domains':
        return renderDomains();
      case 'search':
        return renderSearch();
      case 'notifications':
        return renderNotifications();
      default:
        return renderOverview();
    }
  };

  const { title, sub } = pageMeta[activeTab];

  return (
    <>
      <style>{styles}</style>
      <DashboardLayout navigation={navigation} title="">
        <div className="adm">
          <div className="adm-page-hdr">
            <div className="adm-page-title">{title}</div>
            <div className="adm-page-subtitle">{sub}</div>
          </div>

          {renderContent()}
        </div>

        <Modal
          isOpen={showDomainModal}
          onClose={() => {
            setShowDomainModal(false);
            setSelectedDomain(null);
            setDomainName('');
            setMonitorSubdomains(true);
          }}
        >
          <ModalHeader>
            <h3
              style={{
                margin: 0,
                fontSize: 16,
                fontWeight: 800,
                color: '#0f172a',
                fontFamily: "'Plus Jakarta Sans',sans-serif",
                letterSpacing: '-0.02em',
              }}
            >
              {selectedDomain ? 'Edit Domain' : 'New Domain'}
            </h3>
          </ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field-grp">
                <label className="field-lbl">Domain Name *</label>
                <Input placeholder="example.com" value={domainName} onChange={(e) => setDomainName(e.target.value)} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox"
                  id="monitorSubdomains"
                  checked={monitorSubdomains}
                  onChange={(e) => setMonitorSubdomains(e.target.checked)}
                />
                <label htmlFor="monitorSubdomains" style={{ fontSize: 13.5, color: 'var(--slate-700)', fontWeight: 600 }}>
                  Monitor subdomains
                </label>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setShowDomainModal(false);
                setSelectedDomain(null);
                setDomainName('');
                setMonitorSubdomains(true);
              }}
              disabled={isSubmittingDomain}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleDomainSubmit}
              disabled={isSubmittingDomain || !domainName.trim()}
            >
              {isSubmittingDomain ? 'Saving…' : selectedDomain ? 'Update Domain' : 'Add Domain'}
            </button>
          </ModalFooter>
        </Modal>

        <Modal
          isOpen={isReportModalOpen}
          onClose={() => {
            setIsReportModalOpen(false);
            setReportLeak(null);
            setReportData(null);
          }}
        >
          <ModalHeader>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0f172a' }}>Leak Report</h3>
          </ModalHeader>
          <ModalBody>
            {isReportLoading ? (
              <Spin />
            ) : reportData ? (
              <div className="adm-tbl-wrap">
                <table className="adm-tbl">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Severity</th>
                      <th>Status</th>
                      <th>Verdict</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="cell-mono">{new Date(reportData.time_client).toLocaleString()}</td>
                      <td>
                        <select
                          className="adm-sel"
                          value={reportData.severity}
                          onChange={(e) => setReportData({ ...reportData, severity: e.target.value })}
                        >
                          <option value="low">low</option>
                          <option value="medium">medium</option>
                          <option value="high">high</option>
                          <option value="critical">critical</option>
                        </select>
                      </td>
                      <td>
                        <select
                          className="adm-sel"
                          value={reportData.status}
                          onChange={(e) => setReportData({ ...reportData, status: e.target.value as LeakReportRecord['status'] })}
                        >
                          <option value="awaiting actions">awaiting actions</option>
                          <option value="active">active</option>
                          <option value="in progress">in progress</option>
                          <option value="closed">closed</option>
                        </select>
                      </td>
                      <td>
                        <select
                          className="adm-sel"
                          value={reportData.verdict}
                          onChange={(e) => setReportData({ ...reportData, verdict: e.target.value as LeakReportRecord['verdict'] })}
                        >
                          <option value="awaiting actions">awaiting actions</option>
                          <option value="true positive">true positive</option>
                          <option value="false positive">false positive</option>
                        </select>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty msg="No report data available" />
            )}
          </ModalBody>
          <ModalFooter>
            <button className="btn btn-ghost" onClick={() => setIsReportModalOpen(false)}>
              Close
            </button>
            <button className="btn btn-primary" onClick={handleSaveReport} disabled={isReportSaving || !reportData}>
              {isReportSaving ? 'Saving…' : 'Save Report'}
            </button>
          </ModalFooter>
        </Modal>

        <Modal isOpen={isDetailsModalOpen} onClose={handleCloseDetailsModal}>
          <ModalHeader>
            <h3
              style={{
                margin: 0,
                fontSize: 16,
                fontWeight: 800,
                color: '#0f172a',
                fontFamily: "'Plus Jakarta Sans',sans-serif",
                letterSpacing: '-0.02em',
              }}
            >
              Leak Details
            </h3>
          </ModalHeader>
          <ModalBody>
            {selectedLeak && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="field-grp">
                  <label className="field-lbl">Username</label>
                  <div className="cell-mono">{selectedLeak.username || selectedLeak.email || 'N/A'}</div>
                </div>
                <div className="field-grp">
                  <label className="field-lbl">Password</label>
                  <div className="cell-mono">{selectedLeak.password || 'N/A'}</div>
                </div>
                <div className="field-grp">
                  <label className="field-lbl">Domain</label>
                  <div className="cell-muted">{selectedLeak.domain || 'N/A'}</div>
                </div>
                <div className="field-grp">
                  <label className="field-lbl">Verified</label>
                  <Badge cls={selectedLeak.verified ? 'bg-green' : 'bg-slate'}>{selectedLeak.verified ? 'Verified' : 'Unverified'}</Badge>
                </div>
                <div className="field-grp">
                  <label className="field-lbl">Severity</label>
                  <Badge
                    cls={
                      selectedLeak.severity === 'high'
                        ? 'bg-red'
                        : selectedLeak.severity === 'medium'
                          ? 'bg-amber'
                          : selectedLeak.severity === 'low'
                            ? 'bg-green'
                            : 'bg-blue'
                    }
                  >
                    {selectedLeak.severity || 'Medium'}
                  </Badge>
                </div>
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <button className="btn btn-ghost" onClick={handleCloseDetailsModal}>
              Close
            </button>
          </ModalFooter>
        </Modal>
      </DashboardLayout>
    </>
  );
};

export default CompanyDashboard;

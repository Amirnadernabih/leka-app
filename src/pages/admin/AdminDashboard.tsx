import React, { useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Pagination } from '../../components/ui/Table';
import { Modal, ModalBody, ModalFooter, ModalHeader } from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { useApi, useAdminDashboard } from '../../hooks/useApi';
import { Company, Domain, User } from '../../types/api';
import { toast } from 'react-hot-toast';
import apiService from '../../services/api';

interface AdminDashboardProps {
  initialTab?: 'overview' | 'companies' | 'users' | 'domains' | 'analytics';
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

  .role-chip {
    display: inline-flex; align-items: center; gap: 4px;
    font-size: 11.5px; font-weight: 600; padding: 3px 9px;
    border-radius: 6px; text-transform: capitalize;
  }
  .role-chip.super { background: var(--purple-lt); color: var(--purple); }
  .role-chip.user  { background: var(--slate-100); color: var(--slate-500); }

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

  .analytics-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  @media (max-width: 768px) { .analytics-grid { grid-template-columns: 1fr; } }
  .metric-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 24px; border-bottom: 1px solid var(--border); transition: background .12s;
  }
  .metric-row:last-child { border-bottom: none; }
  .metric-row:hover { background: var(--slate-50); }
  .metric-label { font-size: 13.5px; color: var(--slate-500); font-weight: 500; }
  .metric-val { font-size: 14px; font-weight: 700; color: var(--slate-900); font-family: 'Fira Code', monospace; }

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
`;

const AV_COLORS: [string, string][] = [
  ['#eff4ff', '#2563eb'],
  ['#f5f3ff', '#7c3aed'],
  ['#f0fdf4', '#16a34a'],
  ['#fffbeb', '#d97706'],
  ['#fef2f2', '#dc2626'],
];

const avColor = (s: string): [string, string] => AV_COLORS[s.charCodeAt(0) % AV_COLORS.length];
const inits = (name: string) =>
  name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

const AdminDashboard: React.FC<AdminDashboardProps> = ({ initialTab = 'overview' }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'companies' | 'users' | 'domains' | 'analytics'>(initialTab);
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  
  // Form states
  const [companyForm, setCompanyForm] = useState({
    name: '',
    contact_email: '',
    description: '',
    admin_email: '',
    admin_password: '',
    admin_full_name: ''
  });
  
  const [userForm, setUserForm] = useState({
    full_name: '',
    email: '',
    role: 'company_user',
    company_id: undefined as number | undefined,
    password: ''
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [companyPage, setCompanyPage] = useState(1);
  const [userPage, setUserPage] = useState(1);
  const [domainPage, setDomainPage] = useState(1);
  const [domainFilters, setDomainFilters] = useState({
    companyId: undefined as number | undefined,
    status: '',
    search: ''
  });

  // API hooks
  const { data: dashboardData } = useAdminDashboard();
  
  const { data: companies, loading: companiesLoading, refetch: refetchCompanies } = useApi(() => 
    apiService.getCompanies(10, (companyPage - 1) * 10),
    [companyPage] // Add dependency to refetch when page changes
  );
  
  // Note: There's no /admin/users endpoint in backend, using companies for now
  const { data: users, loading: usersLoading, refetch: refetchUsers } = useApi(() => 
    apiService.getUsers(10, (userPage - 1) * 10),
    [userPage] // Add dependency to refetch when page changes
  );
  
  const { data: domains, loading: domainsLoading, refetch: refetchDomains } = useApi(() => 
    apiService.getAdminDomains(
      10, 
      (domainPage - 1) * 10, 
      domainFilters.companyId, 
      domainFilters.status || undefined, 
      domainFilters.search || undefined
    ),
    [domainPage, domainFilters] // Add dependency to refetch when page or filters change
  );
  
  const { data: systemHealth } = useApi(() => 
    apiService.getHealthCheck()
  );
  const { data: analytics } = useApi(() => 
    apiService.getAnalytics('monthly')
  );

  // Modal handlers
  const handleOpenCompanyModal = (company?: Company) => {
    if (company) {
      setSelectedCompany(company);
      setCompanyForm({
        name: company.name || '',
        contact_email: company.contact_email || '',
        description: company.description || '',
        admin_email: '',
        admin_password: '',
        admin_full_name: ''
      });
    } else {
      setSelectedCompany(null);
      setCompanyForm({
        name: '',
        contact_email: '',
        description: '',
        admin_email: '',
        admin_password: '',
        admin_full_name: ''
      });
    }
    setShowCompanyModal(true);
  };
  
  const handleOpenUserModal = (user?: User) => {
    if (user) {
      setSelectedUser(user);
      setUserForm({
        full_name: user.full_name || '',
        email: user.email || '',
        role: user.role || 'company_user',
        company_id: user.company_id,
        password: '' // Don't populate password for editing
      });
    } else {
      setSelectedUser(null);
      setUserForm({
        full_name: '',
        email: '',
        role: 'company_user',
        company_id: undefined,
        password: ''
      });
    }
    setShowUserModal(true);
  };
  
  // Save handlers
  const handleSaveCompany = async () => {
    if (selectedCompany) {
      // For updates, only require basic fields
      if (!companyForm.name || !companyForm.contact_email) {
        toast.error('Please fill in all required fields');
        return;
      }
    } else {
      // For creation, require all fields
      if (!companyForm.name || !companyForm.contact_email || !companyForm.admin_email || !companyForm.admin_password || !companyForm.admin_full_name) {
        toast.error('Please fill in all required fields');
        return;
      }
    }
    
    setIsLoading(true);
    try {
      if (selectedCompany) {
        const updateData = {
          name: companyForm.name,
          contact_email: companyForm.contact_email,
          description: companyForm.description
        };
        await apiService.updateCompany(selectedCompany.id, updateData);
        toast.success('Company updated successfully');
      } else {
        await apiService.createCompany(companyForm);
        toast.success('Company created successfully');
      }
      
      setShowCompanyModal(false);
      setSelectedCompany(null);
      refetchCompanies();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to save company');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSaveUser = async () => {
    if (!userForm.full_name || !userForm.email || (!selectedUser && !userForm.password)) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    setIsLoading(true);
    try {
      if (selectedUser) {
        const updateData = {
          full_name: userForm.full_name,
          email: userForm.email,
          role: userForm.role,
          company_id: userForm.company_id
        };
        await apiService.updateUser(selectedUser.id, updateData);
        toast.success('User updated successfully');
      } else {
        await apiService.createUser(userForm);
        toast.success('User created successfully');
      }
      
      setShowUserModal(false);
      setSelectedUser(null);
      refetchUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to save user');
    } finally {
      setIsLoading(false);
    }
  };

  const navigation = [
    {
      name: 'Overview',
      href: '#',
      onClick: () => setActiveTab('overview'),
      icon: (
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2 2z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v4H8V5z" />
        </svg>
      ),
      current: activeTab === 'overview',
    },
    {
      name: 'Companies',
      href: '#',
      onClick: () => setActiveTab('companies'),
      icon: (
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      current: activeTab === 'companies',
    },
    {
      name: 'Users',
      href: '#',
      onClick: () => setActiveTab('users'),
      icon: (
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-2.239" />
        </svg>
      ),
      current: activeTab === 'users',
    },
    {
      name: 'Domains',
      href: '#',
      onClick: () => setActiveTab('domains'),
      icon: (
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9m0 9c-5 0-9-4-9-9s4-9 9-9" />
        </svg>
      ),
      current: activeTab === 'domains',
    },
    {
      name: 'Analytics',
      href: '#',
      onClick: () => setActiveTab('analytics'),
      icon: (
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      current: activeTab === 'analytics',
    },
  ];

  const handleCompanyAction = async (action: 'suspend' | 'activate' | 'delete', company: any) => {
    try {
      if (action === 'delete') {
        if (!window.confirm(`Are you sure you want to delete company "${company.name}"? This action cannot be undone.`)) {
          return;
        }
        await apiService.deleteCompany(company.id);
      } else {
        // For suspend/activate, update company status
        const newStatus = action === 'suspend' ? 'suspended' : 'active';
        await apiService.updateCompany(company.id, { status: newStatus });
      }
      toast.success(`Company ${action}d successfully`);
      refetchCompanies();
    } catch (error: any) {
      console.error(`Failed to ${action} company:`, error);
      toast.error(error.response?.data?.detail || `Failed to ${action} company`);
    }
  };

  const handleUserAction = async (action: 'suspend' | 'activate' | 'delete', user: any) => {
    try {
      // Prevent suspending or deleting super admin users
      if (user.role === 'super_admin' && (action === 'suspend' || action === 'delete')) {
        toast.error(`Cannot ${action} super admin users`);
        return;
      }

      if (action === 'delete') {
        if (!window.confirm(`Are you sure you want to delete user ${user.email}? This action cannot be undone.`)) {
          return;
        }
        await apiService.deleteUser(user.id);
      } else {
        await apiService.updateUserStatus(user.id, action);
      }
      toast.success(`User ${action}d successfully`);
      refetchUsers();
    } catch (error) {
      console.error(`Failed to ${action} user:`, error);
      toast.error(`Failed to ${action} user`);
    }
  };

  const handleDomainStatusToggle = async (domain: Domain) => {
    try {
      const newStatus = domain.status === 'active' ? 'inactive' : 'active';
      await apiService.updateAdminDomainStatus(domain.id, newStatus);
      toast.success(`Domain ${newStatus} successfully`);
      refetchDomains();
    } catch (error: any) {
      console.error('Failed to update domain status:', error);
      toast.error(error.response?.data?.detail || 'Failed to update domain status');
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
    overview: { title: 'Overview', sub: 'System health and recent activity' },
    companies: { title: 'Companies', sub: 'Manage organisations and their access' },
    users: { title: 'Users', sub: 'Manage user accounts and roles' },
    domains: { title: 'Domain Management', sub: 'Monitor and control verified domains' },
    analytics: { title: 'Analytics', sub: 'Usage statistics and performance metrics' },
  };

  const renderOverview = () => (
    <>
      <div className="adm-stats">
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
            <div className="adm-stat-label">System Status</div>
            <div className="adm-stat-value sm green-text">{systemHealth?.status || 'Healthy'}</div>
          </div>
        </div>
        <div className="adm-stat">
          <div className="adm-stat-bar blue" />
          <div className="adm-stat-icon blue">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
          </div>
          <div>
            <div className="adm-stat-label">Total Companies</div>
            <div className="adm-stat-value">
              {dashboardData?.system_stats?.total_companies || analytics?.company_stats?.total_companies || 0}
            </div>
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
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-2.239"
              />
            </svg>
          </div>
          <div>
            <div className="adm-stat-label">Total Users</div>
            <div className="adm-stat-value">
              {dashboardData?.system_stats?.total_users || analytics?.user_stats?.total_users || 0}
            </div>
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
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <div>
            <div className="adm-stat-label">Active Alerts</div>
            <div className="adm-stat-value">{dashboardData?.alerts?.length || 0}</div>
          </div>
        </div>
      </div>

      <div className="adm-card">
        <CardHdr title="Recent Activity" />
        {(dashboardData?.recent_activity || []).length > 0 ? (
          (dashboardData?.recent_activity as any[]).map((a: any, i: number) => (
            <div className="activity-item" key={i}>
              <div className="activity-ico">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <div>
                <div className="activity-desc">{a.description}</div>
                <div className="activity-time">{a.timestamp}</div>
              </div>
            </div>
          ))
        ) : (
          <Empty msg="No recent activity to display" />
        )}
      </div>
    </>
  );

  const renderCompanies = () => (
    <div className="adm-card">
      <CardHdr
        title="All Companies"
        action={
          <button className="btn btn-primary btn-lg" onClick={() => handleOpenCompanyModal()}>
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="14" height="14">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            Add Company
          </button>
        }
      />
      <div className="adm-tbl-wrap">
        <table className="adm-tbl">
          <thead>
            <tr>
              <th>Company</th>
              <th>Contact Email</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {companiesLoading ? (
              <tr>
                <td colSpan={5}>
                  <Spin />
                </td>
              </tr>
            ) : (companies?.items?.length ?? 0) > 0 ? (
              companies!.items!.map((c: any) => {
                const [bg, fg] = avColor(c.name);
                return (
                  <tr key={c.id}>
                    <td>
                      <div className="name-cell">
                        <div className="row-av" style={{ background: bg, color: fg }}>
                          {inits(c.name)}
                        </div>
                        <span className="cell-name">{c.name}</span>
                      </div>
                    </td>
                    <td>
                      <span className="cell-mono">{c.contact_email}</span>
                    </td>
                    <td>
                      <Badge cls={c.status === 'active' ? 'bg-green' : 'bg-red'}>
                        {c.status === 'active' ? 'Active' : 'Suspended'}
                      </Badge>
                    </td>
                    <td>
                      <span className="cell-muted">
                        {new Date(c.created_at).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </td>
                    <td>
                      <div className="action-row">
                        <button className="btn btn-ghost" onClick={() => handleOpenCompanyModal(c)}>
                          Edit
                        </button>
                        <button
                          className={`btn ${c.status === 'active' ? 'btn-danger' : 'btn-success'}`}
                          onClick={() => handleCompanyAction(c.status === 'active' ? 'suspend' : 'activate', c)}
                        >
                          {c.status === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                        <button className="btn btn-danger" onClick={() => handleCompanyAction('delete', c)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5}>
                  <Empty msg="No companies found" />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="adm-pgn">
        <Pagination
          currentPage={companyPage}
          totalPages={Math.ceil((companies?.total || 0) / 10)}
          totalItems={companies?.total || 0}
          itemsPerPage={10}
          onPageChange={setCompanyPage}
        />
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="adm-card">
      <CardHdr
        title="All Users"
        action={
          <button className="btn btn-primary btn-lg" onClick={() => handleOpenUserModal()}>
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="14" height="14">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            Add User
          </button>
        }
      />
      <div className="adm-tbl-wrap">
        <table className="adm-tbl">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Company</th>
              <th>Status</th>
              <th>Verified</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {usersLoading ? (
              <tr>
                <td colSpan={7}>
                  <Spin />
                </td>
              </tr>
            ) : (users?.items?.length ?? 0) > 0 ? (
              users!.items!.map((u: any) => {
                const [bg, fg] = avColor(u.full_name || u.email);
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="name-cell">
                        <div className="row-av" style={{ background: bg, color: fg }}>
                          {inits(u.full_name || u.email)}
                        </div>
                        <span className="cell-name">{u.full_name}</span>
                      </div>
                    </td>
                    <td>
                      <span className="cell-mono">{u.email}</span>
                    </td>
                    <td>
                      <span className={`role-chip ${u.role === 'super_admin' ? 'super' : 'user'}`}>
                        {u.role === 'super_admin' ? '★ ' : ''}
                        {u.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <span className="cell-muted">{u.company_name || (u.role === 'super_admin' ? 'System Admin' : '—')}</span>
                    </td>
                    <td>
                      <Badge cls={u.is_active ? 'bg-green' : 'bg-red'}>{u.is_active ? 'Active' : 'Suspended'}</Badge>
                    </td>
                    <td>
                      <Badge cls={u.is_verified ? 'bg-blue' : 'bg-amber'}>
                        {u.is_verified ? 'Verified' : 'Pending'}
                      </Badge>
                    </td>
                    <td>
                      <div className="action-row">
                        <button className="btn btn-ghost" onClick={() => handleOpenUserModal(u)}>
                          Edit
                        </button>
                        <button
                          className={`btn ${u.is_active ? 'btn-danger' : 'btn-success'}`}
                          onClick={() => handleUserAction(u.is_active ? 'suspend' : 'activate', u)}
                          disabled={u.role === 'super_admin' && u.is_active}
                        >
                          {u.is_active ? 'Suspend' : 'Activate'}
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleUserAction('delete', u)}
                          disabled={u.role === 'super_admin'}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7}>
                  <Empty msg="No users found" />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="adm-pgn">
        <Pagination
          currentPage={userPage}
          totalPages={Math.ceil((users?.total || 0) / 10)}
          totalItems={users?.total || 0}
          itemsPerPage={10}
          onPageChange={setUserPage}
        />
      </div>
    </div>
  );

  const renderDomains = () => (
    <>
      <div className="adm-card mb-6">
        <div className="filter-bar">
          <input
            className="f-input"
            placeholder="Search domains…"
            value={domainFilters.search}
            onChange={(e) => setDomainFilters({ ...domainFilters, search: e.target.value })}
          />
          <select
            className="f-input adm-sel"
            value={domainFilters.status}
            onChange={(e) => setDomainFilters({ ...domainFilters, status: e.target.value })}
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="PENDING">Pending</option>
          </select>
          <input
            className="f-input"
            type="number"
            placeholder="Filter by Company ID…"
            value={domainFilters.companyId || ''}
            onChange={(e) =>
              setDomainFilters({
                ...domainFilters,
                companyId: e.target.value ? parseInt(e.target.value) : undefined,
              })
            }
          />
        </div>
      </div>
      <div className="adm-card">
        <CardHdr title="All Domains" />
        {domainsLoading ? (
          <Spin />
        ) : (
          <div className="adm-tbl-wrap">
            <table className="adm-tbl">
              <thead>
                <tr>
                  <th>Domain</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Verification</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(domains?.items?.length ?? 0) > 0 ? (
                  domains!.items!.map((d: any) => (
                    <tr key={d.id}>
                      <td>
                        <span className="cell-name cell-mono">{d.domain_name}</span>
                      </td>
                      <td>
                        <span className="cell-muted">{d.company_name || `Company ${d.company_id}`}</span>
                      </td>
                      <td>
                        <Badge
                          cls={d.status === 'active' ? 'bg-green' : d.status === 'inactive' ? 'bg-red' : 'bg-amber'}
                        >
                          {d.status}
                        </Badge>
                      </td>
                      <td>
                        <Badge cls={d.status === 'active' ? 'bg-green' : d.status === 'pending' ? 'bg-amber' : 'bg-red'}>
                          {d.status === 'active' ? 'Verified' : d.status === 'pending' ? 'Pending' : 'Unverified'}
                        </Badge>
                      </td>
                      <td>
                        <span className="cell-muted">
                          {d.created_at
                            ? new Date(d.created_at).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })
                            : '—'}
                        </span>
                      </td>
                      <td>
                        <button
                          className={`btn ${d.status === 'active' ? 'btn-danger' : 'btn-success'}`}
                          onClick={() => handleDomainStatusToggle(d)}
                        >
                          {d.status === 'active' ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6}>
                      <Empty msg="No domains found" />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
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
    </>
  );

  const renderAnalytics = () => (
    <div className="analytics-grid">
      <div className="adm-card">
        <CardHdr title="Usage Statistics" />
        <div className="metric-row">
          <span className="metric-label">API Calls Today</span>
          <span className="metric-val">0</span>
        </div>
        <div className="metric-row">
          <span className="metric-label">Searches Performed</span>
          <span className="metric-val">{analytics?.activity_stats?.total_audit_logs || 0}</span>
        </div>
        <div className="metric-row">
          <span className="metric-label">Domains Monitored</span>
          <span className="metric-val">{analytics?.domain_stats?.total_domains || 0}</span>
        </div>
      </div>
      <div className="adm-card">
        <CardHdr title="System Performance" />
        <div className="metric-row">
          <span className="metric-label">Uptime</span>
          <span className="metric-val" style={{ color: 'var(--green)' }}>
            {systemHealth?.system_info?.uptime || '99.9%'}
          </span>
        </div>
        <div className="metric-row">
          <span className="metric-label">Response Time</span>
          <span className="metric-val">
            {systemHealth?.services?.database?.response_time_ms ? `${systemHealth.services.database.response_time_ms}ms` : '120ms'}
          </span>
        </div>
        <div className="metric-row">
          <span className="metric-label">Memory Usage</span>
          <span className="metric-val">45%</span>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'companies':
        return renderCompanies();
      case 'users':
        return renderUsers();
      case 'domains':
        return renderDomains();
      case 'analytics':
        return renderAnalytics();
      default:
        return renderOverview();
    }
  };

  const { title, sub } = pageMeta[activeTab];

  return (
    <>
      <style>{styles}</style>
      <DashboardLayout title="" navigation={navigation}>
        <div className="adm">
          <div className="adm-page-hdr">
            <div className="adm-page-title">{title}</div>
            <div className="adm-page-subtitle">{sub}</div>
          </div>

          {renderContent()}
        </div>

        <Modal
          isOpen={showCompanyModal}
          onClose={() => {
            setShowCompanyModal(false);
            setSelectedCompany(null);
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
              {selectedCompany ? 'Edit Company' : 'New Company'}
            </h3>
          </ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field-grp">
                <label className="field-lbl">Company Name *</label>
                <Input
                  placeholder="Acme Inc."
                  value={companyForm.name}
                  onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                />
              </div>
              <div className="field-grp">
                <label className="field-lbl">Contact Email *</label>
                <Input
                  type="email"
                  placeholder="contact@acme.com"
                  value={companyForm.contact_email}
                  onChange={(e) => setCompanyForm({ ...companyForm, contact_email: e.target.value })}
                />
              </div>
              <div className="field-grp">
                <label className="field-lbl">Description</label>
                <Input
                  placeholder="Optional description"
                  value={companyForm.description}
                  onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })}
                />
              </div>
              {!selectedCompany && (
                <>
                  <div style={{ borderTop: '1px solid #e8ecf0', paddingTop: 14 }}>
                    <div className="modal-sec-lbl">Admin Account</div>
                  </div>
                  <div className="field-grp">
                    <label className="field-lbl">Admin Full Name *</label>
                    <Input
                      placeholder="Jane Smith"
                      value={companyForm.admin_full_name}
                      onChange={(e) => setCompanyForm({ ...companyForm, admin_full_name: e.target.value })}
                    />
                  </div>
                  <div className="field-grp">
                    <label className="field-lbl">Admin Email *</label>
                    <Input
                      type="email"
                      placeholder="jane@acme.com"
                      value={companyForm.admin_email}
                      onChange={(e) => setCompanyForm({ ...companyForm, admin_email: e.target.value })}
                    />
                  </div>
                  <div className="field-grp">
                    <label className="field-lbl">Admin Password *</label>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={companyForm.admin_password}
                      onChange={(e) => setCompanyForm({ ...companyForm, admin_password: e.target.value })}
                    />
                  </div>
                </>
              )}
            </div>
          </ModalBody>
          <ModalFooter>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setShowCompanyModal(false);
                setSelectedCompany(null);
              }}
            >
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSaveCompany} disabled={isLoading}>
              {isLoading ? 'Saving…' : selectedCompany ? 'Update Company' : 'Create Company'}
            </button>
          </ModalFooter>
        </Modal>

        <Modal
          isOpen={showUserModal}
          onClose={() => {
            setShowUserModal(false);
            setSelectedUser(null);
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
              {selectedUser ? 'Edit User' : 'New User'}
            </h3>
          </ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field-grp">
                <label className="field-lbl">Full Name *</label>
                <Input
                  placeholder="Jane Smith"
                  value={userForm.full_name}
                  onChange={(e) => setUserForm({ ...userForm, full_name: e.target.value })}
                />
              </div>
              <div className="field-grp">
                <label className="field-lbl">Email *</label>
                <Input
                  type="email"
                  placeholder="jane@company.com"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                />
              </div>
              {!selectedUser && (
                <div className="field-grp">
                  <label className="field-lbl">Password *</label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  />
                </div>
              )}
              <div className="field-grp">
                <label className="field-lbl">Role</label>
                <select className="adm-sel" value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}>
                  <option value="super_admin">Super Admin</option>
                  <option value="company_user">Company User</option>
                </select>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setShowUserModal(false);
                setSelectedUser(null);
              }}
            >
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSaveUser} disabled={isLoading}>
              {isLoading ? 'Saving…' : selectedUser ? 'Update User' : 'Create User'}
            </button>
          </ModalFooter>
        </Modal>
      </DashboardLayout>
    </>
  );
};

export default AdminDashboard;

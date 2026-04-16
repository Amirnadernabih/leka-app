// API Types for Leka-App SaaS Edition

// User and Authentication Types
export interface User {
  id: number;
  email: string;
  full_name: string;
  role: 'company_user' | 'super_admin';
  is_active: boolean;
  is_verified: boolean;
  company_id?: number;
  company_name?: string;
  created_at: string;
  last_login?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  company_name: string;
  company_description?: string;
  contact_email: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user_info: User;
}

export interface TokenData {
  user_id: number;
  email: string;
  role: string;
  company_id?: number;
  is_verified: boolean;
  exp: string;
}

// Company Types
export interface Company {
  id: number;
  name: string;
  description?: string;
  contact_email: string;
  status: 'active' | 'suspended' | 'pending' | 'deleted';
  email_notifications: boolean;
  telegram_notifications: boolean;
  telegram_chat_id?: string;
  created_at: string;
  updated_at: string;
  domains_count: number;
  users_count: number;
}

export interface CompanyCreateRequest {
  name: string;
  description?: string;
  contact_email: string;
  admin_email: string;
  admin_password: string;
  admin_full_name: string;
}

export interface CompanyUpdateRequest {
  name?: string;
  description?: string;
  contact_email?: string;
  status?: 'active' | 'suspended' | 'pending' | 'deleted';
  email_notifications?: boolean;
  telegram_notifications?: boolean;
  telegram_chat_id?: string;
}

// Domain Types
export interface Domain {
  id: number;
  domain_name: string;
  status: 'active' | 'inactive' | 'pending';
  company_id: number;
  company_name?: string;
  monitor_subdomains: boolean;
  last_checked?: string;
  leaks_found: number;
  created_at: string;
  updated_at: string;
  verification_status?: string;
}

export interface DomainCreateRequest {
  domain_name: string;
  monitor_subdomains?: boolean;
}

export interface DomainUpdateRequest {
  status?: 'active' | 'inactive' | 'pending';
  monitor_subdomains?: boolean;
}

// Notification Types
export interface Notification {
  id: number;
  title: string;
  message: string;
  notification_type: 'leak_alert' | 'system' | 'security';
  status: 'pending' | 'sent' | 'failed' | 'read';
  user_id?: number;
  company_id?: number;
  leak_data?: any;
  domain_affected?: string;
  email_sent: boolean;
  telegram_sent: boolean;
  read_at?: string;
  created_at: string;
  sent_at?: string;
}

// Leak Search Types
export interface LeakSearchRequest {
  domain?: string;
  email?: string;
  username?: string;
  limit?: number;
  offset?: number;
}

export interface LeakSearchResult {
  id?: string;
  email?: string;
  password?: string;
  domain?: string;
  username?: string;
  source?: string;
  breach_date?: string;
  upload_date?: string;
  metadata?: any;
  hash?: string;
  verified?: boolean;
  data_type?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
}

export interface LeakReportRecord {
  id: number;
  leak_external_id: string;
  time_client: string;
  severity: string;
  status: 'awaiting actions' | 'active' | 'in progress' | 'closed';
  verdict: 'awaiting actions' | 'true positive' | 'false positive';
  domain?: string;
  email?: string;
  username?: string;
  data_type?: string;
  source?: string;
  breach_date?: string;
  created_at: string;
  updated_at: string;
}

export interface LeakSearchResponse {
  leaks: LeakSearchResult[];
  total: number;
  aggregations?: any;
  query_time?: number;
  search_criteria?: {
    domain?: string;
    email?: string;
    username?: string;
  };
}

// Dashboard Types
export interface DashboardStats {
  total_domains: number;
  active_domains: number;
  verified_domains: number;
  total_leaks: number;
  recent_leaks: number;
  potential_leaks: number;
  total_searches: number;
  total_notifications: number;
  unread_notifications: number;
  recent_searches?: {
    query: string;
    search_type: string;
    timestamp: string;
    results_count: number;
  }[];
}

export interface CompanyDashboardData {
  company_info: Company;
  stats: DashboardStats;
  recent_notifications: Notification[];
  recent_domains: Domain[];
  verdict_charts?: {
    true_positive: { date: string; count: number }[];
    false_positive: { date: string; count: number }[];
  };
  leak_trends: {
    date: string;
    count: number;
  }[];
}

export interface AdminDashboardData {
  system_stats: {
    total_companies: number;
    active_companies: number;
    suspended_companies: number;
    pending_companies: number;
    total_users: number;
    total_domains: number;
    total_leaks: number;
    leaks_this_month: number;
    system_uptime: string;
    last_backup: string;
  };
  recent_activity: {
    id: number;
    action: string;
    resource_type: string;
    resource_id: string;
    timestamp: string;
    user: string;
  }[];
  automation_status: {
    telegram_scraping: {
      status: string;
      last_run: string;
      next_run?: string;
      items_processed: number;
    };
    dark_web_monitoring: {
      status: string;
      last_run: string;
      next_run?: string;
      items_processed: number;
    };
  };
  alerts: string[];
}

// Audit Log Types
export interface AuditLog {
  id: number;
  action: string;
  resource_type: string;
  resource_id?: number;
  user_id?: number;
  user_email: string;
  details?: any;
  ip_address?: string;
  user_agent?: string;
  timestamp: string;
}

// System Settings Types
export interface SystemSetting {
  id: number;
  key: string;
  value?: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface SystemSettingRequest {
  key: string;
  value: string;
  description?: string;
}

// Analytics Types
export interface AnalyticsData {
  period: string;
  generated_at: string;
  date_range: {
    start: string;
    end: string;
  };
  company_stats: {
    total_companies: number;
    new_companies_this_period: number;
    active_companies: number;
    inactive_companies: number;
  };
  user_stats: {
    total_users: number;
    new_users_this_period: number;
  };
  domain_stats: {
    total_domains: number;
    new_domains_this_period: number;
    top_domains: {
      domain: string;
      count: number;
    }[];
  };
  activity_stats: {
    total_audit_logs: number;
    recent_activities: number;
  };
  system_info: {
    leak_processing: string;
    notification_system: string;
    elasticsearch_status: string;
  };
}

// API Response Types
export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

// Error Types
export interface ApiError {
  detail: string;
  status_code: number;
  type?: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

// File Upload Types
export interface FileUploadResponse {
  filename: string;
  size: number;
  processed_records: number;
  errors: string[];
  success: boolean;
}

// Automation Control Types
export interface AutomationControlRequest {
  automation_type: 'telegram' | 'dark_web' | 'all';
  action: 'start' | 'stop' | 'restart';
}

export interface AutomationStatus {
  type: string;
  status: 'running' | 'stopped' | 'error';
  last_run?: string;
  next_run?: string;
  items_processed: number;
  error_message?: string;
}

// Health Check Types
export interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  services: {
    database: {
      status: string;
      response_time_ms: number;
      details: {
        tables: {
          companies: number;
          users: number;
          domains: number;
          audit_logs: number;
        };
      };
    };
    elasticsearch: {
      status: string;
      note?: string;
    };
    automation_services: {
      status: string;
      note?: string;
    };
  };
  system_info: {
    uptime: string;
    version: string;
    environment: string;
  };
}

// System Health and Analytics Types for Admin Dashboard
export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  services: {
    database: {
      status: string;
      response_time_ms: number;
    };
    elasticsearch: {
      status: string;
      note?: string;
    };
    automation_services: {
      status: string;
      note?: string;
    };
  };
  system_info: {
    uptime: string;
    version: string;
    environment: string;
  };
}

export interface SystemAnalytics {
  period: string;
  generated_at: string;
  date_range: {
    start: string;
    end: string;
  };
  company_stats: {
    total_companies: number;
    new_companies_this_period: number;
    active_companies: number;
    inactive_companies: number;
  };
  user_stats: {
    total_users: number;
    new_users_this_period: number;
  };
  domain_stats: {
    total_domains: number;
    new_domains_this_period: number;
  };
  leak_stats: {
    total_leaks: number;
    new_leaks_this_period: number;
  };
  system_performance: {
    avg_response_time: number;
    uptime_percentage: number;
    error_rate: number;
  };
}
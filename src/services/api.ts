import axios, { AxiosInstance } from 'axios';
import {
  User,
  LoginRequest,
  RegisterRequest,
  TokenResponse,
  Company,
  CompanyCreateRequest,
  CompanyUpdateRequest,
  Domain,
  DomainCreateRequest,
  DomainUpdateRequest,
  Notification,
  LeakSearchRequest,
  LeakSearchResponse,
  LeakReportRecord,
  CompanyDashboardData,
  AdminDashboardData,
  AuditLog,
  SystemSetting,
  SystemSettingRequest,
  AnalyticsData,
  ApiResponse,
  PaginatedResponse,
  FileUploadResponse,
  AutomationControlRequest,
  AutomationStatus,
  HealthCheckResponse
} from '../types/api';

class ApiService {
  private api: AxiosInstance;
  private baseURL: string;

  constructor() {
    this.baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
    
    this.api = axios.create({
      baseURL: this.baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle token refresh
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          
          try {
            const refreshToken = localStorage.getItem('refresh_token');
            if (refreshToken) {
              const response = await this.refreshToken(refreshToken);
              localStorage.setItem('access_token', response.access_token);
              localStorage.setItem('refresh_token', response.refresh_token);
              
              originalRequest.headers.Authorization = `Bearer ${response.access_token}`;
              return this.api(originalRequest);
            }
          } catch (refreshError) {
            this.logout();
            window.location.href = '/login';
          }
        }
        
        return Promise.reject(error);
      }
    );
  }

  // Authentication Methods
  async login(credentials: LoginRequest): Promise<TokenResponse> {
    const response = await this.api.post<TokenResponse>('/auth/login', {
      email: credentials.email,
      password: credentials.password
    });
    return response.data;
  }

  async register(userData: RegisterRequest): Promise<ApiResponse<User>> {
    const response = await this.api.post<ApiResponse<User>>('/auth/register/company', userData);
    return response.data;
  }

  async refreshToken(refreshToken: string): Promise<TokenResponse> {
    const response = await this.api.post<TokenResponse>('/auth/refresh', {
      refresh_token: refreshToken,
    });
    return response.data;
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.api.get<User>('/auth/me');
    return response.data;
  }

  async logout(): Promise<void> {
    try {
      await this.api.post('/auth/logout');
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user_data');
    }
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<ApiResponse> {
    const response = await this.api.post<ApiResponse>('/auth/change-password', {
      current_password: currentPassword,
      new_password: newPassword,
    });
    return response.data;
  }

  async requestPasswordReset(email: string): Promise<ApiResponse> {
    const response = await this.api.post<ApiResponse>('/auth/forgot-password', { email });
    return response.data;
  }

  async resetPassword(token: string, newPassword: string): Promise<ApiResponse> {
    const response = await this.api.post<ApiResponse>('/auth/reset-password', {
      token,
      new_password: newPassword,
    });
    return response.data;
  }

  // Company Methods
  async getCompanies(limit = 50, offset = 0): Promise<PaginatedResponse<Company>> {
    const response = await this.api.get('/admin/companies', {
      params: { limit, offset },
    });
    // Transform backend response format to match frontend expectations
    return {
      items: response.data.companies || [],
      total: response.data.total || 0,
      limit: response.data.limit || limit,
      offset: response.data.offset || offset
    };
  }

  async getCompany(companyId: number): Promise<Company> {
    const response = await this.api.get<Company>(`/admin/companies/${companyId}`);
    return response.data;
  }

  async createCompany(companyData: CompanyCreateRequest): Promise<ApiResponse<Company>> {
    const response = await this.api.post<ApiResponse<Company>>('/admin/companies', companyData);
    return response.data;
  }

  async updateCompany(companyId: number, companyData: CompanyUpdateRequest): Promise<ApiResponse<Company>> {
    const response = await this.api.put<ApiResponse<Company>>(`/admin/companies/${companyId}`, companyData);
    return response.data;
  }

  async deleteCompany(companyId: number): Promise<ApiResponse> {
    const response = await this.api.delete<ApiResponse>(`/admin/companies/${companyId}`);
    return response.data;
  }

  async getCompanyUsers(companyId: number): Promise<User[]> {
    const response = await this.api.get<User[]>(`/admin/companies/${companyId}/users`);
    return response.data;
  }

  async createCompanyUser(companyId: number, userData: Omit<User, 'id' | 'created_at' | 'company_id'>): Promise<ApiResponse<User>> {
    const response = await this.api.post<ApiResponse<User>>(`/admin/companies/${companyId}/users`, userData);
    return response.data;
  }

  // Domain Methods
  async getDomains(limit = 50, offset = 0): Promise<PaginatedResponse<Domain>> {
    const response = await this.api.get('/company/domains', {
      params: { limit, offset },
    });
    // Transform backend response format to match frontend expectations
    return {
      items: response.data.domains || [],
      total: response.data.total_count || 0,
      limit: response.data.limit || limit,
      offset: response.data.offset || offset
    };
  }

  async getDomain(domainId: number): Promise<Domain> {
    const response = await this.api.get<Domain>(`/company/domains/${domainId}`);
    return response.data;
  }

  async createDomain(domainData: DomainCreateRequest): Promise<ApiResponse<Domain>> {
    const response = await this.api.post<ApiResponse<Domain>>('/company/domains', domainData);
    return response.data;
  }

  async updateDomain(domainId: number, domainData: DomainUpdateRequest): Promise<ApiResponse<Domain>> {
    const response = await this.api.put<ApiResponse<Domain>>(`/company/domains/${domainId}`, domainData);
    return response.data;
  }

  async deleteDomain(domainId: number): Promise<ApiResponse> {
    const response = await this.api.delete<ApiResponse>(`/company/domains/${domainId}`);
    return response.data;
  }

  // Admin Domain Methods
  async getAdminDomains(limit = 50, offset = 0, companyId?: number, statusFilter?: string, search?: string): Promise<PaginatedResponse<Domain>> {
    const params: any = { limit, offset };
    if (companyId) params.company_id = companyId;
    if (statusFilter) params.status_filter = statusFilter;
    if (search) params.search = search;
    
    const response = await this.api.get('/admin/domains', { params });
    return {
      items: response.data.data.domains || [],
      total: response.data.data.pagination.total || 0,
      limit: response.data.data.pagination.limit || limit,
      offset: response.data.data.pagination.offset || offset
    };
  }

  async updateAdminDomainStatus(domainId: number, status: string): Promise<ApiResponse<Domain>> {
    const response = await this.api.patch<ApiResponse<Domain>>(`/admin/domains/${domainId}/status`, { status });
    return response.data;
  }

  // Notification Methods
  async getNotifications(limit = 50, offset = 0): Promise<PaginatedResponse<Notification>> {
    const response = await this.api.get<any>('/company/notifications', {
      params: { limit, offset },
    });
    return {
      items: response.data.notifications || [],
      total: response.data.total || 0,
      limit: response.data.limit || limit,
      offset: response.data.offset || offset
    };
  }

  async markNotificationAsRead(notificationId: number): Promise<ApiResponse> {
    const response = await this.api.put<ApiResponse>(`/company/notifications/${notificationId}/read`);
    return response.data;
  }

  // Discord Notification Methods
  async getDiscordSettings(): Promise<{ webhook_url: string | null, enabled: boolean }> {
    const response = await this.api.get('/company/settings/discord');
    return response.data;
  }

  async updateDiscordSettings(settings: { webhook_url: string, enabled: boolean }): Promise<ApiResponse> {
    const response = await this.api.put('/company/settings/discord', settings);
    return response.data;
  }

  async sendTestDiscordNotification(webhook_url?: string): Promise<ApiResponse> {
    const response = await this.api.post('/company/notifications/test-discord', { webhook_url });
    return response.data;
  }

  async markAllNotificationsAsRead(): Promise<ApiResponse> {
    // Note: Backend doesn't have mark-all-read endpoint yet
    // This is a placeholder that will need backend implementation
    throw new Error('Mark all notifications as read not yet implemented in backend');
  }

  async deleteNotification(notificationId: number): Promise<ApiResponse> {
    // Note: Backend doesn't have delete notification endpoint yet
    // This is a placeholder that will need backend implementation
    throw new Error('Delete notification not yet implemented in backend');
  }

  // Leak Search Methods
  async searchLeaks(searchParams: LeakSearchRequest): Promise<LeakSearchResponse> {
    const response = await this.api.post<LeakSearchResponse>('/company/search-leaks', searchParams);
    return response.data;
  }

  async getOrCreateLeakReport(payload: {
    leak_external_id: string;
    domain?: string;
    email?: string;
    username?: string;
    data_type?: string;
    source?: string;
    breach_date?: string;
    severity?: string;
    leak_data?: any;
    time_client?: string;
  }): Promise<LeakReportRecord> {
    const response = await this.api.post<LeakReportRecord>('/company/leak-reports/get-or-create', payload);
    return response.data;
  }

  async updateLeakReport(payload: {
    leak_external_id: string;
    severity: string;
    status: 'awaiting actions' | 'active' | 'in progress' | 'closed';
    verdict: 'awaiting actions' | 'true positive' | 'false positive';
    time_client?: string;
  }): Promise<LeakReportRecord> {
    const response = await this.api.put<LeakReportRecord>('/company/leak-reports', payload);
    return response.data;
  }

  // Dashboard Methods
  async getCompanyDashboard(): Promise<CompanyDashboardData> {
    const response = await this.api.get<any>('/company/dashboard');
    // Transform backend response to match frontend interface
    return {
      ...response.data,
      stats: response.data.statistics // Map 'statistics' to 'stats'
    };
  }

  async getAdminDashboard(): Promise<AdminDashboardData> {
    const response = await this.api.get<AdminDashboardData>('/admin/dashboard');
    return response.data;
  }

  // Audit Log Methods
  async getAuditLogs(limit = 50, offset = 0): Promise<PaginatedResponse<AuditLog>> {
    const response = await this.api.get<PaginatedResponse<AuditLog>>('/admin/audit-logs', {
      params: { limit, offset },
    });
    return response.data;
  }

  // System Settings Methods
  async getSystemSettings(): Promise<SystemSetting[]> {
    const response = await this.api.get<SystemSetting[]>('/admin/system-settings');
    return response.data;
  }

  async updateSystemSetting(settingId: number, settingData: SystemSettingRequest): Promise<ApiResponse<SystemSetting>> {
    const response = await this.api.put<ApiResponse<SystemSetting>>(`/admin/system-settings/${settingId}`, settingData);
    return response.data;
  }

  async createSystemSetting(settingData: SystemSettingRequest): Promise<ApiResponse<SystemSetting>> {
    const response = await this.api.post<ApiResponse<SystemSetting>>('/admin/system-settings', settingData);
    return response.data;
  }

  // Analytics Methods
  async getAnalytics(period: 'daily' | 'weekly' | 'monthly' = 'monthly'): Promise<AnalyticsData> {
    const response = await this.api.get<AnalyticsData>('/admin/analytics', {
      params: { period },
    });
    return response.data;
  }

  // File Upload Methods
  async uploadLeaksFile(file: File): Promise<FileUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await this.api.post<FileUploadResponse>('/admin/leaks/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  // Automation Control Methods
  async controlAutomation(controlData: AutomationControlRequest): Promise<ApiResponse> {
    const response = await this.api.post<ApiResponse>('/admin/automation/control', controlData);
    return response.data;
  }

  async getAutomationStatus(): Promise<AutomationStatus[]> {
    const response = await this.api.get<AutomationStatus[]>('/admin/automation/status');
    return response.data;
  }

  // Health Check Methods
  async getHealthCheck(): Promise<HealthCheckResponse> {
    const response = await this.api.get<HealthCheckResponse>('/admin/system/health');
    return response.data;
  }

  async getPublicHealthCheck(): Promise<{status: string; service: string; version: string; timestamp: number}> {
    const response = await this.api.get<{status: string; service: string; version: string; timestamp: number}>('/health');
    return response.data;
  }

  // User Management Methods (Admin)
  async getUsers(limit = 50, offset = 0): Promise<PaginatedResponse<User>> {
    const response = await this.api.get('/admin/users', {
      params: { limit, offset },
    });
    
    // Map the response data to ensure company_name is properly included
    const users = (response.data.users || []).map((user: any) => ({
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      is_active: user.is_active,
      is_verified: user.is_verified,
      company_id: user.company_id,
      company_name: user.company_name,
      created_at: user.created_at,
      last_login: user.last_login
    }));
    
    return {
      items: users,
      total: response.data.total || 0,
      limit: response.data.limit || limit,
      offset: response.data.offset || offset
    };
  }

  async createUser(userData: {
    email: string;
    full_name: string;
    role: string;
    company_id?: number;
    password: string;
  }): Promise<ApiResponse<User>> {
    const response = await this.api.post<ApiResponse<User>>('/admin/users', userData);
    return response.data;
  }

  async getUser(userId: number): Promise<User> {
    // Note: Backend doesn't have individual user endpoints yet
    // This is a placeholder that will need backend implementation
    throw new Error('Individual user operations not yet implemented in backend');
  }

  async updateUser(userId: number, userData: {
    email?: string;
    full_name?: string;
    role?: string;
    company_id?: number;
  }): Promise<ApiResponse<User>> {
    const response = await this.api.put<ApiResponse<User>>(`/admin/users/${userId}`, userData);
    return response.data;
  }

  async updateUserStatus(userId: number, action: 'suspend' | 'activate' | 'verify' | 'unverify'): Promise<ApiResponse<User>> {
    const response = await this.api.patch<ApiResponse<User>>(`/admin/users/${userId}/status?action=${action}`);
    return response.data;
  }

  async deleteUser(userId: number): Promise<ApiResponse> {
    const response = await this.api.delete<ApiResponse>(`/admin/users/${userId}`);
    return response.data;
  }

  // Profile Methods
  async updateProfile(profileData: Partial<User>): Promise<ApiResponse<User>> {
    const response = await this.api.put<ApiResponse<User>>('/auth/profile', profileData);
    return response.data;
  }

  async updateNotificationSettings(settings: { email_notifications: boolean; telegram_notifications: boolean; telegram_chat_id?: string }): Promise<ApiResponse> {
    const response = await this.api.put<ApiResponse>('/company/notification-settings', settings);
    return response.data;
  }

  // Utility Methods
  isAuthenticated(): boolean {
    return !!localStorage.getItem('access_token');
  }

  getStoredUser(): User | null {
    const userData = localStorage.getItem('user_data');
    return userData ? JSON.parse(userData) : null;
  }

  storeUserData(user: User): void {
    localStorage.setItem('user_data', JSON.stringify(user));
  }

  clearStorage(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_data');
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();
export default apiService;
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { apiService } from '../services/api';
import {
  Company,
  Domain,
  Notification,
  User,
  CompanyDashboardData,
  AdminDashboardData,
  LeakSearchResponse,
  LeakSearchRequest,
  PaginatedResponse,
  AuditLog,
  SystemSetting,
  AnalyticsData,
  AutomationStatus,
  HealthCheckResponse
} from '../types/api';

// Default export for backward compatibility
export const useApi = useApiData;

// Generic API hook for data fetching
export function useApiData<T>(
  apiCall: () => Promise<T>,
  dependencies: any[] = [],
  options: {
    immediate?: boolean;
    onSuccess?: (data: T) => void;
    onError?: (error: any) => void;
    showErrorToast?: boolean;
  } = {}
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    immediate = true,
    onSuccess,
    onError,
    showErrorToast = true
  } = options;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiCall();
      setData(result);
      onSuccess?.(result);
    } catch (err: any) {
      const errorMessage = err.response?.data?.detail || err.response?.data?.error || err.message || 'An error occurred';
      setError(errorMessage);
      if (showErrorToast) {
        toast.error(errorMessage);
      }
      onError?.(err);
    } finally {
      setLoading(false);
    }
  }, [apiCall, onSuccess, onError, showErrorToast]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (immediate) {
      fetchData();
    }
  }, dependencies);

  return { data, loading, error, refetch };
}

// Hook for paginated data
export function usePaginatedData<T>(
  apiCall: (limit: number, offset: number) => Promise<PaginatedResponse<T>>,
  initialLimit = 20
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const [limit] = useState(initialLimit);
  const [offset, setOffset] = useState(0);

  const fetchData = useCallback(async (reset = false) => {
    try {
      setLoading(true);
      setError(null);
      
      const currentOffset = reset ? 0 : offset;
      const result = await apiCall(limit, currentOffset);
      
      if (reset) {
        setData(result.items);
        setOffset(limit);
      } else {
        setData(prev => [...prev, ...result.items]);
        setOffset(prev => prev + limit);
      }
      
      setTotal(result.total);
      setHasMore(result.items.length === limit && (currentOffset + limit) < result.total);
    } catch (err: any) {
      const errorMessage = err.response?.data?.detail || err.response?.data?.error || err.message || 'An error occurred';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiCall, limit, offset]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchData(false);
    }
  }, [fetchData, loading, hasMore]);

  const refresh = useCallback(() => {
    setOffset(0);
    fetchData(true);
  }, [fetchData]);

  useEffect(() => {
    fetchData(true);
  }, []);

  return {
    data,
    loading,
    error,
    hasMore,
    total,
    loadMore,
    refresh
  };
}

// Companies hook
export function useCompanies() {
  return usePaginatedData<Company>(
    (limit, offset) => apiService.getCompanies(limit, offset)
  );
}

// Domains hook
export function useDomains() {
  return usePaginatedData<Domain>(
    (limit, offset) => apiService.getDomains(limit, offset)
  );
}

// Notifications hook
export function useNotifications() {
  const result = usePaginatedData<Notification>(
    (limit, offset) => apiService.getNotifications(limit, offset)
  );

  const markAsRead = useCallback(async (notificationId: number) => {
    try {
      await apiService.markNotificationAsRead(notificationId);
      result.refresh();
      toast.success('Notification marked as read');
    } catch (error: any) {
      toast.error('Failed to mark notification as read');
    }
  }, [result]);

  const markAllAsRead = useCallback(async () => {
    try {
      await apiService.markAllNotificationsAsRead();
      result.refresh();
      toast.success('All notifications marked as read');
    } catch (error: any) {
      toast.error('Failed to mark all notifications as read');
    }
  }, [result]);

  return {
    ...result,
    markAsRead,
    markAllAsRead
  };
}

// Users hook (Admin)
export function useUsers() {
  return usePaginatedData<User>(
    (limit, offset) => apiService.getUsers(limit, offset)
  );
}

// Audit logs hook
export function useAuditLogs() {
  return usePaginatedData<AuditLog>(
    (limit, offset) => apiService.getAuditLogs(limit, offset)
  );
}

// Company dashboard hook
export function useCompanyDashboard() {
  return useApiData<CompanyDashboardData>(
    () => apiService.getCompanyDashboard(),
    [],
    { showErrorToast: true }
  );
}

// Admin dashboard hook
export function useAdminDashboard() {
  return useApiData<AdminDashboardData>(
    () => apiService.getAdminDashboard(),
    [],
    { showErrorToast: true }
  );
}

// System settings hook
export function useSystemSettings() {
  return useApiData<SystemSetting[]>(
    () => apiService.getSystemSettings(),
    [],
    { showErrorToast: true }
  );
}

// Analytics hook
export function useAnalytics(period: 'daily' | 'weekly' | 'monthly' = 'monthly') {
  return useApiData<AnalyticsData>(
    () => apiService.getAnalytics(period),
    [period],
    { showErrorToast: true }
  );
}

// Automation status hook
export function useAutomationStatus() {
  return useApiData<AutomationStatus[]>(
    () => apiService.getAutomationStatus(),
    [],
    { showErrorToast: false }
  );
}

// Health check hook (Admin only)
export function useHealthCheck() {
  return useApiData<HealthCheckResponse>(
    () => apiService.getHealthCheck(),
    [],
    { showErrorToast: false }
  );
}

// Public health check hook
export function usePublicHealthCheck() {
  return useApiData<{status: string; service: string; version: string; timestamp: number}>(
    () => apiService.getPublicHealthCheck(),
    [],
    { showErrorToast: false }
  );
}

// Leak search hook
export function useLeakSearch() {
  const [data, setData] = useState<LeakSearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchLeaks = useCallback(async (searchParams: LeakSearchRequest) => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiService.searchLeaks(searchParams);
      setData(result);
    } catch (err: any) {
      const errorMessage = err.response?.data?.detail || err.response?.data?.error || err.message || 'Search failed';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setData(null);
    setError(null);
  }, []);

  return {
    data,
    loading,
    error,
    searchLeaks,
    clearResults
  };
}

// Generic mutation hook for create/update/delete operations
export function useMutation<TData, TVariables = any>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options: {
    onSuccess?: (data: TData, variables: TVariables) => void;
    onError?: (error: any, variables: TVariables) => void;
    successMessage?: string;
    errorMessage?: string;
  } = {}
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    onSuccess,
    onError,
    successMessage,
    errorMessage
  } = options;

  const mutate = useCallback(async (variables: TVariables): Promise<TData | null> => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await mutationFn(variables);
      
      if (successMessage) {
        toast.success(successMessage);
      }
      
      onSuccess?.(result, variables);
      return result;
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || err.message || errorMessage || 'Operation failed';
      setError(errorMsg);
      toast.error(errorMsg);
      onError?.(err, variables);
      return null;
    } finally {
      setLoading(false);
    }
  }, [mutationFn, onSuccess, onError, successMessage, errorMessage]);

  return {
    mutate,
    loading,
    error
  };
}

// Company mutations
export function useCompanyMutations() {
  const createCompany = useMutation(
    apiService.createCompany,
    { successMessage: 'Company created successfully' }
  );

  const updateCompany = useMutation(
    ({ id, data }: { id: number; data: any }) => apiService.updateCompany(id, data),
    { successMessage: 'Company updated successfully' }
  );

  const deleteCompany = useMutation(
    (id: number) => apiService.deleteCompany(id),
    { successMessage: 'Company deleted successfully' }
  );

  return {
    createCompany,
    updateCompany,
    deleteCompany
  };
}

// Domain mutations
export function useDomainMutations() {
  const createDomain = useMutation(
    apiService.createDomain,
    { successMessage: 'Domain added successfully' }
  );

  const updateDomain = useMutation(
    ({ id, data }: { id: number; data: any }) => apiService.updateDomain(id, data),
    { successMessage: 'Domain updated successfully' }
  );

  const deleteDomain = useMutation(
    (id: number) => apiService.deleteDomain(id),
    { successMessage: 'Domain deleted successfully' }
  );

  return {
    createDomain,
    updateDomain,
    deleteDomain
  };
}

// User mutations
export function useUserMutations() {
  const updateUser = useMutation(
    ({ id, data }: { id: number; data: any }) => apiService.updateUser(id, data),
    { successMessage: 'User updated successfully' }
  );

  const deleteUser = useMutation(
    (id: number) => apiService.deleteUser(id),
    { successMessage: 'User deleted successfully' }
  );

  const updateProfile = useMutation(
    apiService.updateProfile,
    { successMessage: 'Profile updated successfully' }
  );

  const changePassword = useMutation(
    ({ currentPassword, newPassword }: { currentPassword: string; newPassword: string }) => 
      apiService.changePassword(currentPassword, newPassword),
    { successMessage: 'Password changed successfully' }
  );

  return {
    updateUser,
    deleteUser,
    updateProfile,
    changePassword
  };
}
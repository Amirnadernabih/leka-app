import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { toast } from 'react-hot-toast';

const ApiTest: React.FC = () => {
  const [healthStatus, setHealthStatus] = useState<string>('Checking...');
  const [backendConnected, setBackendConnected] = useState<boolean>(false);

  useEffect(() => {
    checkBackendConnection();
  }, []);

  const checkBackendConnection = async () => {
    try {
      const health = await apiService.getPublicHealthCheck();
      setHealthStatus(`Backend Status: ${health.status}`);
      setBackendConnected(true);
      toast.success('Backend connection successful!');
    } catch (error) {
      console.error('Backend connection failed:', error);
      setHealthStatus('Backend connection failed');
      setBackendConnected(false);
      toast.error('Backend connection failed');
    }
  };

  return (
    <div className="p-4 border rounded-lg mb-4">
      <h3 className="text-lg font-semibold mb-2">API Connection Status</h3>
      <div className="flex items-center space-x-2">
        <div 
          className={`w-3 h-3 rounded-full ${
            backendConnected ? 'bg-green-500' : 'bg-red-500'
          }`}
        />
        <span className={backendConnected ? 'text-green-600' : 'text-red-600'}>
          {healthStatus}
        </span>
      </div>
      <button 
        onClick={checkBackendConnection}
        className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Retry Connection
      </button>
    </div>
  );
};

export default ApiTest;
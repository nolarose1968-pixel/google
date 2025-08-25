/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { ServiceStatus } from '../types';
import { Zap, AlertTriangle, Loader } from 'lucide-react';

const StatusIndicator: React.FC<{ status: ServiceStatus['status'] }> = ({ status }) => {
  if (status === 'ok') {
    return <div className="w-2.5 h-2.5 rounded-full bg-green-500" title="Online"></div>;
  }
  if (status === 'error') {
    return <div className="w-2.5 h-2.5 rounded-full bg-red-500" title="Error"></div>;
  }
  return <div className="w-2.5 h-2.5 rounded-full bg-gray-500 animate-pulse" title="Loading..."></div>;
};

const ServiceStatusCard: React.FC<{ service: ServiceStatus }> = ({ service }) => {
    
  const formatUptime = (seconds: number): string => {
    if (seconds < 60) return `${seconds.toFixed(0)}s`;
    if (seconds < 3600) return `${(seconds / 60).toFixed(0)}m`;
    if (seconds < 86400) return `${(seconds / 3600).toFixed(1)}h`;
    return `${(seconds / 86400).toFixed(1)}d`;
  };

  const getIcon = () => {
    switch (service.status) {
      case 'ok': return <Zap size={20} className="text-green-400" />;
      case 'error': return <AlertTriangle size={20} className="text-red-400" />;
      default: return <Loader size={20} className="text-gray-400 animate-spin" />;
    }
  }

  return (
    <div className="p-4 bg-[#1E1E1E] rounded-xl border border-[rgba(255,255,255,0.05)] shadow-lg transition-all hover:shadow-cyan-500/10 hover:border-[rgba(255,255,255,0.1)]">
        <div className="flex justify-between items-start">
            <h3 className="font-semibold text-lg text-[#E2E2E2]">{service.name}</h3>
            {getIcon()}
        </div>
      
        <div className="flex items-center gap-2 mt-2">
            <StatusIndicator status={service.status} />
            <span className="text-sm font-medium uppercase tracking-wider text-[#A8ABB4]">
                {service.status}
            </span>
        </div>

        <div className="mt-3 text-sm h-5">
            {service.status === 'ok' && service.uptime !== undefined && (
                <p className="text-gray-400">Uptime: {formatUptime(service.uptime)}</p>
            )}
            {service.status === 'error' && (
                <p className="text-red-400 truncate" title={service.error}>{service.error}</p>
            )}
        </div>
    </div>
  );
};

export default ServiceStatusCard;

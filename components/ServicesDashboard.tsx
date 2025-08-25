/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
import { ServiceStatus } from '../types';
import { fetchServiceStatuses, fetchDataStats } from '../services/adminApiService';
import ServiceStatusCard from './ServiceStatusCard';
import { Users, DollarSign, Ticket } from 'lucide-react';

const serviceDefinitions: { id: ServiceStatus['id']; name: string }[] = [
  { id: 'bot', name: 'Bot Service' },
  { id: 'cashier', name: 'Cashier Service' },
  { id: 'chat-logger', name: 'Chat Logger Service' },
  { id: 'vip-onboarding', name: 'VIP Onboarding Service' },
];

const DataStats: React.FC = () => {
    const [stats, setStats] = useState<any>(null);
    useEffect(() => {
        fetchDataStats().then(setStats);
    }, []);

    const statItems = [
        { key: 'customers', label: 'Total Customers', icon: Users },
        { key: 'transactions', label: 'Total Transactions', icon: DollarSign },
        { key: 'bets', label: 'Total Bets', icon: Ticket },
        { key: 'deposits', label: 'Total Deposits', icon: DollarSign },
    ];

    if (!stats) return <div className="text-center p-4">Loading stats...</div>;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {statItems.map(item => (
                 <div key={item.key} className="p-4 bg-[#1E1E1E] rounded-xl border border-[rgba(255,255,255,0.05)]">
                    <div className="flex justify-between items-center">
                        <h3 className="text-sm text-gray-400">{item.label}</h3>
                        <item.icon size={20} className="text-gray-500" />
                    </div>
                    <p className="text-3xl font-semibold mt-2">{stats[item.key]?.toLocaleString() || '0'}</p>
                 </div>
            ))}
        </div>
    )
}

const ServicesDashboard: React.FC = () => {
  const [statuses, setStatuses] = useState<ServiceStatus[]>(
    serviceDefinitions.map(s => ({ ...s, status: 'loading' }))
  );
  const [isLoading, setIsLoading] = useState(true);

  const getStatuses = async () => {
    try {
      const newStatuses = await fetchServiceStatuses();
      setStatuses(newStatuses);
    } catch (error) {
      console.error("Failed to fetch service statuses:", error);
      setStatuses(prev => prev.map(s => ({
        ...s,
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown fetch error'
      })));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getStatuses();
    const intervalId = setInterval(getStatuses, 5000);
    return () => clearInterval(intervalId);
  }, []);

  const renderSkeleton = () => (
    <div className="p-4 bg-[#1E1E1E] rounded-xl border border-[rgba(255,255,255,0.05)] animate-pulse">
        <div className="h-4 bg-gray-600 rounded w-1/3 mb-3"></div>
        <div className="h-3 bg-gray-600 rounded w-1/4 mt-4"></div>
        <div className="h-8 bg-gray-600 rounded w-1/2 mt-2"></div>
    </div>
  );

  return (
    <div className="p-4 md:p-6 h-full overflow-y-auto space-y-8">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-bold mb-4">Data Stats</h2>
        <DataStats />
      </div>
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-bold mb-4">Live Service Status</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {isLoading ? (
             serviceDefinitions.map(s => <div key={s.id}>{renderSkeleton()}</div>)
          ) : (
            statuses.map(status => <ServiceStatusCard key={status.id} service={status} />)
          )}
        </div>
      </div>
    </div>
  );
};

export default ServicesDashboard;
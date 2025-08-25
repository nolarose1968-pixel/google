/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useMemo, useCallback } from 'react';
import DataTable, { ColumnDef } from './DataTable';
import { P2PDeposit, P2PWithdrawal, Escrow } from '../types';
import { updateEscrowStatus } from '../services/adminApiService';

type P2PViewTab = 'queues' | 'escrows' | 'history';

const StatusPill: React.FC<{ status: string }> = ({ status }) => {
    const colorClasses = useMemo(() => {
        switch (status) {
            case 'queued': return 'bg-yellow-500/20 text-yellow-300';
            case 'matched': return 'bg-blue-500/20 text-blue-300';
            case 'locked': return 'bg-orange-500/20 text-orange-300';
            case 'released': return 'bg-green-500/20 text-green-300';
            case 'cancelled': return 'bg-red-500/20 text-red-300';
            default: return 'bg-gray-500/20 text-gray-300';
        }
    }, [status]);

    return (
        <span className={`px-2 py-1 text-xs font-medium rounded-full capitalize ${colorClasses}`}>
            {status}
        </span>
    );
};


const P2PView: React.FC = () => {
    const [activeTab, setActiveTab] = useState<P2PViewTab>('queues');
    const [refreshKey, setRefreshKey] = useState(0);

    const handleEscrowAction = useCallback(async (id: string, action: 'release' | 'cancel') => {
        try {
            await updateEscrowStatus(id, action);
            setRefreshKey(key => key + 1); // Trigger refetch in relevant tables
        } catch (error) {
            console.error(`Failed to ${action} escrow ${id}:`, error);
            // Here you could show an error notification to the user
        }
    }, []);

    const depositColumns: ColumnDef<P2PDeposit>[] = useMemo(() => [
        { key: 'id', header: 'Offer ID' },
        { key: 'user', header: 'User ID' },
        { key: 'amount', header: 'Amount', cell: (item) => `$${item.amount.toFixed(2)}` },
        { key: 'method', header: 'Method' },
        { key: 'status', header: 'Status', cell: (item) => <StatusPill status={item.status} /> },
        { key: 'created', header: 'Created', cell: (item) => new Date(item.created).toLocaleString() },
    ], []);
    
    const withdrawalColumns: ColumnDef<P2PWithdrawal>[] = useMemo(() => [
        { key: 'id', header: 'Request ID' },
        { key: 'user', header: 'User ID' },
        { key: 'amount', header: 'Amount', cell: (item) => `$${item.amount.toFixed(2)}` },
        { key: 'method', header: 'Method' },
        { key: 'address', header: 'Address', cell: item => <span className="truncate font-mono text-xs" title={item.address}>{item.address}</span>},
        { key: 'status', header: 'Status', cell: (item) => <StatusPill status={item.status} /> },
    ], []);

    const escrowColumns: ColumnDef<Escrow>[] = useMemo(() => [
        { key: 'id', header: 'Escrow ID' },
        { key: 'deposit', header: 'Deposit ID' },
        { key: 'withdrawal', header: 'Withdrawal ID' },
        { key: 'amount', header: 'Amount', cell: (item) => `$${item.amount.toFixed(2)}` },
        { key: 'status', header: 'Status', cell: (item) => <StatusPill status={item.status} /> },
        { key: 'created', header: 'Created', cell: (item) => new Date(item.created).toLocaleString() },
        {
            key: 'id', header: 'Actions', cell: (item) => item.status === 'locked' ? (
                <div className="flex gap-2">
                    <button onClick={() => handleEscrowAction(item.id, 'release')} className="px-2 py-1 text-xs bg-green-500/20 text-green-300 rounded hover:bg-green-500/30">Release</button>
                    <button onClick={() => handleEscrowAction(item.id, 'cancel')} className="px-2 py-1 text-xs bg-red-500/20 text-red-300 rounded hover:bg-red-500/30">Cancel</button>
                </div>
            ) : null,
        },
    ], [handleEscrowAction]);


    const TabButton: React.FC<{ tabId: P2PViewTab, children: React.ReactNode }> = ({ tabId, children }) => (
        <button
            onClick={() => setActiveTab(tabId)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === tabId
                    ? 'bg-white/10 text-white'
                    : 'text-[#A8ABB4] hover:bg-white/5'
            }`}
        >
            {children}
        </button>
    );

    return (
        <div className="p-6 h-full flex flex-col">
            <div className="flex-shrink-0">
                <h2 className="text-2xl font-bold mb-4">Peer-to-Peer System</h2>
                <div className="flex items-center gap-2 border-b border-white/10 pb-4 mb-4">
                    <TabButton tabId="queues">Queues</TabButton>
                    <TabButton tabId="escrows">Active Escrows</TabButton>
                    <TabButton tabId="history">Match History</TabButton>
                </div>
            </div>

            <div className="flex-grow min-h-0 overflow-y-auto chat-container">
                {activeTab === 'queues' && (
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-xl font-semibold mb-3">Deposit Offers Queue</h3>
                            <DataTable columns={depositColumns} apiEndpoint="/api/admin/p2p/deposits" initialQuery={{ status: 'queued' }} searchPlaceholder="Filter deposit offers..." />
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold mb-3">Withdrawal Requests Queue</h3>
                            <DataTable columns={withdrawalColumns} apiEndpoint="/api/admin/p2p/withdrawals" initialQuery={{ status: 'queued' }} searchPlaceholder="Filter withdrawal requests..." />
                        </div>
                    </div>
                )}
                {activeTab === 'escrows' && (
                     <div>
                        <h3 className="text-xl font-semibold mb-3">Locked Escrows</h3>
                        <DataTable columns={escrowColumns} apiEndpoint="/api/admin/p2p/escrows" initialQuery={{ status: 'locked' }} searchPlaceholder="Filter active escrows..." refetchKey={refreshKey} />
                    </div>
                )}
                {activeTab === 'history' && (
                     <div>
                        <h3 className="text-xl font-semibold mb-3">Completed Matches</h3>
                        <DataTable columns={escrowColumns} apiEndpoint="/api/admin/p2p/escrows" initialQuery={{ status: 'released,cancelled' }} searchPlaceholder="Filter match history..." refetchKey={refreshKey} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default P2PView;

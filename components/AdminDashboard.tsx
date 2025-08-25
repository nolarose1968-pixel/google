/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, Bet, MasterAgent, Customer, TgGroup, Deposit, ImageMeta } from '../types';
import { fetchMasterAgents, fetchTgGroups, fetchImages, fetchBetTicker } from '../services/adminApiService';
import ServicesDashboard from './ServicesDashboard';
import DataTable, { ColumnDef } from './DataTable';
import { Server, DollarSign, Users, UserCheck, Ticket, MessageSquare, Image as ImageIcon, X, Wifi, WifiOff, Repeat, Search, Loader, Filter } from 'lucide-react';
import P2PView from './P2PView';

type AdminPage = 'overview' | 'transactions' | 'bets' | 'agents' | 'customers' | 'telegram' | 'images' | 'p2p';
type WsStatus = 'connecting' | 'live' | 'disconnected';

const WebSocketStatus: React.FC = () => {
    const [status, setStatus] = useState<WsStatus>('connecting');

    useEffect(() => {
        // Mock WebSocket behavior
        const connectTimeout = setTimeout(() => setStatus('live'), 1500);
        const cycleInterval = setInterval(() => {
             setStatus(prev => {
                if (prev === 'live') {
                    // 5% chance to disconnect
                    return Math.random() < 0.05 ? 'disconnected' : 'live';
                } else {
                    // always try to reconnect
                    return 'connecting';
                }
             });
             if (status !== 'live') {
                 setTimeout(() => setStatus('live'), 1500); // Reconnect delay
             }
        }, 5000);

        return () => {
            clearTimeout(connectTimeout);
            clearInterval(cycleInterval);
        };
    }, [status]);
    
    const getStatusIndicator = () => {
        switch(status) {
            case 'live': 
                return { text: 'Live', Icon: Wifi, color: 'text-green-400', pulse: true };
            case 'disconnected':
                return { text: 'Disconnected', Icon: WifiOff, color: 'text-red-400', pulse: false };
            case 'connecting':
            default:
                return { text: 'Connecting...', Icon: Wifi, color: 'text-yellow-400', pulse: true };
        }
    };

    const { text, Icon, color, pulse } = getStatusIndicator();

    return (
        <div className="px-3 py-2 mt-4 border-t border-white/5 text-xs">
            <div className={`flex items-center gap-2 ${color}`}>
                <Icon size={14} className={pulse ? 'animate-pulse' : ''} />
                <span className="font-medium">{text}</span>
            </div>
        </div>
    );
};


const AdminSidebar: React.FC<{ activePage: AdminPage, onPageChange: (page: AdminPage) => void }> = ({ activePage, onPageChange }) => {
    const navItems = [
        { id: 'overview', label: 'Overview', icon: Server },
        { id: 'transactions', label: 'Transactions', icon: DollarSign },
        { id: 'bets', label: 'Bets', icon: Ticket },
        { id: 'agents', label: 'Agents & Masters', icon: Users },
        { id: 'customers', label: 'Customers', icon: UserCheck },
        { id: 'telegram', label: 'Telegram', icon: MessageSquare },
        { id: 'images', label: 'Image Gallery', icon: ImageIcon },
        { id: 'p2p', label: 'P2P System', icon: Repeat },
    ] as const;

    return (
        <aside className="w-64 bg-[#1E1E1E] p-4 border-r border-[rgba(255,255,255,0.05)] flex-shrink-0 flex flex-col justify-between">
            <nav className="flex flex-col gap-2">
                {navItems.map(item => (
                    <button
                        key={item.id}
                        onClick={() => onPageChange(item.id)}
                        className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors ${
                            activePage === item.id 
                                ? 'bg-white/10 text-white' 
                                : 'text-[#A8ABB4] hover:bg-white/5 hover:text-white'
                        }`}
                    >
                        <item.icon size={18} />
                        <span>{item.label}</span>
                    </button>
                ))}
            </nav>
            <WebSocketStatus />
        </aside>
    );
};

// --- Page Components ---

const TransactionsView: React.FC = () => {
    const columns: ColumnDef<Transaction>[] = useMemo(() => [
        { key: 'id', header: 'ID' },
        { key: 'customerId', header: 'Customer ID' },
        { key: 'type', header: 'Type' },
        { key: 'amount', header: 'Amount', cell: (item) => `$${item.amount.toFixed(2)}` },
        { key: 'timestamp', header: 'Timestamp', cell: (item) => new Date(item.timestamp).toLocaleString() },
    ], []);

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold mb-4">Transactions</h2>
            <DataTable columns={columns} apiEndpoint="/api/admin/transactions" searchPlaceholder="Filter transactions..." />
        </div>
    );
}

const BetTickerResult: React.FC<{ bet: Bet }> = ({ bet }) => (
    <div className="mt-4 p-4 bg-white/5 rounded-lg border border-white/10 animate-fade-in">
        <h4 className="font-bold text-lg mb-3 text-cyan-400">Wager Details: <span className="text-white">{bet.betId}</span></h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
            <div className="p-2 bg-black/20 rounded-md"><span className="text-gray-400 block text-xs">Customer ID</span> {bet.customerId}</div>
            <div className="p-2 bg-black/20 rounded-md"><span className="text-gray-400 block text-xs">Agent</span> {bet.agent}</div>
            <div className="p-2 bg-black/20 rounded-md"><span className="text-gray-400 block text-xs">Stake</span> ${bet.stake.toFixed(2)}</div>
            <div className="p-2 bg-black/20 rounded-md"><span className="text-gray-400 block text-xs">Odds</span> {bet.odds.toFixed(2)}</div>
            <div className="p-2 bg-black/20 rounded-md"><span className="text-gray-400 block text-xs">Status</span> <span className={`font-bold capitalize ${bet.status === 'open' ? 'text-yellow-400' : 'text-green-400'}`}>{bet.status}</span></div>
            <div className="p-2 bg-black/20 rounded-md"><span className="text-gray-400 block text-xs">Potential Win</span> {bet.win ? `$${bet.win.toFixed(2)}` : `$${(bet.stake * bet.odds).toFixed(2)}`}</div>
        </div>
    </div>
);

const BetsView: React.FC = () => {
    type BetViewTab = 'all' | 'pending';
    const [activeTab, setActiveTab] = useState<BetViewTab>('pending');
    
    // State for Bet Ticker
    const [wagerNumber, setWagerNumber] = useState('');
    const [tickerResult, setTickerResult] = useState<Bet | null | undefined>(undefined);
    const [isTickerLoading, setIsTickerLoading] = useState(false);
    const [tickerError, setTickerError] = useState<string | null>(null);

    // State for Pending Filters
    const [dateFilter, setDateFilter] = useState('');
    const [customerFilter, setCustomerFilter] = useState('');
    const [wagerTypeFilter, setWagerTypeFilter] = useState('');

    const columns: ColumnDef<Bet>[] = useMemo(() => [
        { key: 'betId', header: 'Bet ID' },
        { key: 'description', header: 'Description' },
        { key: 'customerId', header: 'Customer ID' },
        { key: 'agent', header: 'Agent' },
        { key: 'stake', header: 'Stake', cell: (item) => `$${item.stake.toFixed(2)}` },
        { key: 'wagerType', header: 'Type' },
        { key: 'status', header: 'Status', cell: (item) => (
            <span className={`px-2 py-1 text-xs rounded-full capitalize ${item.status === 'open' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-green-500/20 text-green-300'}`}>
                {item.status}
            </span>
        )},
        { key: 'timestamp', header: 'Timestamp', cell: (item) => new Date(item.timestamp).toLocaleString() },
    ], []);

    const pendingQuery = useMemo(() => {
        const query: Record<string, string> = { status: 'open' };
        if (dateFilter) query.date = dateFilter;
        if (customerFilter) query.customerId = customerFilter;
        if (wagerTypeFilter) query.wagerType = wagerTypeFilter;
        return query;
    }, [dateFilter, customerFilter, wagerTypeFilter]);

    const handleSearchTicker = async () => {
        if (!wagerNumber.trim()) return;
        setIsTickerLoading(true);
        setTickerError(null);
        setTickerResult(undefined);
        try {
            const result = await fetchBetTicker(wagerNumber.trim());
            setTickerResult(result);
        } catch (e) {
            setTickerError(e instanceof Error ? e.message : 'An unknown error occurred.');
            setTickerResult(null);
        } finally {
            setIsTickerLoading(false);
        }
    };
    
    const TabButton: React.FC<{ tabId: BetViewTab, children: React.ReactNode }> = ({ tabId, children }) => (
        <button
            onClick={() => setActiveTab(tabId)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === tabId ? 'bg-white/10 text-white' : 'text-[#A8ABB4] hover:bg-white/5'
            }`}
        >
            {children}
        </button>
    );

    return (
        <div className="p-6 space-y-8">
            <div>
                <h2 className="text-2xl font-bold mb-4">Live Bet Ticker</h2>
                <div className="bg-[#1E1E1E] rounded-lg border border-white/5 p-4">
                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            placeholder="Enter Wager Number (e.g., 123)"
                            value={wagerNumber}
                            onChange={(e) => setWagerNumber(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSearchTicker()}
                            className="flex-grow p-2 bg-[#2C2C2C] border border-white/10 rounded-md text-sm placeholder:text-gray-500"
                        />
                        <button 
                            onClick={handleSearchTicker}
                            disabled={isTickerLoading || !wagerNumber.trim()}
                            className="px-4 py-2 bg-white/10 rounded-md text-sm font-semibold hover:bg-white/20 disabled:opacity-50 flex items-center gap-2"
                        >
                           {isTickerLoading ? <Loader size={16} className="animate-spin" /> : <Search size={16} />}
                           <span>{isTickerLoading ? 'Searching...' : 'Search'}</span>
                        </button>
                    </div>
                    <div className="mt-4 min-h-[24px]">
                        {isTickerLoading && <div className="flex justify-center items-center gap-2 text-gray-400"><Loader size={16} className="animate-spin" /><span>Loading wager details...</span></div>}
                        {tickerError && <div className="text-center text-red-400">{tickerError}</div>}
                        {tickerResult === null && !isTickerLoading && <div className="text-center mt-4 text-gray-400">Wager not found. Please try another ID.</div>}
                        {tickerResult && <BetTickerResult bet={tickerResult} />}
                    </div>
                </div>
            </div>

            <div>
                 <h2 className="text-2xl font-bold mb-4">Wager Management</h2>
                 <div className="flex items-center gap-2 border-b border-white/10 pb-4 mb-4">
                    <TabButton tabId="pending">Pending Wagers</TabButton>
                    <TabButton tabId="all">All Wagers</TabButton>
                 </div>
                 
                 {activeTab === 'pending' && (
                    <div className="bg-[#1E1E1E] rounded-lg border border-white/5 p-4 mb-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Filter size={16} className="text-gray-400"/>
                            <h3 className="font-semibold">Filter Pending Wagers</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <input
                                type="date"
                                value={dateFilter}
                                onChange={e => setDateFilter(e.target.value)}
                                className="p-2 bg-[#2C2C2C] border border-white/10 rounded-md text-sm"
                            />
                            <input
                                type="text"
                                placeholder="Customer ID..."
                                value={customerFilter}
                                onChange={e => setCustomerFilter(e.target.value)}
                                className="p-2 bg-[#2C2C2C] border border-white/10 rounded-md text-sm"
                            />
                             <select
                                value={wagerTypeFilter}
                                onChange={e => setWagerTypeFilter(e.target.value)}
                                className="p-2 bg-[#2C2C2C] border border-white/10 rounded-md text-sm"
                             >
                                <option value="">All Wager Types</option>
                                <option value="straight">Straight</option>
                                <option value="parlay">Parlay</option>
                                <option value="teaser">Teaser</option>
                             </select>
                        </div>
                    </div>
                 )}

                 <DataTable 
                    columns={columns} 
                    apiEndpoint="/api/admin/bets" 
                    searchPlaceholder="Filter by description, ID..."
                    initialQuery={activeTab === 'pending' ? pendingQuery : {}}
                 />
            </div>
        </div>
    );
};

const AgentsView: React.FC = () => {
    const [masters, setMasters] = useState<MasterAgent[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMasterAgents().then(data => {
            setMasters(data);
            setLoading(false);
        });
    }, []);

    if (loading) return <div className="p-6 text-center text-gray-400">Loading agent data...</div>

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold mb-4">Agents & Masters Hierarchy</h2>
            <div className="space-y-4">
                {masters.map(master => (
                    <div key={master.id} className="bg-[#1E1E1E] p-4 rounded-lg border border-white/5">
                        <h3 className="text-lg font-semibold text-cyan-400">{master.name} ({master.id} - Master)</h3>
                        <div className="pl-6 mt-2 space-y-3">
                            {master.agents.map(agent => (
                                <div key={agent.id}>
                                    <h4 className="font-medium text-amber-400">{agent.name} ({agent.id} - Agent)</h4>
                                    <div className="pl-6 mt-1 text-sm text-gray-400">
                                        <p>Customers: {agent.customers.join(', ')}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};


const CustomersView: React.FC = () => {
    const columns: ColumnDef<Customer>[] = useMemo(() => [
        { key: 'id', header: 'ID' },
        { key: 'level', header: 'Level', cell: (item) => (
             <span className={`px-2 py-1 text-xs rounded-full capitalize ${item.vip ? 'bg-purple-500/20 text-purple-300' : 'bg-gray-500/20 text-gray-300'}`}>
                {item.level}
            </span>
        )},
        { key: 'telegramId', header: 'Telegram ID' },
        { key: 'agentId', header: 'Agent ID' },
    ], []);

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold mb-4">Customer Management</h2>
            <DataTable columns={columns} apiEndpoint="/api/admin/customers" searchPlaceholder="Filter customers..." />
        </div>
    );
};

const TelegramView: React.FC = () => {
    const [groups, setGroups] = useState<TgGroup[]>([]);
    const [loading, setLoading] = useState(true);

    // Note: TgGroups are not part of the generic table API in the prompt, so they are fetched once.
    useEffect(() => {
        fetchTgGroups().then((groupData) => {
            setGroups(groupData);
            setLoading(false);
        });
    }, []);
    
    const groupColumns: ColumnDef<TgGroup>[] = useMemo(() => [
        { key: 'id', header: 'ID' },
        { key: 'name', header: 'Name' },
        { key: 'members', header: 'Members' },
        { key: 'type', header: 'Type', cell: (item) => (
            <span className={`px-2 py-1 text-xs rounded-full capitalize ${item.type === 'premium' ? 'bg-blue-500/20 text-blue-300' : 'bg-gray-500/20 text-gray-300'}`}>
                {item.type}
            </span>
        )},
    ], []);

    const depositColumns: ColumnDef<Deposit>[] = useMemo(() => [
        { key: 'id', header: 'Deposit ID' },
        { key: 'customerId', header: 'Customer ID' },
        { key: 'amount', header: 'Amount', cell: (item) => `$${item.amount.toFixed(2)}` },
        { key: 'status', header: 'Status', cell: (item) => (
            <span className={`px-2 py-1 text-xs rounded-full capitalize ${item.status === 'completed' ? 'bg-green-500/20 text-green-300' : 'bg-orange-500/20 text-orange-300'}`}>
                {item.status}
            </span>
        )},
        { key: 'timestamp', header: 'Timestamp', cell: (item) => new Date(item.timestamp).toLocaleString() },
    ], []);

    return (
        <div className="p-6 space-y-8">
            <div>
                <h2 className="text-2xl font-bold mb-4">Telegram Groups</h2>
                {loading ? <p>Loading groups...</p> : <DataTable columns={groupColumns} data={groups} searchPlaceholder="Filter groups..." />}
            </div>
            <div>
                <h2 className="text-2xl font-bold mb-4">Telegram Deposits</h2>
                 <DataTable columns={depositColumns} apiEndpoint="/api/admin/deposits" searchPlaceholder="Filter deposits..." />
            </div>
        </div>
    );
}

const ImagesView: React.FC = () => {
    const [images, setImages] = useState<ImageMeta[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState<ImageMeta | null>(null);

    useEffect(() => {
        fetchImages().then(data => {
            setImages(data);
            setLoading(false);
        })
    }, []);

    if (loading) return <div className="p-6 text-center text-gray-400">Loading images...</div>;
    
    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold mb-4">Image Gallery</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {images.map(image => (
                    <div key={image.id} className="relative aspect-square bg-[#1E1E1E] rounded-lg border border-white/5 overflow-hidden group cursor-pointer" onClick={() => setSelectedImage(image)}>
                        <img src={image.url} alt={image.id} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-2">
                            <div className="text-xs text-white">
                                <p className="font-bold">{image.id}</p>
                                <p className="capitalize">{image.type}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {selectedImage && (
                <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setSelectedImage(null)}>
                    <button onClick={() => setSelectedImage(null)} className="absolute top-4 right-4 text-white hover:text-gray-300 z-50">
                        <X size={32} />
                    </button>
                    <div className="relative max-w-full max-h-full" onClick={(e) => e.stopPropagation()}>
                        <img src={selectedImage.url} alt={selectedImage.id} className="max-w-full max-h-[90vh] object-contain rounded-lg"/>
                    </div>
                </div>
            )}
        </div>
    )
}


const AdminDashboard: React.FC = () => {
  const [activePage, setActivePage] = useState<AdminPage>('bets');

  const renderContent = () => {
    switch(activePage) {
        case 'overview': return <ServicesDashboard />;
        case 'transactions': return <TransactionsView />;
        case 'bets': return <BetsView />;
        case 'agents': return <AgentsView />;
        case 'customers': return <CustomersView />;
        case 'telegram': return <TelegramView />;
        case 'images': return <ImagesView />;
        case 'p2p': return <P2PView />;
        default: return <ServicesDashboard />;
    }
  }

  return (
    <div className="flex h-full w-full">
        <AdminSidebar activePage={activePage} onPageChange={setActivePage} />
        <main className="flex-grow bg-[#121212] overflow-y-auto chat-container">
            {renderContent()}
        </main>
    </div>
  );
};

export default AdminDashboard;
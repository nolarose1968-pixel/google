/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { ServiceStatus, Transaction, Bet, MasterAgent, Agent, Customer, TgGroup, Deposit, ImageMeta, P2PDeposit, P2PWithdrawal, Escrow } from '../types';

// --- Mock Data Store ---

const serviceDefinitions: { id: ServiceStatus['id']; name: string }[] = [
  { id: 'bot', name: 'Bot Service' },
  { id: 'cashier', name: 'Cashier Service' },
  { id: 'chat-logger', name: 'Chat Logger Service' },
  { id: 'vip-onboarding', name: 'VIP Onboarding Service' },
];

const serviceStates = new Map<string, { startTime: number; isFailing: boolean }>();
serviceDefinitions.forEach(s => {
  serviceStates.set(s.id, { startTime: Date.now() - Math.random() * 1000000, isFailing: false });
});

const CUSTOMER_IDS = [1, 42, 77, 99, 123, 201, 202, 203, 204, 205];
const AGENT_IDS = ['A100', 'A101', 'A102'];

const mockTransactions: Transaction[] = Array.from({ length: 50 }, (_, i) => {
  const type = ['bet', 'deposit', 'win', 'withdrawal'][i % 4] as Transaction['type'];
  const amount = Math.floor(Math.random() * 200) + 10;
  return {
    id: `tx_0${50 - i}`,
    customerId: CUSTOMER_IDS[i % CUSTOMER_IDS.length],
    type: type,
    amount: amount,
    timestamp: new Date(Date.now() - i * 3600000).toISOString(),
    ...(type === 'win' && { profit: amount * (Math.random() * 2 + 0.5) }),
    ...(type === 'bet' && { result: Math.random() > 0.5 ? 'win' : 'loss' }),
  };
});

const mockBets: Bet[] = Array.from({ length: 50 }, (_, i) => {
    const stake = Math.floor(Math.random() * 100) + 5;
    const odds = Math.random() * 3 + 1.5;
    const status = i < 20 ? 'open' : 'settled' as Bet['status'];
    const wagerType = ['straight', 'parlay', 'teaser'][i % 3] as Bet['wagerType'];
    return {
        betId: `b_${123 + i}`,
        customerId: CUSTOMER_IDS[i % CUSTOMER_IDS.length],
        agent: AGENT_IDS[i % AGENT_IDS.length],
        stake: stake,
        odds: odds,
        status: status,
        ...(status === 'settled' && Math.random() > 0.5 && { win: stake * odds }),
        timestamp: new Date(Date.now() - i * 1800000).toISOString(),
        wagerType: wagerType,
        description: `NFL - ${wagerType === 'straight' ? 'Moneyline' : wagerType === 'parlay' ? '3-Team Parlay' : '6-Point Teaser'}`,
    }
});


const mockCustomers: Customer[] = [
    { id: 1, level: 'basic', telegramId: 777000, vip: false, agentId: 'A100' },
    { id: 42, level: 'vip', telegramId: 888111, vip: true, agentId: 'A100' },
    { id: 77, level: 'basic', telegramId: 888222, vip: false, agentId: 'A100' },
    { id: 99, level: 'basic', telegramId: 999000, vip: false, agentId: 'A101' },
    { id: 123, level: 'vip', telegramId: 123123, vip: true, agentId: 'A101' },
    { id: 201, level: 'basic', telegramId: 201201, vip: false, agentId: 'A102' },
    { id: 202, level: 'basic', telegramId: 202202, vip: false, agentId: 'A102' },
];

const mockAgents: Agent[] = [
    { id: 'A100', name: "Alice", master: 'M10', customers: [1, 42, 77] },
    { id: 'A101', name: "Bob", master: 'M10', customers: [99, 123] },
    { id: 'A102', name: "Charlie", master: 'M11', customers: [201, 202, 203] },
];

const mockMasterAgents: MasterAgent[] = [
    { id: 'M10', name: "Master Mike", agents: mockAgents.filter(a => a.master === 'M10') },
    { id: 'M11', name: "Master Mary", agents: mockAgents.filter(a => a.master === 'M11') },
];

const mockTgGroups: TgGroup[] = [
    { id: 'tg_prem_1', name: "VIP Players Club", members: 15, type: 'premium' },
    { id: 'tg_pub_1', name: "General Discussion", members: 253, type: 'public' },
    { id: 'tg_prem_2', name: "High Rollers", members: 8, type: 'premium' },
    { id: 'tg_pub_2', name: "Support Channel", members: 89, type: 'public' },
];

const mockDeposits: Deposit[] = Array.from({ length: 20 }, (_, i) => ({
    id: `dep_${100 + i}`,
    customerId: CUSTOMER_IDS[i % CUSTOMER_IDS.length],
    amount: Math.floor(Math.random() * 500) + 50,
    timestamp: new Date(Date.now() - i * 86400000).toISOString(),
    status: Math.random() > 0.1 ? 'completed' : 'pending',
}));

const mockImages: ImageMeta[] = [
    { id: 'receipt_123', url: 'https://placehold.co/600x400/2C2C2C/E2E2E2?text=Receipt+123', type: 'receipt' },
    { id: 'avatar_42', url: 'https://placehold.co/400x400/2C2C2C/E2E2E2?text=Avatar+42', type: 'avatar' },
    // ... more images
];


const mockP2PDeposits: P2PDeposit[] = [
    {id:"d_q001",user:777,amount:100,method:"crypto",status:"queued",created:"2024-06-01T12:00:00Z",match:null},
    {id:"d_q002",user:888,amount:100,method:"crypto",status:"matched",created:"2024-06-01T12:01:00Z",match:"w_q003"},
    {id:"d_q004",user:123,amount:250,method:"bank",status:"queued",created:"2024-06-02T10:00:00Z",match:null},
];

const mockP2PWithdrawals: P2PWithdrawal[] = [
    {id:"w_q003",user:999,amount:100,method:"crypto",address:"1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",status:"matched",created:"2024-06-01T12:02:00Z",match:"d_q002"},
    {id:"w_q005",user:42,amount:50,method:"crypto",address:"3FZbgi29cpjq2GjdwV8eyHuJJnkLtktZc5",status:"queued",created:"2024-06-02T11:00:00Z",match:null},
];

const mockEscrows: Escrow[] = [
    {id:"esc_001",deposit:"d_q002",withdrawal:"w_q003",amount:100,status:"locked",created:"2024-06-01T12:03:00Z"},
    {id:"esc_002",deposit:"d_q00X",withdrawal:"w_q00Y",amount:500,status:"released",created:"2024-05-30T15:00:00Z"},
    {id:"esc_003",deposit:"d_q00A",withdrawal:"w_q00B",amount:200,status:"cancelled",created:"2024-05-29T11:00:00Z"},
];

const mockDb = {
    transactions: mockTransactions,
    bets: mockBets,
    customers: mockCustomers,
    deposits: mockDeposits,
    images: mockImages,
    tgGroups: mockTgGroups,
    agents: mockAgents,
    masters: mockMasterAgents,
    p2pDeposits: mockP2PDeposits,
    p2pWithdrawals: mockP2PWithdrawals,
    escrows: mockEscrows,
};


// --- Mock API Logic ---

/**
 * Mocks fetching service statuses.
 */
export const fetchServiceStatuses = async (): Promise<ServiceStatus[]> => {
  await new Promise(resolve => setTimeout(resolve, 400 + Math.random() * 600));
  return serviceDefinitions.map(def => {
    const state = serviceStates.get(def.id)!;
    if (Math.random() < 0.05) state.isFailing = !state.isFailing;
    if (state.isFailing) return { id: def.id, name: def.name, status: 'error', error: 'Service unreachable (503)' };
    return { id: def.id, name: def.name, status: 'ok', uptime: (Date.now() - state.startTime) / 1000 };
  });
};

/**
 * Mocks fetching summary data stats.
 */
export const fetchDataStats = async () => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return {
        customers: mockDb.customers.length,
        transactions: mockDb.transactions.length,
        bets: mockDb.bets.length,
        deposits: mockDb.deposits.length,
    };
};

/**
 * Generic mock for server-side table processing (filtering, sorting, pagination).
 */
export const buildTableResponse = (data: any[], query: URLSearchParams) => {
    const sort = query.get('sort');
    const filter = query.get('filter')?.toLowerCase();
    const page = parseInt(query.get('page') || '1', 10);
    const size = parseInt(query.get('size') || '10', 10);
    
    // Specific filters
    const statusFilter = query.get('status');
    const customerIdFilter = query.get('customerId');
    const dateFilter = query.get('date'); // Expects YYYY-MM-DD
    const wagerTypeFilter = query.get('wagerType');

    let rows = data;

    if (statusFilter) {
        const statuses = statusFilter.split(',');
        rows = rows.filter(r => 'status' in r && statuses.includes(r.status));
    }
    
    if (customerIdFilter && customerIdFilter !== '0') {
      rows = rows.filter(r => 'customerId' in r && String(r.customerId) === customerIdFilter);
    }

    if (dateFilter) {
      rows = rows.filter(r => 'timestamp' in r && r.timestamp.startsWith(dateFilter));
    }

    if (wagerTypeFilter) {
      rows = rows.filter(r => 'wagerType' in r && r.wagerType === wagerTypeFilter);
    }

    if (filter) {
        rows = rows.filter(r =>
            Object.values(r).some(v => String(v).toLowerCase().includes(filter))
        );
    }

    if (sort) {
        const [key, dir] = sort.split(":");
        rows.sort((a, b) => {
            if (a[key] < b[key]) return dir === "desc" ? 1 : -1;
            if (a[key] > b[key]) return dir === "desc" ? -1 : 1;
            return 0;
        });
    }

    const start = (page - 1) * size;
    return {
        rows: rows.slice(start, start + size),
        total: rows.length,
        page,
    };
};


/**
 * A generic fetcher that routes API calls to the correct mock data source.
 */
export const fetchFromApi = async (path: string, query: URLSearchParams) => {
    await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 400));
    
    const endpoint = path.replace('/api/admin/', '');

    const betTickerMatch = endpoint.match(/^bets\/([\w-]+)$/);
    if (betTickerMatch) {
        const wagerNumber = betTickerMatch[1];
        // Loosely match against mock data for demonstration
        const bet = mockDb.bets.find(b => b.betId.includes(wagerNumber));
        return bet || null;
    }

    // Check for escrow actions
    if (endpoint.startsWith('p2p/escrow/')) {
        const parts = endpoint.split('/');
        const id = parts[2];
        const action = parts[3];
        const escrow = mockDb.escrows.find(e => e.id === id);
        if (escrow && (action === 'release' || action === 'cancel')) {
            escrow.status = action === 'release' ? 'released' : 'cancelled';
            return { success: true, escrow };
        }
    }

    switch (endpoint) {
        case 'data-stats':
            return fetchDataStats();
        case 'transactions':
        case 'bets':
        case 'customers':
        case 'deposits':
            return buildTableResponse(mockDb[endpoint], query);
        case 'p2p/deposits':
            return buildTableResponse(mockDb.p2pDeposits, query);
        case 'p2p/withdrawals':
            return buildTableResponse(mockDb.p2pWithdrawals, query);
        case 'p2p/escrows':
            return buildTableResponse(mockDb.escrows, query);
        // Non-generic endpoints remain
        case 'masters':
             return mockDb.masters as unknown;
        case 'tg-groups':
            return mockDb.tgGroups as unknown;
        case 'images':
            return mockDb.images as unknown;
        default:
            throw new Error(`Mock API endpoint not found: ${path}`);
    }
};

/**
 * Mocks fetching a single bet's details for the ticker.
 */
export const fetchBetTicker = async (wagerNumber: string): Promise<Bet | null> => {
    if (!wagerNumber.trim()) return null;
    const path = `/api/admin/bets/${wagerNumber.trim()}`;
    return (await fetchFromApi(path, new URLSearchParams())) as Bet | null;
};


/**
 * Mocks updating an escrow's status.
 */
export const updateEscrowStatus = async (id: string, action: 'release' | 'cancel'): Promise<{ success: boolean, escrow: Escrow }> => {
    return (await fetchFromApi(`/api/admin/p2p/escrow/${id}/${action}`, new URLSearchParams())) as { success: boolean, escrow: Escrow };
};


// --- Legacy fetch functions for components not yet upgraded ---
export const fetchMasterAgents = async (): Promise<MasterAgent[]> => (await fetchFromApi('/api/admin/masters', new URLSearchParams())) as MasterAgent[];
export const fetchTgGroups = async (): Promise<TgGroup[]> => (await fetchFromApi('/api/admin/tg-groups', new URLSearchParams())) as TgGroup[];
export const fetchImages = async (): Promise<ImageMeta[]> => (await fetchFromApi('/api/admin/images', new URLSearchParams())) as ImageMeta[];
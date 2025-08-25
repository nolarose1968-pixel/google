/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export enum MessageSender {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system',
}

export interface UrlContextMetadataItem {
  retrievedUrl: string; // Changed from retrieved_url
  urlRetrievalStatus: string; // Changed from url_retrieval_status
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: MessageSender;
  timestamp: Date;
  isLoading?: boolean;
  urlContext?: UrlContextMetadataItem[];
}

export interface URLGroup {
  id:string;
  name: string;
  urls: string[];
  textContent?: string;
}

export interface ServiceStatus {
  id: 'bot' | 'cashier' | 'chat-logger' | 'vip-onboarding';
  name: string;
  status: 'ok' | 'error' | 'loading';
  uptime?: number;
  error?: string;
}

// --- New Types for Admin Dashboard ---

export interface Transaction {
  id: string;
  customerId: number;
  type: 'bet' | 'deposit' | 'win' | 'withdrawal' | 'adjustment';
  amount: number;
  timestamp: string;
  profit?: number;
  result?: 'win' | 'loss';
}

export interface Bet {
  betId: string;
  customerId: number;
  agent: string;
  stake: number;
  odds: number;
  status: 'open' | 'settled';
  win?: number;
  timestamp: string;
  wagerType: 'straight' | 'parlay' | 'teaser';
  description: string;
}

export interface Agent {
  id: string;
  name: string;
  master: string;
  customers: number[];
}

export interface MasterAgent {
  id: string;
  name: string;
  agents: Agent[];
}

export interface Customer {
  id: number;
  level: 'basic' | 'vip';
  telegramId: number;
  vip: boolean;
  agentId: string;
}

export interface TgGroup {
  id: string;
  name: string;
  members: number;
  type: 'premium' | 'public';
}

export interface Deposit {
  id: string;
  customerId: number;
  amount: number;
  timestamp: string;
  status: 'completed' | 'pending';
}

export interface ImageMeta {
  id: string;
  url: string;
  type: 'receipt' | 'avatar' | 'screenshot';
}


// --- New Types for P2P System ---
export interface P2PDeposit {
  id: string;
  user: number;
  amount: number;
  method: string;
  status: 'queued' | 'matched' | 'cancelled';
  created: string;
  match: string | null;
}

export interface P2PWithdrawal {
  id: string;
  user: number;
  amount: number;
  method: string;
  address: string;
  status: 'queued' | 'matched' | 'cancelled';
  created: string;
  match: string | null;
}

export interface Escrow {
  id: string;
  deposit: string;
  withdrawal: string;
  amount: number;
  status: 'locked' | 'released' | 'cancelled';
  created: string;
}
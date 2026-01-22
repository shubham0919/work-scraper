export interface Lead {
  id: string;
  clientName: string;
  role: string;
  description: string;
  platform: 'Twitter' | 'LinkedIn' | 'Reddit' | 'Upwork' | 'Other';
  sourceUrl: string;
  budget: string;
  postedDate: string;
  confidenceScore: number;
}

export interface SearchParams {
  category: string;
  country: string;
  platform: string;
}

export enum ScrapeStatus {
  IDLE = 'IDLE',
  SEARCHING = 'SEARCHING',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
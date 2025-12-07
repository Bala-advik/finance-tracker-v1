export type TransactionType = 'income' | 'expense';

export const CATEGORIES = [
  'Food', 
  'Transport', 
  'Utilities', 
  'Entertainment', 
  'Shopping', 
  'Health', 
  'Housing', 
  'Education', 
  'Personal', 
  'Salary', 
  'Investment', 
  'General'
] as const;

export type Category = typeof CATEGORIES[number];

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  description: string;
  date: string; // ISO date string YYYY-MM-DD
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export interface ChartDataPoint {
  name: string;
  value: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export type Budgets = Record<string, number>;

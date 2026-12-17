export type BankAccount = {
  id: string; user_id: string; bank_name: string; account_name: string;
  account_type: string; balance: number; annual_interest_rate: number;
  account_number_last4: string | null; created_at: string;
};
export type Asset = {
  id: string; user_id: string; name: string; category: string;
  current_value: number; created_at: string;
};
export type Loan = {
  id: string; user_id: string; borrower_name: string; borrower_contact: string | null;
  principal: number; annual_interest_rate: number; interest_type: string;
  loan_date: string; due_date: string | null; status: string; notes: string | null;
  created_at: string; principal_paid?: number; interest_paid?: number;
};
export type Debt = {
  id: string; user_id: string; creditor_name: string; description: string | null;
  principal: number; annual_interest_rate: number; debt_date: string;
  due_date: string | null; status: string; created_at: string;
  principal_paid?: number; interest_paid?: number;
};
export type Transaction = {
  id: string; user_id: string; transaction_type: string; amount: number;
  description: string | null; transaction_date: string; created_at: string;
};
export type InterestEntry = {
  id: string; user_id: string; bank_account_id: string; amount: number;
  tax_amount: number; interest_date: string; notes: string | null;
};
export type DataState = {
  banks: BankAccount[]; assets: Asset[]; loans: Loan[]; debts: Debt[];
  transactions: Transaction[]; interest: InterestEntry[];
  loading: boolean; saving: boolean; error: string | null;
};
export type ResourceName = "banks" | "assets" | "loans" | "debts" | "transactions" | "interest";

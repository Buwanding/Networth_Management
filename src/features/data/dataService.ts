import { supabase } from "../../lib/supabase";
import type { ResourceName } from "../../types";

const tables: Record<ResourceName, string> = {
  banks: "bank_accounts", assets: "assets", loans: "loans_receivable",
  debts: "debts_payable", transactions: "transactions", interest: "interest_entries",
};

export const dataService = {
  async fetchAll(resource: ResourceName) {
    const { data, error } = await supabase.from(tables[resource]).select("*").order("created_at", { ascending: false });
    if (error) throw error;
    if (resource === "loans") return await attachLoanPayments(data ?? []);
    if (resource === "debts") return await attachDebtPayments(data ?? []);
    return data ?? [];
  },
  async create(resource: ResourceName, payload: Record<string, unknown>) {
    const { data, error } = await supabase.from(tables[resource]).insert(payload).select("*").single();
    if (error) throw error;
    return data;
  },
  async remove(resource: ResourceName, id: string) {
    const { error } = await supabase.from(tables[resource]).delete().eq("id", id);
    if (error) throw error;
  },
  async recordLoanPayment(payload: { loan_id: string; principal_paid: number; interest_paid: number; payment_date: string; notes?: string }) {
    const { data, error } = await supabase.rpc("record_loan_payment", { p_loan_id: payload.loan_id, p_principal_paid: payload.principal_paid, p_interest_paid: payload.interest_paid, p_payment_date: payload.payment_date, p_notes: payload.notes });
    if (error) throw error;
    return data;
  },
  async recordDebtPayment(payload: { debt_id: string; principal_paid: number; interest_paid: number; payment_date: string; notes?: string }) {
    const { data, error } = await supabase.rpc("record_debt_payment", { p_debt_id: payload.debt_id, p_principal_paid: payload.principal_paid, p_interest_paid: payload.interest_paid, p_payment_date: payload.payment_date, p_notes: payload.notes });
    if (error) throw error;
    return data;
  },
};

async function attachLoanPayments(rows: Record<string, unknown>[]) {
  const ids = rows.map((r) => r.id as string);
  if (!ids.length) return rows;
  const { data, error } = await supabase.from("loan_payments").select("loan_id,principal_paid,interest_paid").in("loan_id", ids);
  if (error) throw error;
  return rows.map((row) => {
    const payments = (data ?? []).filter((p) => p.loan_id === row.id);
    return { ...row, principal_paid: payments.reduce((n, p) => n + Number(p.principal_paid), 0), interest_paid: payments.reduce((n, p) => n + Number(p.interest_paid), 0) };
  });
}
async function attachDebtPayments(rows: Record<string, unknown>[]) {
  const ids = rows.map((r) => r.id as string);
  if (!ids.length) return rows;
  const { data, error } = await supabase.from("debt_payments").select("debt_id,principal_paid,interest_paid").in("debt_id", ids);
  if (error) throw error;
  return rows.map((row) => {
    const payments = (data ?? []).filter((p) => p.debt_id === row.id);
    return { ...row, principal_paid: payments.reduce((n, p) => n + Number(p.principal_paid), 0), interest_paid: payments.reduce((n, p) => n + Number(p.interest_paid), 0) };
  });
}
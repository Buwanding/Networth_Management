import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { DataState, ResourceName } from "../../types";

const initialState: DataState = {
  banks: [],
  assets: [],
  loans: [],
  debts: [],
  transactions: [],
  interest: [],
  loading: false,
  saving: false,
  error: null,
};
const slice = createSlice({
  name: "data",
  initialState,
  reducers: {
    fetchDataRequest: (s, _a: PayloadAction<ResourceName>) => {
      s.loading = true;
      s.error = null;
    },
    fetchDataSuccess: (
      s,
      a: PayloadAction<{ resource: ResourceName; rows: unknown[] }>,
    ) => {
      s[a.payload.resource] = a.payload.rows as never;
      s.loading = false;
    },
    createDataRequest: (
      s,
      _a: PayloadAction<{
        resource: ResourceName;
        payload: Record<string, unknown>;
      }>,
    ) => {
      s.saving = true;
      s.error = null;
    },
    createDataSuccess: (
      s,
      a: PayloadAction<{ resource: ResourceName; row: unknown }>,
    ) => {
      (s[a.payload.resource] as unknown[]).unshift(a.payload.row);
      s.saving = false;
    },
    deleteDataRequest: (
      s,
      _a: PayloadAction<{ resource: ResourceName; id: string }>,
    ) => {
      s.saving = true;
      s.error = null;
    },
    deleteDataSuccess: (
      s,
      a: PayloadAction<{ resource: ResourceName; id: string }>,
    ) => {
      (s[a.payload.resource] as { id: string }[]) = (
        s[a.payload.resource] as { id: string }[]
      ).filter((r) => r.id !== a.payload.id);
      s.saving = false;
    },
    paymentRequest: (
      s,
      _a: PayloadAction<{
        kind: "loan" | "debt";
        payload: {
          loan_id?: string;
          debt_id?: string;
          principal_paid: number;
          interest_paid: number;
          payment_date: string;
          notes?: string;
        };
      }>,
    ) => {
      s.saving = true;
      s.error = null;
    },
    paymentSuccess: (s) => {
      s.saving = false;
    },
    dataFailure: (s, a: PayloadAction<string>) => {
      s.loading = false;
      s.saving = false;
      s.error = a.payload;
    },
    clearDataError: (s) => {
      s.error = null;
    },
  },
});
export const {
  fetchDataRequest,
  fetchDataSuccess,
  createDataRequest,
  createDataSuccess,
  deleteDataRequest,
  deleteDataSuccess,
  paymentRequest,
  paymentSuccess,
  dataFailure,
  clearDataError,
} = slice.actions;
export default slice.reducer;

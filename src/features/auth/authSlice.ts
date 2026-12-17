import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Session } from "@supabase/supabase-js";

type AuthState = {
  session: Session | null;
  initialized: boolean;
  loading: boolean;
  error: string | null;
  notice: string | null;
};
const initialState: AuthState = {
  session: null,
  initialized: false,
  loading: false,
  error: null,
  notice: null,
};

const slice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    initializeAuth: (s) => {
      s.loading = true;
    },
    loginRequest: (
      s,
      _a: PayloadAction<{ email: string; password: string }>,
    ) => {
      s.loading = true;
      s.error = null;
      s.notice = null;
    },
    registerRequest: (
      s,
      _a: PayloadAction<{ fullName: string; email: string; password: string }>,
    ) => {
      s.loading = true;
      s.error = null;
      s.notice = null;
    },
    logoutRequest: (s) => {
      s.loading = true;
      s.error = null;
    },
    authResolved: (s, a: PayloadAction<Session | null>) => {
      s.session = a.payload;
      s.initialized = true;
      s.loading = false;
    },
    authFailed: (s, a: PayloadAction<string>) => {
      s.error = a.payload;
      s.loading = false;
      s.initialized = true;
    },
    authNotice: (s, a: PayloadAction<string>) => {
      s.notice = a.payload;
      s.loading = false;
    },
    clearAuthMessage: (s) => {
      s.error = null;
      s.notice = null;
    },
  },
});
export const {
  initializeAuth,
  loginRequest,
  registerRequest,
  logoutRequest,
  authResolved,
  authFailed,
  authNotice,
  clearAuthMessage,
} = slice.actions;
export default slice.reducer;

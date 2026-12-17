import type { RootState } from "../../store";
export const selectSession = (s: RootState) => s.auth.session;
export const selectUser = (s: RootState) => s.auth.session?.user ?? null;
export const selectAuthenticated = (s: RootState) => Boolean(s.auth.session?.user);
export const selectAuthInitialized = (s: RootState) => s.auth.initialized;
export const selectAuthLoading = (s: RootState) => s.auth.loading;
export const selectAuthError = (s: RootState) => s.auth.error;
export const selectAuthNotice = (s: RootState) => s.auth.notice;
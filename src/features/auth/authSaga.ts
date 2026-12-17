import { call, put, takeLatest } from "redux-saga/effects";
import type { PayloadAction } from "@reduxjs/toolkit";
import { authService } from "./authService";
import { initializeAuth, loginRequest, registerRequest, logoutRequest, authResolved, authFailed, authNotice } from "./authSlice";

function* initialize() {
  try { const session = yield call(authService.getSession); yield put(authResolved(session)); }
  catch (e) { yield put(authFailed(e instanceof Error ? e.message : "Could not restore session")); }
}
function* login(a: PayloadAction<{ email: string; password: string }>) {
  try { const result = yield call(authService.login, a.payload.email, a.payload.password); yield put(authResolved(result.session)); }
  catch (e) { yield put(authFailed(e instanceof Error ? e.message : "Login failed")); }
}
function* register(a: PayloadAction<{ fullName: string; email: string; password: string }>) {
  try {
    const result = yield call(authService.register, a.payload.fullName, a.payload.email, a.payload.password);
    if (result.session) yield put(authResolved(result.session));
    else yield put(authNotice("Account created. Check your email to confirm your address, then log in."));
  } catch (e) { yield put(authFailed(e instanceof Error ? e.message : "Registration failed")); }
}
function* logout() {
  try { yield call(authService.logout); yield put(authResolved(null)); }
  catch (e) { yield put(authFailed(e instanceof Error ? e.message : "Logout failed")); }
}
export function* authSaga() {
  yield takeLatest(initializeAuth.type, initialize);
  yield takeLatest(loginRequest.type, login);
  yield takeLatest(registerRequest.type, register);
  yield takeLatest(logoutRequest.type, logout);
}
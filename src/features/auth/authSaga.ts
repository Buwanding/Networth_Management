import { call, put, takeLatest } from "redux-saga/effects";
import type { SagaIterator } from "redux-saga";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Session } from "@supabase/supabase-js";
import { authService } from "./authService";
import {
  initializeAuth,
  loginRequest,
  registerRequest,
  logoutRequest,
  authResolved,
  authFailed,
  authNotice,
} from "./authSlice";

function* initialize(): SagaIterator {
  try {
    const session: Session | null = yield call(authService.getSession);
    yield put(authResolved(session));
  } catch (e) {
    yield put(
      authFailed(e instanceof Error ? e.message : "Could not restore session"),
    );
  }
}
function* login(
  a: PayloadAction<{ email: string; password: string }>,
): SagaIterator {
  try {
    const result: { session: Session | null } = yield call(
      authService.login,
      a.payload.email,
      a.payload.password,
    );
    yield put(authResolved(result.session));
  } catch (e) {
    yield put(authFailed(e instanceof Error ? e.message : "Login failed"));
  }
}
function* register(
  a: PayloadAction<{ fullName: string; email: string; password: string }>,
): SagaIterator {
  try {
    const result: { session: Session | null } = yield call(
      authService.register,
      a.payload.fullName,
      a.payload.email,
      a.payload.password,
    );
    if (result.session) yield put(authResolved(result.session));
    else
      yield put(
        authNotice(
          "Account created. Check your email to confirm your address, then log in.",
        ),
      );
  } catch (e) {
    yield put(
      authFailed(e instanceof Error ? e.message : "Registration failed"),
    );
  }
}
function* logout(): SagaIterator {
  try {
    yield call(authService.logout);
    yield put(authResolved(null));
  } catch (e) {
    yield put(authFailed(e instanceof Error ? e.message : "Logout failed"));
  }
}
export function* authSaga(): SagaIterator {
  yield takeLatest(initializeAuth.type, initialize);
  yield takeLatest(loginRequest.type, login);
  yield takeLatest(registerRequest.type, register);
  yield takeLatest(logoutRequest.type, logout);
}

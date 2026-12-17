import { configureStore } from "@reduxjs/toolkit";
import createSagaMiddleware from "redux-saga";
import authReducer from "../features/auth/authSlice";
import dataReducer from "../features/data/dataSlice";
import { authSaga } from "../features/auth/authSaga";
import { dataSaga } from "../features/data/dataSaga";
import { all, fork } from "redux-saga/effects";

function* rootSaga() { yield all([fork(authSaga), fork(dataSaga)]); }
const sagaMiddleware = createSagaMiddleware();
export const store = configureStore({
  reducer: { auth: authReducer, data: dataReducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: false }).concat(sagaMiddleware),
});
sagaMiddleware.run(rootSaga);
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
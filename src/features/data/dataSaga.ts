import { call, put, takeLatest, all } from "redux-saga/effects";
import type { SagaIterator } from "redux-saga";
import type { PayloadAction } from "@reduxjs/toolkit";
import { dataService } from "./dataService";
import {
  fetchDataRequest,
  fetchDataSuccess,
  createDataRequest,
  createDataSuccess,
  deleteDataRequest,
  deleteDataSuccess,
  paymentRequest,
  paymentSuccess,
  dataFailure,
} from "./dataSlice";
import type { ResourceName } from "../../types";

function* fetchData(a: PayloadAction<ResourceName>): SagaIterator {
  try {
    const rows: unknown[] = yield call(dataService.fetchAll, a.payload);
    yield put(fetchDataSuccess({ resource: a.payload, rows }));
  } catch (e) {
    yield put(
      dataFailure(e instanceof Error ? e.message : "Could not load records"),
    );
  }
}
function* createData(
  a: PayloadAction<{
    resource: ResourceName;
    payload: Record<string, unknown>;
  }>,
): SagaIterator {
  try {
    const row: unknown = yield call(
      dataService.create,
      a.payload.resource,
      a.payload.payload,
    );
    yield put(createDataSuccess({ resource: a.payload.resource, row }));
  } catch (e) {
    yield put(
      dataFailure(e instanceof Error ? e.message : "Could not save record"),
    );
  }
}
function* deleteData(
  a: PayloadAction<{ resource: ResourceName; id: string }>,
): SagaIterator {
  try {
    yield call(dataService.remove, a.payload.resource, a.payload.id);
    yield put(deleteDataSuccess(a.payload));
  } catch (e) {
    yield put(
      dataFailure(e instanceof Error ? e.message : "Could not delete record"),
    );
  }
}
function* payment(
  a: PayloadAction<{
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
): SagaIterator {
  try {
    if (a.payload.kind === "loan")
      yield call(
        dataService.recordLoanPayment,
        a.payload.payload as Parameters<
          typeof dataService.recordLoanPayment
        >[0],
      );
    else
      yield call(
        dataService.recordDebtPayment,
        a.payload.payload as Parameters<
          typeof dataService.recordDebtPayment
        >[0],
      );
    yield put(paymentSuccess());
    yield put(fetchDataRequest(a.payload.kind === "loan" ? "loans" : "debts"));
    yield put(fetchDataRequest("transactions"));
  } catch (e) {
    yield put(
      dataFailure(e instanceof Error ? e.message : "Could not record payment"),
    );
  }
}
export function* dataSaga(): SagaIterator {
  yield all([
    takeLatest(fetchDataRequest.type, fetchData),
    takeLatest(createDataRequest.type, createData),
    takeLatest(deleteDataRequest.type, deleteData),
    takeLatest(paymentRequest.type, payment),
  ]);
}

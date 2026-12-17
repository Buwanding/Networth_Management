import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Trash2, RefreshCw } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../hooks/reduxHooks";
import { createDataRequest, deleteDataRequest, fetchDataRequest, paymentRequest } from "../features/data/dataSlice";
import { selectData, selectDataError, selectDataLoading, selectDataSaving } from "../features/data/dataSelectors";
import type { Field } from "./ModalForm";
import ModalForm from "./ModalForm";
import type { ResourceName } from "../types";
import { money, shortDate } from "../utils/format";

type Column = { key: string; label: string; render?: (row: Record<string, unknown>) => string };
type Config = { resource: ResourceName; title: string; subtitle: string; fields: Field[]; columns: Column[]; payment?: "loan" | "debt"; description: string };
export default function ResourcePage({ config }: { config: Config }) {
  const dispatch = useAppDispatch();
  const data = useAppSelector(selectData);
  const error = useAppSelector(selectDataError);
  const loading = useAppSelector(selectDataLoading);
  const saving = useAppSelector(selectDataSaving);
  const rows = data[config.resource] as unknown as Record<string, unknown>[];
  const [modal, setModal] = useState(false);
  const [query, setQuery] = useState("");
  const [paymentTarget, setPaymentTarget] = useState<Record<string, unknown> | null>(null);
  useEffect(() => { dispatch(fetchDataRequest(config.resource)); }, [dispatch, config.resource]);
  const filtered = useMemo(() => rows.filter(row => Object.values(row).some(v => String(v ?? "").toLowerCase().includes(query.toLowerCase()))), [rows, query]);
  const submit = (values: Record<string,string>) => {
    const payload: Record<string,unknown> = {};
    for (const [k,v] of Object.entries(values)) payload[k] = ["balance","annual_interest_rate","current_value","principal","amount","tax_amount"].includes(k) ? Number(v) : v || null;
    dispatch(createDataRequest({ resource: config.resource, payload }));
    setModal(false);
  };
  const submitPayment = (values: Record<string,string>) => {
    if (!paymentTarget) return;
    const payload = { ...(config.payment === "loan" ? { loan_id: String(paymentTarget.id) } : { debt_id: String(paymentTarget.id) }), principal_paid: Number(values.principal_paid), interest_paid: Number(values.interest_paid), payment_date: values.payment_date, notes: values.notes };
    dispatch(paymentRequest({ kind: config.payment!, payload }));
    setPaymentTarget(null);
  };
  return <div className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-600">Manage finances</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{config.title}</h1><p className="mt-2 text-sm text-slate-500">{config.subtitle}</p></div><button onClick={() => setModal(true)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-700"><Plus size={17}/> Add {config.title.replace(/s$/,"").toLowerCase()}</button></div>
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-semibold text-slate-900">Your records</h2><p className="mt-1 text-xs text-slate-400">{config.description}</p></div><div className="flex gap-2"><div className="relative flex-1 sm:w-64"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search records…" className="field pl-9"/></div><button onClick={() => dispatch(fetchDataRequest(config.resource))} className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50" title="Refresh"><RefreshCw size={17}/></button></div></div>
      {error && <p className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {loading ? <div className="py-14 text-center text-sm text-slate-400">Loading records…</div> : filtered.length === 0 ? <div className="rounded-xl border border-dashed border-slate-200 py-14 text-center"><p className="font-semibold text-slate-700">Nothing here yet</p><p className="mt-1 text-sm text-slate-400">Add your first record to get started.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead><tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">{config.columns.map(c => <th key={c.key} className="px-3 py-3 font-semibold">{c.label}</th>)}<th className="px-3 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map(row => <tr key={String(row.id)} className="hover:bg-slate-50/80">{config.columns.map(c => <td key={c.key} className="px-3 py-4 font-medium text-slate-700">{c.render ? c.render(row) : String(row[c.key] ?? "—")}</td>)}<td className="px-3 py-4"><div className="flex justify-end gap-2">{config.payment && row.status === "active" && <button onClick={() => setPaymentTarget(row)} className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100">Record payment</button>}<button disabled={saving} onClick={() => { if (window.confirm("Delete this record? Related records may also be removed.")) dispatch(deleteDataRequest({resource:config.resource,id:String(row.id)})); }} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div>}
      <p className="mt-4 text-xs text-slate-400">{filtered.length} record{filtered.length === 1 ? "" : "s"} · {saving ? "Saving…" : "Changes sync with Supabase"}</p>
    </div>
    {modal && <ModalForm title={`Add ${config.title}`} fields={config.fields} onClose={() => setModal(false)} onSubmit={submit}/>}
    {paymentTarget && <ModalForm title={`Record payment · ${String(paymentTarget.borrower_name ?? paymentTarget.creditor_name)}`} fields={[{name:"principal_paid",label:"Principal paid (₱)",type:"number",required:true,defaultValue:"0"},{name:"interest_paid",label:"Interest paid (₱)",type:"number",required:true,defaultValue:"0"},{name:"payment_date",label:"Payment date",type:"date",required:true,defaultValue:new Date().toISOString().slice(0,10)},{name:"notes",label:"Notes"}]} onClose={() => setPaymentTarget(null)} onSubmit={submitPayment}/>}
  </div>;
}
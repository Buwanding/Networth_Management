import { useState, type FormEvent, type ReactNode } from "react";
import { X } from "lucide-react";
export type Field = { name: string; label: string; type?: string; required?: boolean; defaultValue?: string; options?: string[]; placeholder?: string };
export default function ModalForm({ title, fields, onClose, onSubmit, children }: { title: string; fields: Field[]; onClose: () => void; onSubmit: (values: Record<string, string>) => void; children?: ReactNode }) {
  const [values, setValues] = useState<Record<string,string>>(() => Object.fromEntries(fields.map(f => [f.name, f.defaultValue ?? ""])));
  const submit = (e: FormEvent) => { e.preventDefault(); onSubmit(values); };
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <form onSubmit={submit} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
      <div className="mb-6 flex items-center justify-between"><h2 className="text-xl font-bold text-slate-900">{title}</h2><button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={20}/></button></div>
      <div className="grid gap-4 sm:grid-cols-2">{fields.map(f => <label key={f.name} className="block text-sm font-medium text-slate-700">{f.label}{f.options ? <select required={f.required} value={values[f.name]} onChange={e => setValues(v => ({...v,[f.name]:e.target.value}))} className="field mt-1.5">{f.options.map(o => <option key={o} value={o}>{o}</option>)}</select> : <input required={f.required} type={f.type ?? "text"} step={f.type === "number" ? "0.01" : undefined} min={f.type === "number" ? "0" : undefined} placeholder={f.placeholder} value={values[f.name]} onChange={e => setValues(v => ({...v,[f.name]:e.target.value}))} className="field mt-1.5"/>}</label>)}</div>
      {children}
      <div className="mt-7 flex justify-end gap-3"><button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600">Cancel</button><button className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">Save record</button></div>
    </form>
  </div>;
}
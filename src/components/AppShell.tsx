import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Landmark, HandCoins, CreditCard, WalletCards, ArrowLeftRight, Menu, X, LogOut, CircleDollarSign, Gem } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../hooks/reduxHooks";
import { logoutRequest } from "../features/auth/authSlice";
import { selectUser } from "../features/auth/authSelectors";

const links = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/banks", label: "Bank accounts", icon: Landmark },
  { to: "/assets", label: "Other assets", icon: Gem },
  { to: "/loans", label: "Money lent", icon: HandCoins },
  { to: "/debts", label: "My debts", icon: CreditCard },
  { to: "/interest", label: "Bank interest", icon: CircleDollarSign },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
];
export default function AppShell() {
  const [open, setOpen] = useState(false);
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const navigate = useNavigate();
  const initials = (user?.email?.[0] ?? "U").toUpperCase();
  return <div className="min-h-screen bg-slate-50">
    {open && <button aria-label="Close menu" className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden" onClick={() => setOpen(false)}/>}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-slate-950 text-white transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex h-20 items-center justify-between border-b border-white/10 px-6"><div className="flex items-center gap-3"><span className="rounded-xl bg-emerald-500 p-2 text-slate-950"><WalletCards size={21}/></span><span className="text-xl font-bold tracking-tight">worthwise<span className="text-emerald-400">.</span></span></div><button className="lg:hidden" onClick={() => setOpen(false)}><X/></button></div>
      <div className="px-5 pt-8 text-[10px] font-bold uppercase tracking-[.2em] text-slate-500">Workspace</div>
      <nav className="mt-3 flex-1 space-y-1 px-3">{links.map(({to,label,icon:Icon}) => <NavLink key={to} end={to === "/"} to={to} onClick={() => setOpen(false)} className={({isActive}) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${isActive ? "bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-950/20" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}><Icon size={18}/>{label}</NavLink>)}</nav>
      <div className="border-t border-white/10 p-4"><div className="flex items-center gap-3 rounded-xl bg-white/5 p-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-slate-700 font-semibold">{initials}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{user?.email}</p><p className="mt-0.5 text-[10px] text-slate-500">Personal account</p></div><button title="Sign out" onClick={() => { dispatch(logoutRequest()); navigate("/login"); }} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"><LogOut size={17}/></button></div></div>
    </aside>
    <div className="lg:pl-72"><header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur md:px-8"><div className="flex items-center gap-3"><button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)}><Menu/></button><div><p className="text-sm font-semibold text-slate-900">Personal finance</p><p className="hidden text-xs text-slate-400 sm:block">Your complete financial picture</p></div></div><div className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500"/> PHP · Philippines</div></header><main className="mx-auto max-w-7xl p-5 md:p-8"><Outlet/></main></div>
  </div>;
}
import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../hooks/reduxHooks";
import { selectAuthenticated, selectAuthInitialized } from "../features/auth/authSelectors";
export default function ProtectedRoute() {
  const ready = useAppSelector(selectAuthInitialized);
  const authenticated = useAppSelector(selectAuthenticated);
  if (!ready) return <div className="grid min-h-screen place-items-center text-slate-500">Restoring your secure session…</div>;
  return authenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
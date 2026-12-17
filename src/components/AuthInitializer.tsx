import { useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useAppDispatch } from "../hooks/reduxHooks";
import { authResolved, initializeAuth } from "../features/auth/authSlice";

export default function AuthInitializer() {
  const dispatch = useAppDispatch();
  useEffect(() => {
    dispatch(initializeAuth());
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      dispatch(authResolved(session));
    });
    return () => subscription.unsubscribe();
  }, [dispatch]);
  return null;
}
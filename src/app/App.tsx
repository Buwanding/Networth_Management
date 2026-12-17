import { createBrowserRouter, RouterProvider } from "react-router-dom";
import AuthInitializer from "../components/AuthInitializer";
import AuthPage from "../components/AuthPage";
import AppShell from "../components/AppShell";
import ProtectedRoute from "../components/ProtectedRoute";
import Dashboard from "../pages/Dashboard";
import { Assets, Banks, Debts, Interest, Loans, Transactions } from "../pages/Resources";

const router = createBrowserRouter([
  { path: "/login", element: <AuthPage mode="login"/> },
  { path: "/register", element: <AuthPage mode="register"/> },
  { element: <ProtectedRoute/>, children: [{ element: <AppShell/>, children: [
    { index: true, element: <Dashboard/> },
    { path: "banks", element: <Banks/> },
    { path: "assets", element: <Assets/> },
    { path: "loans", element: <Loans/> },
    { path: "debts", element: <Debts/> },
    { path: "interest", element: <Interest/> },
    { path: "transactions", element: <Transactions/> },
  ]}]},
]);
export default function App() { return <><AuthInitializer/><RouterProvider router={router}/></>; }
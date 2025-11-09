import { type ReactNode } from "react";
import { useAuth } from "../context/AuthContext";

type Props = {
  children: ReactNode;
  title?: string;
};

const AppLayout = ({ children, title }: Props) => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-700">Agent Analyst</p>
          <div className="flex flex-col items-start gap-2 text-sm text-slate-600 sm:flex-row sm:items-center sm:gap-4">
            <span className="break-all">{user?.email}</span>
            <button
              onClick={logout}
              className="rounded-full border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-200"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-10">
        {title && <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>}
        {children}
      </main>
    </div>
  );
};

export default AppLayout;

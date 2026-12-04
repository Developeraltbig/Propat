import React from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Header({ onNavigate }) {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-[var(--border-color)] bg-[var(--bg-page)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/");
            }}
            className="text-lg font-bold text-[var(--text-primary)] no-underline"
          >
            ProPat
          </a>
          <span className="hidden sm:inline text-xs text-[var(--text-muted)]">
            Product intelligence &amp; claim mapping
          </span>
        </div>

        <nav className="flex items-center gap-4 text-xs">
          <a
            href="#workflow"
            onClick={() => onNavigate("/")}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] hidden md:inline"
          >
            The workflow
          </a>
          <a
            href="#date-scope"
            onClick={() => onNavigate("/")}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] hidden md:inline"
          >
            Date scope
          </a>

          <button
            type="button"
            onClick={() => onNavigate("/workspace")}
            className="pp-btn-primary px-3.5 py-1.5 rounded-md font-semibold cursor-pointer"
          >
            Open the tool &rarr;
          </button>

          {user && (
            <div className="flex items-center gap-2 pl-3 border-l border-[var(--border-color)]">
              <span className="hidden sm:inline text-[var(--text-muted)]">
                {user.name}
              </span>
              <button
                type="button"
                onClick={() => {
                  logout();
                  onNavigate("/workspace");
                }}
                className="px-3.5 py-1.5 rounded-md border border-[var(--border-color)] bg-white text-[var(--text-primary)] font-semibold hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

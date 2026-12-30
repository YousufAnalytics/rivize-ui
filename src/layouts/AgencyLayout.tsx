import React, { useState, useEffect } from "react";
import { NavLink, useNavigate, useParams, useLocation } from "react-router-dom";
import {
  FileCheck2,
  Users,
  Activity,
  UserCog,
  Layers,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useClients } from "../hooks/useClients";
import { formatSlugToTitle } from "../store/workspaceStorage";

interface AgencyLayoutProps {
  children: React.ReactNode;
  changesCount: number;
}

const SIDEBAR_STORAGE_KEY = "revise_sidebar_collapsed";

export default function AgencyLayout({
  children,
  changesCount,
}: AgencyLayoutProps) {
  const { agencySlug = "digisoc" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Pull session & server data from memory / React Query instead of localStorage
  const { agency, logout } = useAuth();
  const { data: clients = [] } = useClients(agencySlug);

  const displayName = agency?.name || formatSlugToTitle(agencySlug);
  const hasNoClients = clients.length === 0;

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, String(isCollapsed));
  }, [isCollapsed]);

  // Auto-close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout(); // Clears user, agency, and entire React Query cache
    navigate("/login");
  };

  const navItems = [
    {
      to: `/${agencySlug}`,
      label: "Assets",
      icon: FileCheck2,
      end: true,
      badge: changesCount > 0 ? changesCount : null,
      dot: false,
    },
    {
      to: `/${agencySlug}/clients`,
      label: "Clients",
      icon: Users,
      end: false,
      badge: hasNoClients ? null : clients.length,
      dot: hasNoClients,
    },
    {
      to: `/${agencySlug}/activity`,
      label: "Activity",
      icon: Activity,
      end: false,
      badge: null,
      dot: false,
    },
    {
      to: `/${agencySlug}/team`,
      label: "Team",
      icon: UserCog,
      end: false,
      badge: null,
      dot: false,
    },
  ];

  const renderNavContent = (collapsed: boolean) => (
    <>
      <div>
        {/* Brand Header */}
        <div
          className={`flex items-center ${
            collapsed ? "justify-center px-2" : "justify-between px-4"
          } pt-5 pb-4`}
        >
          {!collapsed && (
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xs">
                <Layers className="h-4 w-4" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900 truncate">
                Rivize
              </span>
            </div>
          )}

          {/* Desktop Collapse Button */}
          <button
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden md:flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200/80 bg-slate-50 text-slate-500 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>

          {/* Mobile Drawer Close Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="flex md:hidden h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Active Agency Workspace Card */}
        <div
          className={`mx-3 mb-5 rounded-xl border border-slate-200/80 bg-slate-50/80 ${
            collapsed ? "p-2 flex justify-center" : "p-3"
          }`}
          title={collapsed ? `Workspace: ${displayName}` : undefined}
        >
          {!collapsed && (
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Agency Workspace
            </p>
          )}
          <div className={`${collapsed ? "" : "mt-1"} flex items-center gap-2`}>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-indigo-600 text-xs font-bold text-white">
              {displayName.charAt(0).toUpperCase()}
            </div>
            {!collapsed && (
              <span className="text-sm font-semibold text-slate-900 truncate">
                {displayName}
              </span>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={
                  collapsed
                    ? item.dot
                      ? "Clients (Add your first client)"
                      : item.label
                    : undefined
                }
                className={({ isActive }) =>
                  `relative flex items-center ${
                    collapsed ? "justify-center px-2" : "justify-between px-3"
                  } rounded-xl py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>

                {/* Numeric Badge (expanded) */}
                {!collapsed && item.badge !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      item.label === "Assets"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}

                {/* Nudge Dot on Clients when 0 clients exist */}
                {!collapsed && item.dot && (
                  <span
                    title="Add your first client"
                    className="h-2.5 w-2.5 rounded-full bg-indigo-500 ring-4 ring-indigo-100"
                  />
                )}

                {/* Collapsed Dot Indicators */}
                {collapsed &&
                  item.badge !== null &&
                  item.label === "Assets" && (
                    <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white" />
                  )}
                {collapsed && item.dot && (
                  <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-indigo-500 ring-2 ring-white" />
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Controls */}
      <div className="border-t border-slate-100 p-3 space-y-1">
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? "Log out" : undefined}
          className={`flex w-full items-center ${
            collapsed ? "justify-center px-2" : "gap-2.5 px-3"
          } rounded-xl py-2 text-xs font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800 cursor-pointer`}
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          {!collapsed && <span className="truncate">Log out</span>}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col md:flex-row overflow-x-hidden">
      {/* Mobile Sticky Top Header */}
      <header className="sticky top-0 z-30 flex md:hidden h-14 items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur-xs px-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Menu className="h-5 w-5" />
            {(changesCount > 0 || hasNoClients) && (
              <span
                className={`absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full ring-2 ring-white ${
                  changesCount > 0 ? "bg-amber-500" : "bg-indigo-500"
                }`}
              />
            )}
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
              <Layers className="h-3.5 w-3.5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Rivize
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
            {displayName.charAt(0).toUpperCase()}
          </span>
          <span className="max-w-[110px] truncate text-xs font-semibold text-slate-800">
            {displayName}
          </span>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] bg-white h-full flex flex-col justify-between shadow-2xl">
            {renderNavContent(false)}
          </aside>
        </div>
      )}

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden md:flex ${
          isCollapsed ? "w-[72px]" : "w-64"
        } shrink-0 border-r border-slate-200 bg-white flex-col justify-between transition-all duration-200 ease-in-out`}
      >
        {renderNavContent(isCollapsed)}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 overflow-y-auto">{children}</main>
    </div>
  );
}

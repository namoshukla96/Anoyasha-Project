import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Menu,
  X,
  Search,
  Bell,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Percent,
  ShoppingBag,
  Calendar as CalendarIcon,
  Settings as SettingsIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Camera,
  MoreHorizontal,
} from "lucide-react";
import "./AdminDashboard.css";

/* ------------------------------------------------------------------
   DESIGN TOKENS
   Primary  : indigo-600  — actions, active states, primary data series
   Accent   : amber-500   — secondary data series, highlights
   Positive : emerald-500 — upward trend
   Negative : rose-500    — downward trend
   Neutrals : slate scale — surfaces, text, borders
   Type     : "Space Grotesk" for headings/data labels (display face),
              "Inter" for body copy (workhorse face)
------------------------------------------------------------------ */

/* ------------------------------------------------------------------
   PLACEHOLDER DATA
------------------------------------------------------------------ */

const METRICS = [
  {
    id: "revenue",
    label: "Total Revenue",
    value: "$84,230",
    delta: "+12.4%",
    trend: "up",
    icon: DollarSign,
    sub: "vs. last month",
  },
  {
    id: "users",
    label: "Active Users",
    value: "12,847",
    delta: "+8.2%",
    trend: "up",
    icon: Users,
    sub: "vs. last month",
  },
  {
    id: "conversion",
    label: "Conversion Rate",
    value: "3.42%",
    delta: "-1.1%",
    trend: "down",
    icon: Percent,
    sub: "vs. last month",
  },
  {
    id: "aov",
    label: "Avg. Order Value",
    value: "$164.90",
    delta: "+4.7%",
    trend: "up",
    icon: ShoppingBag,
    sub: "vs. last month",
  },
];

const REVENUE_TREND = [
  { month: "Jan", revenue: 42000, target: 40000 },
  { month: "Feb", revenue: 48500, target: 43000 },
  { month: "Mar", revenue: 45200, target: 46000 },
  { month: "Apr", revenue: 53100, target: 49000 },
  { month: "May", revenue: 58900, target: 52000 },
  { month: "Jun", revenue: 61200, target: 56000 },
  { month: "Jul", revenue: 84230, target: 60000 },
];

const TRAFFIC_SOURCES = [
  { name: "Organic Search", value: 4120, color: "#4f46e5" },
  { name: "Direct", value: 2670, color: "#f59e0b" },
  { name: "Social", value: 1840, color: "#10b981" },
  { name: "Referral", value: 1120, color: "#f43f5e" },
  { name: "Email", value: 640, color: "#0ea5e9" },
];

const TEAM_MEMBERS = [
  { id: 1, name: "Priya Sharma", role: "Product Designer", status: "active", img: 1 },
  { id: 2, name: "Rohan Mehta", role: "Frontend Engineer", status: "active", img: 12 },
  { id: 3, name: "Aisha Khan", role: "Backend Engineer", status: "away", img: 5 },
  { id: 4, name: "Daniel Osei", role: "Product Manager", status: "offline", img: 15 },
  { id: 5, name: "Wei Chen", role: "QA Engineer", status: "active", img: 33 },
  { id: 6, name: "Sofia Rossi", role: "Marketing Lead", status: "active", img: 47 },
  { id: 7, name: "Marcus Lee", role: "DevOps Engineer", status: "offline", img: 8 },
  { id: 8, name: "Neha Gupta", role: "Data Analyst", status: "away", img: 26 },
];

const NOTIFICATIONS = [
  {
    id: 1,
    icon: CheckCircle2,
    tone: "emerald",
    title: "Deployment succeeded",
    detail: "Production build v2.4.1 is live.",
    time: "5m ago",
  },
  {
    id: 2,
    icon: MessageSquare,
    tone: "indigo",
    title: "New comment from Priya",
    detail: '"Can we revisit the onboarding flow?"',
    time: "22m ago",
  },
  {
    id: 3,
    icon: AlertTriangle,
    tone: "amber",
    title: "Storage nearing limit",
    detail: "Workspace storage is at 92% capacity.",
    time: "1h ago",
  },
  {
    id: 4,
    icon: Mail,
    tone: "sky",
    title: "New client inquiry",
    detail: "Redwood Retail submitted a contact form.",
    time: "3h ago",
  },
  {
    id: 5,
    icon: Users,
    tone: "indigo",
    title: "Rohan joined Engineering",
    detail: "Say hi to the newest team member.",
    time: "1d ago",
  },
];

const CALENDAR_EVENTS = {
  14: [{ label: "Team standup", tone: "indigo" }],
  16: [{ label: "Design crit", tone: "amber" }],
  18: [{ label: "Product review", tone: "emerald" }],
  22: [{ label: "Client demo", tone: "rose" }],
  28: [{ label: "Sprint planning", tone: "indigo" }],
};

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "calendar", label: "Calendar", icon: CalendarIcon },
  { id: "team", label: "Team", icon: Users },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

const STATUS_STYLES = {
  active: { dot: "bg-emerald-500", label: "Active", text: "text-emerald-700", bg: "bg-emerald-50" },
  away: { dot: "bg-amber-500", label: "Away", text: "text-amber-700", bg: "bg-amber-50" },
  offline: { dot: "bg-slate-400", label: "Offline", text: "text-slate-500", bg: "bg-slate-100" },
};

const TONE_STYLES = {
  emerald: "bg-emerald-50 text-emerald-600",
  indigo: "bg-indigo-50 text-indigo-600",
  amber: "bg-amber-50 text-amber-600",
  sky: "bg-sky-50 text-sky-600",
  rose: "bg-rose-50 text-rose-600",
};

/* ------------------------------------------------------------------
   SMALL SHARED COMPONENTS
------------------------------------------------------------------ */

function Badge({ status }) {
  const s = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium font-body ${s.bg} ${s.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot} ${status === "active" ? "status-pulse" : ""}`} />
      {s.label}
    </span>
  );
}

function SectionCard({ title, action, children, className = "" }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-5 flex items-center justify-between gap-3">
          {title && <h2 className="font-display text-base font-semibold text-slate-900 sm:text-lg">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------
   SIDEBAR
------------------------------------------------------------------ */

function Sidebar({ activePage, setActivePage, open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="primary-navigation"
        aria-label="Primary"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-out lg:static lg:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 font-display text-sm font-bold text-white">
              N
            </div>
            <span className="font-display text-lg font-semibold text-slate-900">Nimbus</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4 font-body" aria-label="Sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActivePage(item.id);
                  onClose();
                }}
                aria-current={isActive ? "page" : undefined}
                className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors
                  ${isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-indigo-600" />
                )}
                <Icon className={`h-4.5 w-4.5 ${isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600"}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-rose-600"
          >
            <LogOut className="h-4.5 w-4.5 text-slate-400" />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}

/* ------------------------------------------------------------------
   HEADER
------------------------------------------------------------------ */

function Header({ onMenuClick, activePage }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [query, setQuery] = useState("");
  const notifRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const pageTitle = NAV_ITEMS.find((n) => n.id === activePage)?.label ?? "Dashboard";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
        aria-label="Open navigation menu"
        aria-controls="primary-navigation"
      >
        <Menu className="h-5 w-5" />
      </button>

      <h1 className="hidden font-display text-lg font-semibold text-slate-900 sm:block lg:w-40">
        {pageTitle}
      </h1>

      <div className="relative flex-1 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <label htmlFor="global-search" className="sr-only">
          Search
        </label>
        <input
          id="global-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects, people, files..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 font-body text-sm text-slate-700 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100"
            aria-label="View notifications"
            aria-haspopup="true"
            aria-expanded={notifOpen}
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 flex h-2 w-2 items-center justify-center rounded-full bg-rose-500 ring-2 ring-white" />
          </button>

          {notifOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-80 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-lg sm:w-96"
            >
              <div className="flex items-center justify-between px-3 py-2">
                <span className="font-display text-sm font-semibold text-slate-900">Notifications</span>
                <button type="button" className="font-body text-xs font-medium text-indigo-600 hover:underline">
                  Mark all as read
                </button>
              </div>
              <ul className="max-h-80 space-y-0.5 overflow-y-auto">
                {NOTIFICATIONS.map((n) => {
                  const Icon = n.icon;
                  return (
                    <li key={n.id}>
                      <button
                        type="button"
                        className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-slate-50"
                      >
                        <span className={`mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${TONE_STYLES[n.tone]}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-body text-sm font-medium text-slate-800">{n.title}</span>
                          <span className="block truncate font-body text-xs text-slate-500">{n.detail}</span>
                        </span>
                        <span className="flex-shrink-0 font-body text-xs text-slate-400">{n.time}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                className="mt-1 w-full rounded-xl px-3 py-2 text-center font-body text-sm font-medium text-indigo-600 hover:bg-indigo-50"
              >
                View all notifications
              </button>
            </div>
          )}
        </div>

        <div className="h-6 w-px bg-slate-200" />

        <button type="button" className="flex items-center gap-2 rounded-xl p-1 hover:bg-slate-100" aria-label="Open profile menu">
          <img src="https://i.pravatar.cc/80?img=68" alt="" className="h-8 w-8 rounded-full object-cover" />
          <span className="hidden font-body text-sm font-medium text-slate-700 sm:block">Alex Rivera</span>
          <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
        </button>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------
   FILTER BAR
------------------------------------------------------------------ */

function FilterBar() {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <FilterSelect label="Date range" options={["Last 7 days", "Last 30 days", "This quarter", "This year"]} defaultIndex={1} />
      <FilterSelect label="Category" options={["All categories", "Subscriptions", "One-time sales", "Add-ons"]} defaultIndex={0} />
      <FilterSelect label="Region" options={["All regions", "North America", "Europe", "Asia Pacific"]} defaultIndex={0} />
    </div>
  );
}

function FilterSelect({ label, options, defaultIndex = 0 }) {
  const [value, setValue] = useState(options[defaultIndex]);
  return (
    <div className="relative">
      <label className="sr-only">{label}</label>
      <select
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 font-body text-sm font-medium text-slate-700 hover:border-slate-300 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    </div>
  );
}

/* ------------------------------------------------------------------
   METRIC CARDS
------------------------------------------------------------------ */

function MetricCard({ metric }) {
  const Icon = metric.icon;
  const isUp = metric.trend === "up";
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Icon className="h-5 w-5" />
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 font-body text-xs font-semibold ${
            isUp ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
          }`}
        >
          {isUp ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
          {metric.delta}
        </span>
      </div>
      <p className="mt-4 font-display text-2xl font-bold text-slate-900 sm:text-[28px]">{metric.value}</p>
      <p className="mt-1 font-body text-sm text-slate-500">{metric.label}</p>
      <p className="mt-0.5 font-body text-xs text-slate-400">{metric.sub}</p>
    </div>
  );
}

/* ------------------------------------------------------------------
   CHARTS
------------------------------------------------------------------ */

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="font-body text-xs font-semibold text-slate-500">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="font-body text-sm font-medium text-slate-800">
          {p.name}: ${p.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
}

function RevenueLineChart() {
  return (
    <div className="h-72 w-full sm:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={REVENUE_TREND} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 12, fontFamily: "Inter" }} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#64748b", fontSize: 12, fontFamily: "Inter" }}
            tickFormatter={(v) => `$${v / 1000}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontFamily: "Inter", fontSize: 12, color: "#475569" }} iconType="circle" />
          <Line
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke="#4f46e5"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "#4f46e5" }}
            activeDot={{ r: 5 }}
          />
          <Line type="monotone" dataKey="target" name="Target" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 4" dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function TrafficDoughnutChart() {
  const total = TRAFFIC_SOURCES.reduce((sum, s) => sum + s.value, 0);
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
      <div className="relative h-56 w-56 flex-shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={TRAFFIC_SOURCES} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={2} stroke="none">
              {TRAFFIC_SOURCES.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${value.toLocaleString()} visits`, name]}
              contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontFamily: "Inter", fontSize: 13 }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-xl font-bold text-slate-900">{total.toLocaleString()}</span>
          <span className="font-body text-xs text-slate-500">Total visits</span>
        </div>
      </div>

      <ul className="w-full space-y-2.5">
        {TRAFFIC_SOURCES.map((s) => (
          <li key={s.name} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 font-body text-sm text-slate-600">
              <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
              {s.name}
            </span>
            <span className="font-body text-sm font-semibold text-slate-800">{Math.round((s.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------
   CALENDAR WIDGET
------------------------------------------------------------------ */

function CalendarWidget({ compact = false }) {
  const [monthOffset, setMonthOffset] = useState(0);
  const base = new Date(2026, 6, 1); // July 2026
  const viewDate = new Date(base.getFullYear(), base.getMonth() + monthOffset, 1);
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthLabel = viewDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = 14; // "today" placeholder within July 2026, matches CALENDAR_EVENTS

  const cells = [];
  for (let i = 0; i < firstDayIndex; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const isCurrentMonth = monthOffset === 0;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <span className="font-display text-sm font-semibold text-slate-900">{monthLabel}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMonthOffset((o) => o - 1)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMonthOffset((o) => o + 1)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={`${d}-${i}`} className="py-1 font-body text-xs font-medium text-slate-400">
            {d}
          </span>
        ))}
        {cells.map((day, idx) => {
          const events = isCurrentMonth && day ? CALENDAR_EVENTS[day] : undefined;
          const isToday = isCurrentMonth && day === today;
          return (
            <div key={idx} className="flex flex-col items-center gap-1 py-1">
              {day ? (
                <button
                  type="button"
                  className={`flex h-8 w-8 items-center justify-center rounded-full font-body text-sm transition-colors
                    ${isToday ? "bg-indigo-600 font-semibold text-white" : "text-slate-700 hover:bg-slate-100"}`}
                  aria-current={isToday ? "date" : undefined}
                  aria-label={events ? `${day}, has ${events.length} event(s)` : `${day}`}
                >
                  {day}
                </button>
              ) : (
                <span className="h-8 w-8" />
              )}
              {events && (
                <span className="flex gap-0.5">
                  {events.map((e, i) => (
                    <span key={i} className={`h-1 w-1 rounded-full bg-${e.tone}-500`} />
                  ))}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {isCurrentMonth && !compact && (
        <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
          <p className="font-body text-xs font-semibold uppercase tracking-wide text-slate-400">Upcoming</p>
          {Object.entries(CALENDAR_EVENTS).map(([day, events]) =>
            events.map((e, i) => (
              <div key={`${day}-${i}`} className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-slate-50">
                <span
                  className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-${e.tone}-50 font-display text-xs font-bold text-${e.tone}-600`}
                >
                  {day}
                </span>
                <span className="font-body text-sm text-slate-700">{e.label}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------
   TEAM MEMBERS
------------------------------------------------------------------ */

function TeamGrid({ compact = false }) {
  const members = compact ? TEAM_MEMBERS.slice(0, 4) : TEAM_MEMBERS;
  return (
    <div className={`grid gap-4 ${compact ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"}`}>
      {members.map((m) => (
        <div key={m.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <img src={`https://i.pravatar.cc/96?img=${m.img}`} alt="" className="h-11 w-11 flex-shrink-0 rounded-full object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-body text-sm font-semibold text-slate-900">{m.name}</p>
            <p className="truncate font-body text-xs text-slate-500">{m.role}</p>
          </div>
          <button type="button" className="rounded-md p-1 text-slate-400 hover:bg-slate-100" aria-label={`More actions for ${m.name}`}>
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

function TeamPage() {
  return (
    <div className="space-y-6">
      <SectionCard title="Team members" action={<span className="font-body text-sm text-slate-400">{TEAM_MEMBERS.length} people</span>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-left">
                <th scope="col" className="pb-3 pr-4 font-body text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Member
                </th>
                <th scope="col" className="pb-3 pr-4 font-body text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Role
                </th>
                <th scope="col" className="pb-3 pr-4 font-body text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Status
                </th>
                <th scope="col" className="pb-3 font-body text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {TEAM_MEMBERS.map((m) => (
                <tr key={m.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <img src={`https://i.pravatar.cc/96?img=${m.img}`} alt="" className="h-9 w-9 rounded-full object-cover" />
                      <span className="font-body text-sm font-medium text-slate-800">{m.name}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-body text-sm text-slate-600">{m.role}</td>
                  <td className="py-3 pr-4">
                    <Badge status={m.status} />
                  </td>
                  <td className="py-3 text-right">
                    <button type="button" className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100" aria-label={`More actions for ${m.name}`}>
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard title="Team, as cards">
        <TeamGrid />
      </SectionCard>
    </div>
  );
}

/* ------------------------------------------------------------------
   SETTINGS / PROFILE PAGE
------------------------------------------------------------------ */

function ToggleRow({ label, description, defaultChecked = false }) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="font-body text-sm font-medium text-slate-800">{label}</p>
        {description && <p className="font-body text-xs text-slate-500">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => setChecked((v) => !v)}
        className={`relative h-6 w-11 flex-shrink-0 rounded-full transition-colors ${checked ? "bg-indigo-600" : "bg-slate-200"}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

function SettingsPage() {
  const [saved, setSaved] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <SectionCard title="Profile photo" className="lg:col-span-1">
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            <img src="https://i.pravatar.cc/160?img=68" alt="Current profile photo" className="h-24 w-24 rounded-full object-cover" />
            <button
              type="button"
              className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white hover:bg-indigo-700"
              aria-label="Change profile photo"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-4 font-body text-sm font-semibold text-slate-800">Alex Rivera</p>
          <p className="font-body text-xs text-slate-500">Operations Admin</p>
          <button type="button" className="mt-4 w-full rounded-xl border border-slate-200 py-2 font-body text-sm font-medium text-slate-600 hover:bg-slate-50">
            Upload new photo
          </button>
          <p className="mt-2 font-body text-xs text-slate-400">JPG or PNG. 1MB max.</p>
        </div>
      </SectionCard>

      <SectionCard title="Account details" className="lg:col-span-2">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="full-name" className="mb-1.5 block font-body text-sm font-medium text-slate-700">
                Full name
              </label>
              <input
                id="full-name"
                type="text"
                defaultValue="Alex Rivera"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-body text-sm text-slate-700 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label htmlFor="email" className="mb-1.5 block font-body text-sm font-medium text-slate-700">
                Email address
              </label>
              <input
                id="email"
                type="email"
                defaultValue="alex.rivera@nimbus.io"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-body text-sm text-slate-700 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="role" className="mb-1.5 block font-body text-sm font-medium text-slate-700">
              Role
            </label>
            <input
              id="role"
              type="text"
              defaultValue="Operations Admin"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-body text-sm text-slate-700 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label htmlFor="bio" className="mb-1.5 block font-body text-sm font-medium text-slate-700">
              Bio
            </label>
            <textarea
              id="bio"
              rows={3}
              defaultValue="Keeps the dashboards honest and the standups short."
              className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 font-body text-sm text-slate-700 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="border-t border-slate-100 pt-2">
            <p className="mb-1 font-display text-sm font-semibold text-slate-900">Preferences</p>
            <ToggleRow label="Email notifications" description="Get a daily summary of account activity." defaultChecked />
            <ToggleRow label="Product updates" description="Occasional emails about new features." />
            <ToggleRow label="Two-factor authentication" description="Require a code at sign-in." defaultChecked />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 font-body text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              Save changes
            </button>
            <button type="button" className="rounded-xl px-4 py-2 font-body text-sm font-medium text-slate-500 hover:bg-slate-50">
              Cancel
            </button>
            {saved && <span className="font-body text-sm font-medium text-emerald-600">Saved.</span>}
          </div>
        </form>
      </SectionCard>
    </div>
  );
}

/* ------------------------------------------------------------------
   DASHBOARD PAGE (overview)
------------------------------------------------------------------ */

function DashboardPage() {
  return (
    <div className="space-y-6">
      <FilterBar />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {METRICS.map((m) => (
          <MetricCard key={m.id} metric={m} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <SectionCard title="Revenue over time" action={<span className="font-body text-xs text-slate-400">Jan – Jul 2026</span>} className="xl:col-span-2">
          <RevenueLineChart />
        </SectionCard>

        <SectionCard title="Traffic by source">
          <TrafficDoughnutChart />
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <SectionCard title="Team" action={<span className="font-body text-xs text-slate-400">{TEAM_MEMBERS.length} members</span>} className="xl:col-span-2">
          <TeamGrid compact />
        </SectionCard>

        <SectionCard title="Calendar">
          <CalendarWidget compact />
        </SectionCard>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
   CALENDAR PAGE
------------------------------------------------------------------ */

function CalendarPage() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <SectionCard title="Monthly view" className="lg:col-span-2">
        <CalendarWidget />
      </SectionCard>
      <SectionCard title="Notifications">
        <ul className="space-y-1">
          {NOTIFICATIONS.map((n) => {
            const Icon = n.icon;
            return (
              <li key={n.id} className="flex items-start gap-3 rounded-xl px-2 py-2.5 hover:bg-slate-50">
                <span className={`mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${TONE_STYLES[n.tone]}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-body text-sm font-medium text-slate-800">{n.title}</span>
                  <span className="block font-body text-xs text-slate-500">{n.detail}</span>
                </span>
                <span className="flex-shrink-0 font-body text-xs text-slate-400">{n.time}</span>
              </li>
            );
          })}
        </ul>
      </SectionCard>
    </div>
  );
}

/* ------------------------------------------------------------------
   ROOT DASHBOARD COMPONENT
------------------------------------------------------------------ */

export default function AdminDashboard() {
  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pageContent = useMemo(() => {
    switch (activePage) {
      case "calendar":
        return <CalendarPage />;
      case "team":
        return <TeamPage />;
      case "settings":
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  }, [activePage]);

  return (
    <div className="font-body min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar activePage={activePage} setActivePage={setActivePage} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header onMenuClick={() => setSidebarOpen(true)} activePage={activePage} />

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">{pageContent}</div>
          </main>
        </div>
      </div>
    </div>
  );
}

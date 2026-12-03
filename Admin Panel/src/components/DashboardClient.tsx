"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileEdit,
  Users,
  LogOut,
  Save,
  CheckCircle2,
  AlertCircle,
  Globe,
  EyeOff,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/auth";

interface LandingSection {
  id: number;
  section_key: string;
  title: string;
  subtitle: string | null;
  content: Record<string, unknown>;
  is_published: boolean;
  updated_at: string;
}

interface LandingLead {
  id: number;
  name: string;
  email: string;
  company: string | null;
  message: string | null;
  status: "new" | "contacted" | "qualified" | "archived";
  created_at: string;
}

type ActiveTab = "overview" | "sections" | "leads";

export default function DashboardClient({
  admin,
}: {
  admin: AdminSessionPayload;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [sections, setSections] = useState<LandingSection[]>([]);
  const [leads, setLeads] = useState<LandingLead[]>([]);
  const [selectedKey, setSelectedKey] = useState<string>("hero");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Editor state for selected section
  const [editTitle, setEditTitle] = useState("");
  const [editSubtitle, setEditSubtitle] = useState("");
  const [editContentJson, setEditContentJson] = useState("{}");
  const [editPublished, setEditPublished] = useState(true);

  async function fetchData() {
    setLoading(true);
    try {
      const [secRes, leadRes] = await Promise.all([
        fetch("/api/sections"),
        fetch("/api/leads"),
      ]);
      if (secRes.status === 401 || leadRes.status === 401) {
        router.push("/login");
        return;
      }
      const secData = await secRes.json();
      const leadData = await leadRes.json();
      if (secData.sections) {
        setSections(secData.sections);
        const current =
          secData.sections.find(
            (s: LandingSection) => s.section_key === selectedKey
          ) ?? secData.sections[0];
        if (current) {
          loadSectionIntoEditor(current);
        }
      }
      if (leadData.leads) {
        setLeads(leadData.leads);
      }
    } catch {
      showToast("error", "Failed to load data from PostgreSQL.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function loadSectionIntoEditor(section: LandingSection) {
    setSelectedKey(section.section_key);
    setEditTitle(section.title);
    setEditSubtitle(section.subtitle ?? "");
    setEditContentJson(JSON.stringify(section.content, null, 2));
    setEditPublished(section.is_published);
  }

  function showToast(type: "success" | "error", text: string) {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }

  async function handleSaveSection() {
    let parsedContent: Record<string, unknown>;
    try {
      parsedContent = JSON.parse(editContentJson);
    } catch {
      showToast("error", "Content JSON is invalid. Please fix syntax errors.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/sections", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section_key: selectedKey,
          title: editTitle,
          subtitle: editSubtitle,
          content: parsedContent,
          is_published: editPublished,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error ?? "Failed to save section.");
        return;
      }
      setSections((prev) =>
        prev.map((s) => (s.section_key === selectedKey ? data.section : s))
      );
      showToast("success", `Saved "${selectedKey}" section to PostgreSQL.`);
    } catch {
      showToast("error", "Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLeadStatusChange(
    id: number,
    status: LandingLead["status"]
  ) {
    try {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (res.ok && data.lead) {
        setLeads((prev) => prev.map((l) => (l.id === id ? data.lead : l)));
        showToast("success", "Lead status updated.");
      }
    } catch {
      showToast("error", "Failed to update lead status.");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const publishedCount = sections.filter((s) => s.is_published).length;
  const newLeadsCount = leads.filter((l) => l.status === "new").length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900/90 border-r border-slate-800 flex flex-col justify-between p-4 shrink-0">
        <div>
          <div className="flex items-center gap-3 px-2 py-3 mb-6">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white leading-tight">
                Hire Sense
              </p>
              <p className="text-[11px] text-slate-400">Admin Panel</p>
            </div>
          </div>

          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab("overview")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === "overview"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Overview
            </button>
            <button
              onClick={() => setActiveTab("sections")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === "sections"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <FileEdit className="w-4 h-4" />
              Landing Sections
            </button>
            <button
              onClick={() => setActiveTab("leads")}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === "leads"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <span className="flex items-center gap-3">
                <Users className="w-4 h-4" />
                Leads &amp; Demos
              </span>
              {newLeadsCount > 0 && (
                <span className="text-[11px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full">
                  {newLeadsCount}
                </span>
              )}
            </button>
          </nav>
        </div>

        <div className="border-t border-slate-800 pt-4 space-y-3">
          <div className="px-2">
            <p className="text-xs font-medium text-white truncate">
              {admin.name}
            </p>
            <p className="text-[11px] text-slate-400 truncate">{admin.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white capitalize">
              {activeTab === "overview"
                ? "Dashboard Overview"
                : activeTab === "sections"
                ? "Landing Page Sections"
                : "Leads & Demo Requests"}
            </h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Manage your Hire Sense landing page content backed by PostgreSQL.
            </p>
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-sm text-slate-300 transition cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        {/* Toast Notification */}
        {toast && (
          <div
            className={`mb-6 flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm ${
              toast.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-rose-500/10 border-rose-500/30 text-rose-300"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {sections.length > 0 && (
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
                <h2 className="text-base font-semibold text-white mb-4">
                  Quick Section Access
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {sections.map((sec) => (
                    <button
                      key={sec.section_key}
                      onClick={() => {
                        loadSectionIntoEditor(sec);
                        setActiveTab("sections");
                      }}
                      className="text-left p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/50 transition cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                          {sec.section_key}
                        </span>
                        {sec.is_published ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                            <Globe className="w-3 h-3" /> Live
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                            <EyeOff className="w-3 h-3" /> Draft
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-white truncate">
                        {sec.title}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Sections Editor Tab */}
        {activeTab === "sections" && (
          sections.length === 0 ? (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-sm">
              No landing page sections yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Section Selector */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-1.5 h-fit">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-2 pb-2">
                Page Sections
              </p>
              {sections.map((sec) => (
                <button
                  key={sec.section_key}
                  onClick={() => loadSectionIntoEditor(sec)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                    selectedKey === sec.section_key
                      ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/40"
                      : "text-slate-300 hover:bg-slate-800/60"
                  }`}
                >
                  <span className="capitalize">{sec.section_key}</span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      sec.is_published ? "bg-emerald-400" : "bg-slate-600"
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Section Form */}
            <div className="lg:col-span-3 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-semibold text-white capitalize">
                    Edit &ldquo;{selectedKey}&rdquo; Section
                  </h2>
                  <p className="text-xs text-slate-400">
                    Changes are saved directly to PostgreSQL.
                  </p>
                </div>
                <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editPublished}
                    onChange={(e) => setEditPublished(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600 rounded"
                  />
                  Published
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Section Title
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Subtitle / Description
                </label>
                <textarea
                  rows={2}
                  value={editSubtitle}
                  onChange={(e) => setEditSubtitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Structured Content (JSONB)
                </label>
                <textarea
                  rows={12}
                  value={editContentJson}
                  onChange={(e) => setEditContentJson(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono text-emerald-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleSaveSection}
                  disabled={saving}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
          )
        )}

        {/* Leads Tab */}
        {activeTab === "leads" && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
            {leads.length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-sm">
                No leads or demo requests yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-950/60 border-b border-slate-800 text-xs uppercase text-slate-400">
                    <tr>
                      <th className="px-5 py-3.5">Name</th>
                      <th className="px-5 py-3.5">Email</th>
                      <th className="px-5 py-3.5">Company</th>
                      <th className="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {leads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-800/30">
                        <td className="px-5 py-3.5 font-medium text-white">
                          {lead.name}
                        </td>
                        <td className="px-5 py-3.5 text-slate-300">
                          {lead.email}
                        </td>
                        <td className="px-5 py-3.5 text-slate-400">
                          {lead.company ?? "—"}
                        </td>
                        <td className="px-5 py-3.5">
                          <select
                            value={lead.status}
                            onChange={(e) =>
                              handleLeadStatusChange(
                                lead.id,
                                e.target.value as LandingLead["status"]
                              )
                            }
                            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="qualified">Qualified</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

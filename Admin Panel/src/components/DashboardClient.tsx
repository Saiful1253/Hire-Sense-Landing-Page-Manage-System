"use client";

import { useEffect, useMemo, useState } from "react";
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
  Plus,
  Trash2,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/backend";
import { BACKEND_URL } from "@/lib/backend";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface LandingSection {
  id: number;
  section_key: string;
  title: string;
  subtitle: string | null;
  content: Record<string, any>;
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

function isObj(v: any): v is Record<string, any> {
  return v && typeof v === "object" && !Array.isArray(v);
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label>{label}</Label>{children}</div>;
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const safe = /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#4f46e5";
  return (
    <Field label={label}>
      <div className="flex items-center gap-2">
        <input type="color" value={safe} onChange={(e) => onChange(e.target.value)} className="h-10 w-12 rounded-md border border-input bg-background p-1 cursor-pointer" />
        <Input value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
    </Field>
  );
}

export default function DashboardClient({ admin }: { admin: AdminSessionPayload }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [sections, setSections] = useState<LandingSection[]>([]);
  const [leads, setLeads] = useState<LandingLead[]>([]);
  const [selectedKey, setSelectedKey] = useState<string>("theme");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [editTitle, setEditTitle] = useState("");
  const [editSubtitle, setEditSubtitle] = useState("");
  const [editContentJson, setEditContentJson] = useState("{}");
  const [editPublished, setEditPublished] = useState(true);
  const [contentObj, setContentObj] = useState<Record<string, any>>({});

  function showToast(type: "success" | "error", text: string) {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }
  function syncContent(next: Record<string, any>) { setContentObj(next); setEditContentJson(JSON.stringify(next, null, 2)); }
  function loadSectionIntoEditor(section: LandingSection) {
    setSelectedKey(section.section_key);
    setEditTitle(section.title);
    setEditSubtitle(section.subtitle ?? "");
    const c = isObj(section.content) ? section.content : {};
    setContentObj(c); setEditContentJson(JSON.stringify(c, null, 2)); setEditPublished(section.is_published);
  }

  async function fetchData() {
    setLoading(true);
    try {
      const [secRes, leadRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/sections`, { credentials: "include" }),
        fetch(`${BACKEND_URL}/api/leads`, { credentials: "include" }),
      ]);
      if (secRes.status === 401 || leadRes.status === 401) { router.push("/login"); return; }
      const secData = await secRes.json();
      const leadData = await leadRes.json();
      if (secData.sections) {
        setSections(secData.sections);
        const current = secData.sections.find((s: LandingSection) => s.section_key === selectedKey) ?? secData.sections[0];
        if (current) loadSectionIntoEditor(current);
      }
      if (leadData.leads) setLeads(leadData.leads);
    } catch { showToast("error", "Failed to load data from backend/PostgreSQL."); }
    finally { setLoading(false); }
  }

  useEffect(() => { fetchData(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  useEffect(() => { try { const p = JSON.parse(editContentJson); if (isObj(p)) setContentObj(p); } catch {} }, [editContentJson]);

  async function handleSaveSection() {
    let parsedContent: Record<string, unknown>;
    try { parsedContent = JSON.parse(editContentJson); } catch { showToast("error", "Content JSON is invalid. Please fix syntax errors."); return; }
    setSaving(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/sections`, { credentials: "include", method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ section_key: selectedKey, title: editTitle, subtitle: editSubtitle, content: parsedContent, is_published: editPublished }) });
      const data = await res.json();
      if (!res.ok) { showToast("error", data.error ?? "Failed to save section."); return; }
      setSections((prev) => prev.map((s) => (s.section_key === selectedKey ? data.section : s)));
      showToast("success", `Saved "${selectedKey}" section.`);
    } catch { showToast("error", "Network error while saving."); } finally { setSaving(false); }
  }

  async function handleLeadStatusChange(id: number, status: LandingLead["status"]) {
    try {
      const res = await fetch(`${BACKEND_URL}/api/leads`, { credentials: "include", method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
      const data = await res.json();
      if (res.ok && data.lead) { setLeads((prev) => prev.map((l) => (l.id === id ? data.lead : l))); showToast("success", "Lead status updated."); }
    } catch { showToast("error", "Failed to update lead status."); }
  }

  async function handleLogout() {
    await fetch(`${BACKEND_URL}/api/auth/logout`, { method: "POST", credentials: "include" });
    router.push("/login"); router.refresh();
  }

  const newLeadsCount = leads.filter((l) => l.status === "new").length;
  function setField(key: string, value: any) { syncContent({ ...contentObj, [key]: value }); }
  function setArrayItem(arrKey: string, index: number, patch: Record<string, any>) { const arr = Array.isArray(contentObj[arrKey]) ? [...contentObj[arrKey]] : []; arr[index] = { ...(arr[index] ?? {}), ...patch }; setField(arrKey, arr); }
  function addArrayItem(arrKey: string, template: Record<string, any>) { const arr = Array.isArray(contentObj[arrKey]) ? [...contentObj[arrKey]] : []; arr.push(template); setField(arrKey, arr); }
  function removeArrayItem(arrKey: string, index: number) { const arr = Array.isArray(contentObj[arrKey]) ? [...contentObj[arrKey]] : []; arr.splice(index, 1); setField(arrKey, arr); }

  const contentEditor = useMemo(() => {
    if (selectedKey === "theme") {
      const t = contentObj || {};
      const keys: Array<[string, string]> = [["primaryColor","Primary Color"],["accentColor","Accent Color"],["backgroundColor","Background Color"],["surfaceColor","Surface/Card Color"],["textColor","Text Color"],["mutedTextColor","Muted Text Color"],["navTextColor","Nav Text Color"],["heroGradientFrom","Hero Gradient From"],["heroGradientTo","Hero Gradient To"]];
      return (
        <div className="space-y-5">
          <p className="text-xs text-muted-foreground">These colors/styles apply to the whole client landing page.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{keys.map(([k,label]) => <ColorField key={k} label={label} value={String(t[k] ?? "")} onChange={(v) => setField(k, v)} />)}</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Button Radius (e.g. 9999px, 10px)"><Input value={String(t.buttonRadius ?? "")} onChange={(e)=>setField("buttonRadius", e.target.value)} /></Field>
            <Field label="Card Radius (e.g. 16px)"><Input value={String(t.cardRadius ?? "")} onChange={(e)=>setField("cardRadius", e.target.value)} /></Field>
          </div>
          <Field label="Font Family"><Input value={String(t.fontFamily ?? "")} onChange={(e)=>setField("fontFamily", e.target.value)} /></Field>
        </div>
      );
    }
    if (selectedKey === "hero") {
      const c = contentObj || {}; const stats = Array.isArray(c.stats) ? c.stats : [];
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Badge Text"><Input value={String(c.badge ?? "")} onChange={(e)=>setField("badge", e.target.value)} /></Field>
            <Field label="Hero Image URL"><Input value={String(c.heroImageUrl ?? "")} onChange={(e)=>setField("heroImageUrl", e.target.value)} /></Field>
            <Field label="Primary Button Text"><Input value={String(c.ctaPrimary ?? "")} onChange={(e)=>setField("ctaPrimary", e.target.value)} /></Field>
            <Field label="Primary Button Link"><Input value={String(c.ctaPrimaryHref ?? "")} onChange={(e)=>setField("ctaPrimaryHref", e.target.value)} /></Field>
            <Field label="Secondary Button Text"><Input value={String(c.ctaSecondary ?? "")} onChange={(e)=>setField("ctaSecondary", e.target.value)} /></Field>
            <Field label="Secondary Button Link"><Input value={String(c.ctaSecondaryHref ?? "")} onChange={(e)=>setField("ctaSecondaryHref", e.target.value)} /></Field>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2"><Label>Stats</Label><Button type="button" variant="ghost" size="sm" onClick={()=>addArrayItem("stats",{label:"New Stat", value:"0"})}><Plus className="w-3 h-3"/>Add stat</Button></div>
            <div className="space-y-2">{stats.map((s:any,i:number)=>(
              <Card key={i} className="bg-muted/20"><CardContent className="p-3 grid grid-cols-[1fr_1fr_auto] gap-2 items-end">
                <Field label={`Value ${i+1}`}><Input value={String(s?.value ?? "")} onChange={(e)=>setArrayItem("stats",i,{value:e.target.value})} /></Field>
                <Field label={`Label ${i+1}`}><Input value={String(s?.label ?? "")} onChange={(e)=>setArrayItem("stats",i,{label:e.target.value})} /></Field>
                <Button type="button" variant="outline" size="icon" onClick={()=>removeArrayItem("stats",i)} className="text-destructive"><Trash2 className="w-4 h-4"/></Button>
              </CardContent></Card>
            ))}</div>
          </div>
        </div>
      );
    }
    if (selectedKey === "features") {
      const items = Array.isArray(contentObj.items) ? contentObj.items : [];
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between"><Label>Feature Items</Label><Button type="button" variant="ghost" size="sm" onClick={()=>addArrayItem("items",{title:"New Feature", description:"Description", icon:"Sparkles"})}><Plus className="w-3 h-3"/>Add feature</Button></div>
          {items.map((it:any,i:number)=>(
            <Card key={i} className="bg-muted/20"><CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Feature {i+1}</span><Button type="button" variant="ghost" size="sm" onClick={()=>removeArrayItem("items",i)} className="text-destructive hover:text-destructive"><Trash2 className="w-3 h-3"/>Remove</Button></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Field label="Title"><Input value={String(it?.title ?? "")} onChange={(e)=>setArrayItem("items",i,{title:e.target.value})} /></Field>
                <Field label="Icon (Brain, Briefcase, Users, BarChart3, Sparkles)"><Input value={String(it?.icon ?? "")} onChange={(e)=>setArrayItem("items",i,{icon:e.target.value})} /></Field>
              </div>
              <Field label="Description"><Textarea value={String(it?.description ?? "")} onChange={(e)=>setArrayItem("items",i,{description:e.target.value})} rows={2} /></Field>
            </CardContent></Card>
          ))}
        </div>
      );
    }
    if (selectedKey === "pricing") {
      const plans = Array.isArray(contentObj.plans) ? contentObj.plans : [];
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between"><Label>Pricing Plans</Label><Button type="button" variant="ghost" size="sm" onClick={()=>addArrayItem("plans",{name:"New Plan", monthlyPrice:0, yearlyPrice:0, description:"", features:["Feature"], highlighted:false, cta:"Get Started"})}><Plus className="w-3 h-3"/>Add plan</Button></div>
          {plans.map((p:any,i:number)=>(
            <Card key={i} className="bg-muted/20"><CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Plan {i+1}</span><Button type="button" variant="ghost" size="sm" onClick={()=>removeArrayItem("plans",i)} className="text-destructive hover:text-destructive"><Trash2 className="w-3 h-3"/>Remove</Button></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Field label="Plan Name"><Input value={String(p?.name ?? "")} onChange={(e)=>setArrayItem("plans",i,{name:e.target.value})} /></Field>
                <Field label="Button Text"><Input value={String(p?.cta ?? "")} onChange={(e)=>setArrayItem("plans",i,{cta:e.target.value})} /></Field>
                <Field label="Monthly Price (number)"><Input value={String(p?.monthlyPrice ?? "")} onChange={(e)=>setArrayItem("plans",i,{monthlyPrice: e.target.value===""?"":Number(e.target.value)})} /></Field>
                <Field label="Yearly Price (number)"><Input value={String(p?.yearlyPrice ?? "")} onChange={(e)=>setArrayItem("plans",i,{yearlyPrice: e.target.value===""?"":Number(e.target.value)})} /></Field>
              </div>
              <Field label="Description"><Input value={String(p?.description ?? "")} onChange={(e)=>setArrayItem("plans",i,{description:e.target.value})} /></Field>
              <Field label="Features (one per line)"><Textarea rows={4} value={Array.isArray(p?.features)?p.features.join("\n"):""} onChange={(e)=>setArrayItem("plans",i,{features:e.target.value.split("\n").map(s=>s.trim()).filter(Boolean)})} /></Field>
              <div className="flex items-center gap-2"><Switch checked={!!p?.highlighted} onCheckedChange={(v)=>setArrayItem("plans",i,{highlighted:v})} /><Label>Highlighted plan</Label></div>
            </CardContent></Card>
          ))}
        </div>
      );
    }
    if (selectedKey === "testimonials") {
      const items = Array.isArray(contentObj.items) ? contentObj.items : [];
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between"><Label>Testimonials</Label><Button type="button" variant="ghost" size="sm" onClick={()=>addArrayItem("items",{quote:"New testimonial", author:"Name", role:"Role", avatar:""})}><Plus className="w-3 h-3"/>Add testimonial</Button></div>
          {items.map((t:any,i:number)=>(
            <Card key={i} className="bg-muted/20"><CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Testimonial {i+1}</span><Button type="button" variant="ghost" size="sm" onClick={()=>removeArrayItem("items",i)} className="text-destructive hover:text-destructive"><Trash2 className="w-3 h-3"/>Remove</Button></div>
              <Field label="Quote"><Textarea rows={2} value={String(t?.quote ?? "")} onChange={(e)=>setArrayItem("items",i,{quote:e.target.value})} /></Field>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Field label="Author"><Input value={String(t?.author ?? "")} onChange={(e)=>setArrayItem("items",i,{author:e.target.value})} /></Field>
                <Field label="Role"><Input value={String(t?.role ?? "")} onChange={(e)=>setArrayItem("items",i,{role:e.target.value})} /></Field>
              </div>
              <Field label="Avatar URL"><Input value={String(t?.avatar ?? "")} onChange={(e)=>setArrayItem("items",i,{avatar:e.target.value})} /></Field>
            </CardContent></Card>
          ))}
        </div>
      );
    }
    if (selectedKey === "faq") {
      const items = Array.isArray(contentObj.items) ? contentObj.items : [];
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between"><Label>FAQ Items</Label><Button type="button" variant="ghost" size="sm" onClick={()=>addArrayItem("items",{q:"New question", a:"Answer"})}><Plus className="w-3 h-3"/>Add FAQ</Button></div>
          {items.map((it:any,i:number)=>(
            <Card key={i} className="bg-muted/20"><CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">FAQ {i+1}</span><Button type="button" variant="ghost" size="sm" onClick={()=>removeArrayItem("items",i)} className="text-destructive hover:text-destructive"><Trash2 className="w-3 h-3"/>Remove</Button></div>
              <Field label="Question"><Input value={String(it?.q ?? "")} onChange={(e)=>setArrayItem("items",i,{q:e.target.value})} /></Field>
              <Field label="Answer"><Textarea rows={2} value={String(it?.a ?? "")} onChange={(e)=>setArrayItem("items",i,{a:e.target.value})} /></Field>
            </CardContent></Card>
          ))}
        </div>
      );
    }
    if (selectedKey === "contact") {
      const c = contentObj || {};
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Email"><Input value={String(c.email ?? "")} onChange={(e)=>setField("email", e.target.value)} /></Field>
          <Field label="Phone"><Input value={String(c.phone ?? "")} onChange={(e)=>setField("phone", e.target.value)} /></Field>
          <Field label="Address"><Input value={String(c.address ?? "")} onChange={(e)=>setField("address", e.target.value)} /></Field>
          <Field label="Form Button Text"><Input value={String(c.cta ?? "")} onChange={(e)=>setField("cta", e.target.value)} /></Field>
        </div>
      );
    }
    if (selectedKey === "footer") {
      const c = contentObj || {}; const social = isObj(c.social) ? c.social : {};
      return (
        <div className="space-y-4">
          <Field label="Tagline"><Input value={String(c.tagline ?? "")} onChange={(e)=>setField("tagline", e.target.value)} /></Field>
          <Field label="Copyright Text"><Input value={String(c.copyright ?? "")} onChange={(e)=>setField("copyright", e.target.value)} /></Field>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Twitter URL"><Input value={String(social.twitter ?? "")} onChange={(e)=>setField("social", { ...social, twitter: e.target.value })} /></Field>
            <Field label="LinkedIn URL"><Input value={String(social.linkedin ?? "")} onChange={(e)=>setField("social", { ...social, linkedin: e.target.value })} /></Field>
          </div>
        </div>
      );
    }
    return <p className="text-sm text-muted-foreground">No visual editor for this section. Use the JSON editor below.</p>;
  }, [selectedKey, contentObj]);
  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <aside className="w-64 border-r bg-card/60 backdrop-blur flex flex-col justify-between p-4 shrink-0">
        <div>
          <div className="flex items-center gap-3 px-2 py-3 mb-6">
            <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight">Hire Sense</p>
              <p className="text-[11px] text-muted-foreground">Admin Panel</p>
            </div>
          </div>
          <nav className="space-y-1">
            <Button variant={activeTab === "overview" ? "default" : "ghost"} className="w-full justify-start" onClick={() => setActiveTab("overview")}><LayoutDashboard className="w-4 h-4" /> Overview</Button>
            <Button variant={activeTab === "sections" ? "default" : "ghost"} className="w-full justify-start" onClick={() => setActiveTab("sections")}><FileEdit className="w-4 h-4" /> Landing Sections</Button>
            <Button variant={activeTab === "leads" ? "default" : "ghost"} className="w-full justify-between" onClick={() => setActiveTab("leads")}>
              <span className="flex items-center gap-2"><Users className="w-4 h-4" /> Leads &amp; Demos</span>
              {newLeadsCount > 0 && <Badge variant="success">{newLeadsCount}</Badge>}
            </Button>
          </nav>
        </div>
        <div className="border-t pt-4 space-y-3">
          <div className="px-2">
            <p className="text-xs font-medium truncate">{admin.name}</p>
            <p className="text-[11px] text-muted-foreground truncate">{admin.email}</p>
          </div>
          <Button variant="ghost" className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={handleLogout}>
            <LogOut className="w-4 h-4" /> Sign Out
          </Button>
        </div>
      </aside>

      <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
        <div className="flex items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {activeTab === "overview" ? "Dashboard Overview" : activeTab === "sections" ? "Landing Page Sections" : "Leads & Demo Requests"}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Edit client landing page text, colors, and style. Changes save to PostgreSQL and show on the client site.</p>
          </div>
          <Button variant="outline" onClick={fetchData} disabled={loading}><RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh</Button>
        </div>

        {toast && (
          <div className={`mb-6 flex items-center gap-2.5 px-4 py-3 rounded-lg border text-sm ${toast.type === "success" ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300" : "bg-red-500/10 border-red-500/30 text-red-300"}`}>
            {toast.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{toast.text}</span>
          </div>
        )}

        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card><CardHeader className="pb-2"><CardDescription>Sections</CardDescription><CardTitle className="text-3xl">{sections.length}</CardTitle></CardHeader></Card>
              <Card><CardHeader className="pb-2"><CardDescription>Published</CardDescription><CardTitle className="text-3xl">{sections.filter(s=>s.is_published).length}</CardTitle></CardHeader></Card>
              <Card><CardHeader className="pb-2"><CardDescription>New Leads</CardDescription><CardTitle className="text-3xl">{newLeadsCount}</CardTitle></CardHeader></Card>
            </div>
            <Card>
              <CardHeader><CardTitle>Quick Section Access</CardTitle><CardDescription>Jump into a section and edit content or style.</CardDescription></CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {sections.map((sec) => (
                    <button key={sec.section_key} onClick={() => { loadSectionIntoEditor(sec); setActiveTab("sections"); }} className="text-left p-4 rounded-xl border bg-background/40 hover:bg-accent/40 hover:border-primary/40 transition cursor-pointer">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-semibold uppercase tracking-wider text-primary">{sec.section_key}</span>
                        {sec.is_published ? <Badge variant="success" className="gap-1"><Globe className="w-3 h-3" /> Live</Badge> : <Badge variant="muted" className="gap-1"><EyeOff className="w-3 h-3" /> Draft</Badge>}
                      </div>
                      <p className="text-sm font-medium truncate">{sec.title}</p>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "sections" && (
          sections.length === 0 ? (
            <Card><CardContent className="p-12 text-center text-muted-foreground text-sm">No landing page sections yet.</CardContent></Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <Card className="h-fit">
                <CardHeader className="pb-3"><CardTitle className="text-base">Page Sections</CardTitle><CardDescription>Select a section to edit</CardDescription></CardHeader>
                <CardContent className="space-y-1.5">
                  {sections.map((sec) => (
                    <Button key={sec.section_key} variant={selectedKey === sec.section_key ? "secondary" : "ghost"} className="w-full justify-between" onClick={() => loadSectionIntoEditor(sec)}>
                      <span className="capitalize">{sec.section_key}</span>
                      <span className={`w-2 h-2 rounded-full ${sec.is_published ? "bg-emerald-400" : "bg-slate-600"}`} />
                    </Button>
                  ))}
                </CardContent>
              </Card>

              <Card className="lg:col-span-3">
                <CardHeader className="border-b pb-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-lg capitalize">Edit &ldquo;{selectedKey}&rdquo; Section</CardTitle>
                      <CardDescription>Changes save to PostgreSQL and appear on the client landing page.</CardDescription>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <Switch checked={editPublished} onCheckedChange={setEditPublished} id="published" />
                      <Label htmlFor="published">Published</Label>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Section Title"><Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} /></Field>
                  </div>
                  <Field label="Subtitle / Description"><Textarea rows={2} value={editSubtitle} onChange={(e) => setEditSubtitle(e.target.value)} /></Field>

                  <Card className="bg-muted/20">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Visual Editor (Text / Colors / Style)</CardTitle>
                      <CardDescription>Edits also sync to JSON below.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">{contentEditor}</CardContent>
                  </Card>

                  <details className="border rounded-xl bg-muted/10">
                    <summary className="px-4 py-3 text-sm cursor-pointer select-none text-muted-foreground hover:text-foreground">Advanced: Raw JSON (content)</summary>
                    <div className="p-4 pt-0">
                      <Textarea rows={14} value={editContentJson} onChange={(e) => setEditContentJson(e.target.value)} className="font-mono text-xs text-emerald-300" />
                    </div>
                  </details>

                  <Separator />
                  <div className="flex justify-end">
                    <Button onClick={handleSaveSection} disabled={saving}><Save className="w-4 h-4" /> {saving ? "Saving..." : "Save Changes"}</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )
        )}

        {activeTab === "leads" && (
          <Card>
            <CardHeader><CardTitle>Leads &amp; Demo Requests</CardTitle><CardDescription>Submissions from the client landing page contact form.</CardDescription></CardHeader>
            <CardContent>
              {leads.length === 0 ? (
                <div className="p-10 text-center text-muted-foreground text-sm">No leads or demo requests yet.</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leads.map((lead) => (
                      <TableRow key={lead.id}>
                        <TableCell className="font-medium">{lead.name}</TableCell>
                        <TableCell className="text-muted-foreground">{lead.email}</TableCell>
                        <TableCell className="text-muted-foreground">{lead.company ?? "-"}</TableCell>
                        <TableCell>
                          <Select value={lead.status} onValueChange={(v) => handleLeadStatusChange(lead.id, v as LandingLead["status"])}>
                            <SelectTrigger className="w-[150px] h-9"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="new">New</SelectItem>
                              <SelectItem value="contacted">Contacted</SelectItem>
                              <SelectItem value="qualified">Qualified</SelectItem>
                              <SelectItem value="archived">Archived</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}

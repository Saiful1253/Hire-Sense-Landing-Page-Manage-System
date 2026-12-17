"use client";

import { useState, useEffect, useRef, FormEvent } from "react";
import {
  Sparkles,
  ArrowRight,
  Zap,
  X,
  Sun,
  Moon,
  LayoutDashboard,
  Users,
  Briefcase,
  BarChart3,
  Settings,
  Check,
  ChevronDown,
  Cpu,
  FileText,
  Scale,
  Puzzle,
  UserPlus,
  Brain,
  CheckCircle2,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Star,
  Mail,
  MapPin,
  Clock,
  Send,
} from "lucide-react";
import Snow3D from "@/components/Snow3D";
import { Lottie } from "lottie-react";
import businessHeroAnim from "@/data/business-hero.json";
import lookingEmojiAnim from "@/data/looking-emoji.json";

function CompanyLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" className={className} fill="none">
      {/* Tilted purple orbit ring */}
      <ellipse
        cx="22"
        cy="22"
        rx="16"
        ry="10"
        transform="rotate(-32 22 22)"
        stroke="#8b5cf6"
        strokeWidth="2.4"
      />
      {/* Bold indigo H */}
      <path
        d="M15.5 12.5V31.5M28.5 12.5V31.5M15.5 22H28.5"
        stroke="#4f46e5"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Yellow sparkle (+) top-right */}
      <path
        d="M34 6V12M31 9H37"
        stroke="#fde047"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Yellow orbit dot bottom-left */}
      <circle cx="10.5" cy="30.5" r="2.6" fill="#fde047" />
    </svg>
  );
}

export default function LandingPage() {
  const [activeNav, setActiveNav] = useState<
    "home" | "features" | "pricing" | "faq" | "contact"
  >("home");
  const [scrolled, setScrolled] = useState(false);
  const [yearly, setYearly] = useState(false);
  const [lightTheme, setLightTheme] = useState(true);
  const [peekingCardIdx, setPeekingCardIdx] = useState(0);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [modalOpen, setModalOpen] = useState(false);

  // Inline Contact Form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactCompany, setContactCompany] = useState("");
  const [contactTopic, setContactTopic] = useState("Book a Live Demo");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSending, setContactSending] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  useEffect(() => {
    const maxCards = yearly ? 2 : 4;
    const timer = setInterval(() => {
      setPeekingCardIdx((prev) => {
        let next = Math.floor(Math.random() * maxCards);
        if (next === prev) {
          next = (prev + 1) % maxCards;
        }
        return next;
      });
    }, 2600);
    return () => clearInterval(timer);
  }, [yearly]);
  const isClickScrollingRef = useRef(false);
  const clickScrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  function handleNavClick(
    id: "home" | "features" | "pricing" | "faq" | "contact"
  ) {
    setActiveNav(id);
    isClickScrollingRef.current = true;
    if (clickScrollTimerRef.current) {
      clearTimeout(clickScrollTimerRef.current);
    }
    clickScrollTimerRef.current = setTimeout(() => {
      isClickScrollingRef.current = false;
    }, 800);
  }

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      if (isClickScrollingRef.current) return;

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80;
      const contactEl = document.getElementById("contact");
      if (
        atBottom ||
        (contactEl &&
          contactEl.getBoundingClientRect().top <= window.innerHeight * 0.45)
      ) {
        setActiveNav("contact");
        return;
      }
      const faqEl = document.getElementById("faq");
      if (faqEl && faqEl.getBoundingClientRect().top <= window.innerHeight * 0.45) {
        setActiveNav("faq");
        return;
      }
      const pricingEl = document.getElementById("pricing");
      if (pricingEl && pricingEl.getBoundingClientRect().top <= 160) {
        setActiveNav("pricing");
        return;
      }
      const featuresEl = document.getElementById("features");
      if (featuresEl && featuresEl.getBoundingClientRect().top <= 160) {
        setActiveNav("features");
        return;
      }
      setActiveNav("home");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lead form state
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadCompany, setLeadCompany] = useState("");
  const [leadMessage, setLeadMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function handleLeadSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000"}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: leadName,
          email: leadEmail,
          company: leadCompany,
          message: leadMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error ?? "Something went wrong.");
      } else {
        setSubmitted(true);
        setLeadName("");
        setLeadEmail("");
        setLeadCompany("");
        setLeadMessage("");
      }
    } catch {
      setSubmitError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className={`min-h-screen selection:bg-violet-600/40 overflow-hidden relative transition-colors duration-300 ${
        lightTheme ? "bg-white text-slate-900" : "text-white"
      }`}
      style={{
        fontFamily: "var(--font-geist-sans), sans-serif",
        background: lightTheme
          ? "#ffffff"
          : "linear-gradient(135deg, #0b0620 0%, #1a0b45 50%, #2b1270 100%)",
      }}
    >
      {/* 3D Snowfall & Flower Petals Overlay */}
      <Snow3D lightTheme={lightTheme} />

      {/* Exact Figma Background Glows (Zero-lag radial gradients, no heavy CSS blur) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-48 right-[-120px] w-[960px] h-[760px]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(109, 40, 217, 0.34) 0%, transparent 68%)",
          }}
        />
        <div
          className="absolute bottom-[-160px] -left-48 w-[1040px] h-[440px]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(124, 58, 237, 0.32) 0%, transparent 68%)",
          }}
        />
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/4 w-[560px] h-[360px]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(139, 92, 246, 0.35) 0%, transparent 68%)",
          }}
        />
      </div>

      {/* Navbar (transparent at top, frosted when scrolled) */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 h-[84px] flex items-center transition-all duration-300 ${
          scrolled
            ? lightTheme
              ? "backdrop-blur-xl bg-white/85 border-b border-slate-200"
              : "backdrop-blur-xl bg-[#0b0620]/80 border-b border-white/10"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-[1440px] w-full mx-auto px-6 lg:px-14 flex items-center justify-between">
          {/* Logo */}
          <a href="#home" className="flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center">
              <svg
                aria-hidden="true"
                viewBox="0 0 48 48"
                className="w-14 h-14"
                fill="none"
              >
                <ellipse
                  cx="24"
                  cy="24"
                  rx="17"
                  ry="10.5"
                  transform="rotate(-42 24 24)"
                  stroke="#8B5CF6"
                  strokeOpacity=".8"
                  strokeWidth="1.25"
                />
                <path
                  d="M16 15v18M30 15v18M16 24h14"
                  stroke={lightTheme ? "#4F46E5" : "white"}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <path
                  d="M36 8.5v7M32.5 12h7"
                  stroke="#FDE68A"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                <circle cx="10.5" cy="33" r="2" fill="#FDE68A" />
              </svg>
            </div>
            <span
              className={`font-semibold text-[22px] tracking-tight ${
                lightTheme ? "text-slate-900" : "text-white"
              }`}
            >
              Hire Senses
            </span>
          </a>

          {/* Center Nav */}
          <nav
            className={`hidden md:flex items-center gap-10 text-[16px] font-medium ${
              lightTheme ? "text-slate-600" : "text-white/75"
            }`}
          >
            {(
              [
                { id: "home", label: "Home", href: "#home" },
                { id: "features", label: "Features", href: "#features" },
                { id: "pricing", label: "Pricing", href: "#pricing" },
                { id: "faq", label: "FAQ", href: "#faq" },
                { id: "contact", label: "Contact", href: "#contact" },
              ] as const
            ).map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => handleNavClick(item.id)}
                className={`relative py-2 transition ${
                  activeNav === item.id
                    ? lightTheme
                      ? "text-slate-900"
                      : "text-white"
                    : lightTheme
                    ? "hover:text-slate-900"
                    : "hover:text-white"
                }`}
              >
                {item.label}
                {activeNav === item.id && (
                  <span className="absolute left-0 bottom-0 w-full h-[2px] rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" />
                )}
              </a>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-6">
            <button
              onClick={() => setLightTheme((prev) => !prev)}
              aria-label="Toggle theme"
              title={lightTheme ? "Switch to Dark Theme" : "Switch to Light Theme"}
              className={`p-2 rounded-full transition cursor-pointer ${
                lightTheme
                  ? "text-slate-700 hover:bg-slate-100"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              }`}
            >
              {lightTheme ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={() => {
                setSubmitted(false);
                setModalOpen(true);
              }}
              className="h-10 px-5 rounded-[20px] text-[14px] font-semibold text-white flex items-center gap-2 shadow-lg shadow-violet-600/35 hover:brightness-110 transition cursor-pointer"
              style={{
                background:
                  "linear-gradient(90deg, #8b5cf6 0%, #6366f1 100%)",
              }}
            >
              Get Started <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main
        id="home"
        className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-14 pt-[108px] pb-16 lg:pt-[116px] lg:pb-20 scroll-mt-[84px]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-6">
            {/* Headline */}
            <h1
              className={`text-5xl sm:text-6xl xl:text-[74px] font-bold tracking-tight leading-[1.06] ${
                lightTheme ? "text-slate-900" : "text-white"
              }`}
            >
              Hire Smarter.
              <br />
              Build{" "}
              <span className="bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#d946ef] bg-clip-text text-transparent">
                Stronger.
              </span>
            </h1>

            {/* Subheadline */}
            <p
              className={`text-[18px] sm:text-[20px] leading-[1.5] max-w-[507px] ${
                lightTheme ? "text-slate-600" : "text-[#cfc8e6]"
              }`}
            >
              Hire Senses helps you find, screen, and hire the best talent with
              the power of AI — faster than ever.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-5 pt-1">
              <button
                onClick={() => {
                  setSubmitted(false);
                  setModalOpen(true);
                }}
                className="h-[62px] px-8 rounded-[31px] text-[17px] font-semibold text-white flex items-center gap-2.5 shadow-[0_12px_32px_rgba(139,92,246,0.45)] hover:brightness-110 transition cursor-pointer"
                style={{
                  background:
                    "linear-gradient(90deg, #9333ea 0%, #6366f1 100%)",
                }}
              >
                Start Free Trial <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  setSubmitted(false);
                  setModalOpen(true);
                }}
                className={`h-[62px] px-7 rounded-[31px] text-[17px] font-semibold border flex items-center gap-3 transition cursor-pointer ${
                  lightTheme
                    ? "text-slate-900 bg-slate-100 border-slate-300 hover:bg-slate-200"
                    : "text-white bg-white/[0.06] border-white/25 hover:bg-white/[0.12]"
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    lightTheme ? "bg-violet-600" : "bg-white"
                  }`}
                >
                  <span
                    className={`w-0 h-0 ml-0.5 border-y-[5px] border-y-transparent border-l-[8px] ${
                      lightTheme ? "border-l-white" : "border-l-[#1a0b45]"
                    }`}
                  />
                </span>
                Watch Demo
              </button>
            </div>

            {/* Info Card */}
            <div className="pt-2">
              <div
                className={`max-w-[454px] min-h-[92px] rounded-[16px] border px-4 py-4 flex items-center gap-4 ${
                  lightTheme
                    ? "bg-slate-50 border-slate-200"
                    : "bg-white/[0.06] border-white/15"
                }`}
              >
                <div
                  className="w-14 h-14 rounded-[14px] border border-[#a78bfa]/50 flex items-center justify-center shrink-0 shadow-inner"
                  style={{
                    background: lightTheme
                      ? "linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)"
                      : "linear-gradient(135deg, rgba(139,92,246,0.5) 0%, rgba(99,102,241,0.3) 100%)",
                  }}
                >
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <p
                  className={`text-[17px] sm:text-[19px] leading-snug ${
                    lightTheme ? "text-slate-700" : "text-[#f1edff]"
                  }`}
                >
                  Built for{" "}
                  <span
                    className={`font-semibold ${
                      lightTheme ? "text-violet-700" : "text-[#c4b5fd]"
                    }`}
                  >
                    Early-Stage Teams
                  </span>{" "}
                  — Be Our First Success Story
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Robot Mascot + 3D Tilted Dashboard Mockup */}
          <div className="lg:col-span-7 relative flex items-center justify-end min-h-[480px] lg:min-h-[540px]">
            {/* Handwritten Caveat Note */}
            <div className="hidden md:flex flex-col items-start absolute -top-2 left-10 lg:left-20 z-30 select-none pointer-events-none">
              <span
                className={`text-[24px] leading-[1.1] -rotate-6 font-medium ${
                  lightTheme ? "text-slate-800" : "text-white/95"
                }`}
              >
                Smarter Hiring
                <br />
                with AI ✨
              </span>
              <svg
                className={`w-12 h-9 ml-14 -mt-1 ${
                  lightTheme ? "text-violet-600" : "text-white/80"
                }`}
                viewBox="0 0 50 36"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  d="M4 4 C 22 4, 34 14, 42 30 M42 30 L 32 26 M42 30 L 45 20"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Floating Cubes & Sphere */}
            <div
              className="hidden lg:block absolute -top-6 left-[52%] w-10 h-10 rounded-[7px] rotate-12 opacity-60 pointer-events-none"
              style={{
                background:
                  "linear-gradient(135deg, rgba(167,139,250,0.45), rgba(91,33,182,0.25))",
              }}
            />
            <div
              className="hidden lg:block absolute bottom-10 -left-4 w-12 h-12 rounded-[7px] -rotate-12 opacity-50 pointer-events-none"
              style={{
                background:
                  "linear-gradient(135deg, rgba(167,139,250,0.4), rgba(91,33,182,0.2))",
              }}
            />
            <div
              className="hidden lg:block absolute -bottom-10 -right-4 z-20 w-28 h-28 rounded-full border border-violet-400/20 pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle at 28% 24%, #7c3aed 0%, #2e1065 36%, #0b051d 76%, #04010c 100%)",
                boxShadow:
                  "inset 2px 3px 14px rgba(216,180,254,0.35), 0 24px 60px rgba(0,0,0,0.8)",
              }}
            />

            {/* Clean Centered Lottie Animation (Dashboard mockup removed) */}
            <div className="w-full flex items-center justify-center relative z-20">
              <div className="w-full max-w-[660px] h-[460px] lg:h-[560px] overflow-hidden pointer-events-none select-none [&>div]:w-full [&>div]:h-full [&_svg]:!w-full [&_svg]:!h-full">
                <Lottie
                  src={businessHeroAnim}
                  className="w-full h-full"
                  autoplay
                  loop
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Sweeping 3D Flowing Purple Wave */}
      <div className="relative z-10 w-full -mt-28 sm:-mt-36 h-[130px] sm:h-[175px] pointer-events-none select-none overflow-hidden">
        {/* Back 3D Wave Layer */}
        <div className="absolute inset-y-0 left-0 w-[200%] animate-wave-slow opacity-70">
          <svg
            viewBox="0 0 2880 180"
            className="w-full h-full block"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="bottomWaveBack" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6d28d9" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#090719" stopOpacity="0.98" />
              </linearGradient>
            </defs>
            <path
              d="M0 95 Q 360 40, 720 95 T 1440 95 Q 1800 40, 2160 95 T 2880 95 L 2880 180 L 0 180 Z"
              fill="url(#bottomWaveBack)"
            />
          </svg>
        </div>
        {/* Front Glowing 3D Wave Layer */}
        <div className="absolute inset-y-0 left-0 w-[200%] animate-wave-fast">
          <svg
            viewBox="0 0 2880 180"
            className="w-full h-full block"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="bottomWaveFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4c1d95" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#090719" stopOpacity="1" />
              </linearGradient>
              <linearGradient id="bottomWaveStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.35" />
                <stop offset="25%" stopColor="#c084fc" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#7c3aed" stopOpacity="0.35" />
                <stop offset="75%" stopColor="#c084fc" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.35" />
              </linearGradient>
            </defs>
            <path
              d="M0 85 Q 360 140, 720 85 T 1440 85 Q 1800 140, 2160 85 T 2880 85 L 2880 180 L 0 180 Z"
              fill="url(#bottomWaveFill)"
            />
            <path
              d="M0 85 Q 360 140, 720 85 T 1440 85 Q 1800 140, 2160 85 T 2880 85"
              fill="none"
              stroke="url(#bottomWaveStroke)"
              strokeWidth="2.5"
            />
          </svg>
        </div>
      </div>

      {/* Shared Canvas (#090719 in Dark, #ffffff in Light) */}
      <div
        className={`relative z-10 transition-colors duration-300 ${
          lightTheme ? "bg-white text-slate-900" : "bg-[#090719]"
        }`}
      >
        {/* Continuous Dot-Grid Texture across Features & Pricing */}
        <div
          className="absolute inset-0 opacity-40 pointer-events-none select-none"
          style={{
            backgroundImage:
              "radial-gradient(rgba(167, 139, 250, 0.16) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
      {/* Features + How It Works Section (Exact Figma 71:1504) */}
      <section
        id="features"
        className="relative z-10 pt-20 pb-28 scroll-mt-[84px]"
        style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
      >
        {/* Rich Attractive Aurora + Sweeping Purple Accents (overflows seamlessly into next section) */}
        <div className="absolute inset-0 pointer-events-none select-none">

          {/* Ambient 3D Aurora Glows (Zero-lag radial gradients) */}
          <div
            className="absolute -top-28 right-[8%] w-[640px] h-[460px]"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(99, 29, 249, 0.24) 0%, transparent 68%)",
            }}
          />
          <div
            className="absolute top-[38%] -left-32 w-[540px] h-[380px]"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(124, 58, 237, 0.20) 0%, transparent 68%)",
            }}
          />
          <div
            className="absolute -bottom-24 right-[-80px] w-[640px] h-[420px]"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(112, 7, 208, 0.28) 0%, transparent 68%)",
            }}
          />

          {/* Sweeping Glowing Purple Horizon & Brush Strokes */}
          <svg
            viewBox="0 0 1259 518"
            className="hidden lg:block absolute inset-0 w-full h-full"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="featWaveFade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#19025e" stopOpacity="0.6" />
                <stop offset="85%" stopColor="#090719" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Left mid glowing purple brush stroke */}
            <path
              d="M0 330 C 48 324, 96 320, 140 328 C 102 338, 52 340, 0 344 Z"
              fill="#7c3aed"
              fillOpacity="0.6"
            />
            {/* Right mid diagonal glowing brush stroke */}
            <path
              d="M1259 268 C 1218 282, 1185 296, 1154 310 C 1192 304, 1226 292, 1259 280 Z"
              fill="#9333ea"
              fillOpacity="0.75"
            />
          </svg>

          {/* 3D Flowing Bottom Wave for Features */}
          <div className="hidden lg:block absolute bottom-0 left-0 right-0 h-[110px] overflow-hidden pointer-events-none">
            <div className="absolute inset-y-0 left-0 w-[200%] animate-wave-slow opacity-55">
              <svg viewBox="0 0 2880 110" className="w-full h-full" preserveAspectRatio="none">
                <path
                  d="M0 55 Q 360 20, 720 55 T 1440 55 Q 1800 20, 2160 55 T 2880 55"
                  fill="none"
                  stroke="#7c3aed"
                  strokeOpacity="0.4"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
            <div className="absolute inset-y-0 left-0 w-[200%] animate-wave-fast">
              <svg viewBox="0 0 2880 110" className="w-full h-full" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="featWaveFade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#19025e" stopOpacity="0.55" />
                    <stop offset="90%" stopColor="#090719" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 60 Q 360 95, 720 60 T 1440 60 Q 1800 95, 2160 60 T 2880 60 L 2880 110 L 0 110 Z"
                  fill="url(#featWaveFade)"
                />
                <path
                  d="M0 60 Q 360 95, 720 60 T 1440 60 Q 1800 95, 2160 60 T 2880 60"
                  fill="none"
                  stroke="#8b5cf6"
                  strokeOpacity="0.6"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-[1260px] mx-auto px-6 lg:px-10 space-y-24">
          {/* Powerful Features */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Intro */}
            <div className="lg:col-span-4 space-y-5 relative">
              <div
                className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[12px] font-semibold ${
                  lightTheme
                    ? "bg-violet-100 text-violet-800"
                    : "bg-[#41256f] text-[#faf8ff]"
                }`}
              >
                <Sparkles
                  className={`w-3.5 h-3.5 ${
                    lightTheme
                      ? "text-violet-600 fill-violet-600"
                      : "text-[#faf8ff] fill-[#faf8ff]"
                  }`}
                />
                Powerful Features
              </div>

              <h2
                className={`text-[36px] font-bold leading-[1.15] ${
                  lightTheme ? "text-slate-900" : "text-[#faf8ff]"
                }`}
              >
                Everything You Need
                <br />
                in One Platform
              </h2>

              <p
                className={`text-[16px] leading-[1.55] max-w-[365px] ${
                  lightTheme ? "text-slate-600" : "text-[#d5d0e7]"
                }`}
              >
                From AI screening to advanced analytics, Hire Sense gives you
                the tools to hire smarter and faster.
              </p>

              <div className="pt-2 flex items-center gap-6">
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#631df9] hover:bg-[#7434ff] text-[13px] font-semibold text-[#faf8ff] shadow-[0_10px_28px_rgba(99,29,249,0.45)] transition"
                >
                  Explore Features <ArrowRight className="w-3.5 h-3.5" />
                </a>

                {/* Curly loop arrow pointing to feature cards */}
                <svg
                  className="hidden lg:block w-24 h-20 text-[#7c3aed] -mb-8"
                  viewBox="0 0 110 80"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path
                    d="M8 58 C 36 56, 62 34, 52 14 C 44 2, 26 14, 34 34 C 42 54, 72 62, 98 68 M98 68 L 88 60 M98 68 L 89 75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            {/* Right 3x2 Feature Cards Grid */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  icon: Cpu,
                  color: "#926dfa",
                  title: "AI Candidate Screening",
                  desc: "Automatically filter top talent with advanced AI.",
                },
                {
                  icon: FileText,
                  color: "#8766f5",
                  title: "Smart Resume Analysis",
                  desc: "Get deep insights into resumes instantly.",
                },
                {
                  icon: Scale,
                  color: "#9a71f3",
                  title: "Bias-Free Hiring",
                  desc: "Build a fair and inclusive hiring process.",
                },
                {
                  icon: BarChart3,
                  color: "#916cf8",
                  title: "Advanced Analytics",
                  desc: "Track performance with powerful insights.",
                },
                {
                  icon: Puzzle,
                  color: "#8968f6",
                  title: "Seamless Integration",
                  desc: "Connect with your favorite tools & ATS.",
                },
                {
                  icon: Zap,
                  color: "#9267f3",
                  title: "Faster Hiring",
                  desc: "Hire the best talent in less time.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className={`rounded-[12px] border px-5 py-5 transition ${
                      lightTheme
                        ? "bg-slate-50 border-slate-200 hover:border-violet-400"
                        : "bg-[#14102b] border-[#3d3166] hover:border-[#8766f5]"
                    }`}
                  >
                    <div
                      className="mb-3.5"
                      style={{ color: lightTheme ? "#631df9" : item.color }}
                    >
                      <Icon className="w-8 h-8" />
                    </div>
                    <h3
                      className={`text-[14px] font-semibold mb-1.5 ${
                        lightTheme ? "text-slate-900" : "text-[#faf8ff]"
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p
                      className={`text-[13px] leading-[1.45] ${
                        lightTheme ? "text-slate-600" : "text-[#d5d0e7]"
                      }`}
                    >
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Simple Process / How It Works */}
          <div
            id="how-it-works"
            className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center pt-4"
          >
            {/* Left Intro */}
            <div className="lg:col-span-4 space-y-4">
              <div
                className={`inline-flex items-center px-4 py-1.5 rounded-full text-[12px] font-semibold ${
                  lightTheme
                    ? "bg-violet-100 text-violet-800"
                    : "bg-[#41256f] text-[#faf8ff]"
                }`}
              >
                Simple Process
              </div>
              <h2
                className={`text-[36px] font-bold leading-[1.15] ${
                  lightTheme ? "text-slate-900" : "text-[#faf8ff]"
                }`}
              >
                How It Works?
              </h2>
              <p
                className={`text-[14px] leading-[1.55] max-w-[330px] ${
                  lightTheme ? "text-slate-600" : "text-[#d5d0e7]"
                }`}
              >
                Get started in just a few simple steps and experience the future
                of hiring.
              </p>
            </div>

            {/* Right 4 Steps */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  step: 1,
                  icon: UserPlus,
                  iconColor: "#c6bde7",
                  badgeColor: "#580ef3",
                  title: "Create Your Account",
                  desc: "Sign up and set up your hiring needs.",
                  filledGreen: false,
                },
                {
                  step: 2,
                  icon: Briefcase,
                  iconColor: "#cdc3ef",
                  badgeColor: "#540af1",
                  title: "Post a Job",
                  desc: "Tell us what kind of talent you’re looking for.",
                  filledGreen: false,
                },
                {
                  step: 3,
                  icon: Brain,
                  iconColor: "#9978fa",
                  badgeColor: "#560eef",
                  title: "Let AI Work",
                  desc: "Get matched with the best candidates.",
                  filledGreen: false,
                },
                {
                  step: 4,
                  icon: Check,
                  iconColor: "#ffffff",
                  badgeColor: "#570df3",
                  title: "Hire with Confidence",
                  desc: "Choose and hire the perfect candidate.",
                  filledGreen: true,
                },
              ].map((s, idx) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.step}
                    className="relative flex flex-col items-center text-center"
                  >
                    {/* Step Number Badge */}
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-bold text-[#faf8ff] mb-5"
                      style={{ background: s.badgeColor }}
                    >
                      {s.step}
                    </span>

                    {/* Standalone Step Icon (no square border box) */}
                    {s.filledGreen ? (
                      <div className="w-10 h-10 rounded-full bg-[#339c6d] flex items-center justify-center mb-4">
                        <Icon className="w-5 h-5 text-white stroke-[3]" />
                      </div>
                    ) : (
                      <div className="h-10 flex items-center justify-center mb-4">
                        <Icon
                          className="w-8 h-8"
                          style={{
                            color: lightTheme ? "#4f46e5" : s.iconColor,
                          }}
                        />
                      </div>
                    )}

                    {/* Connector Arrow (desktop) */}
                    {idx < 3 && (
                      <ArrowRight
                        className={`hidden lg:block w-4 h-4 absolute -right-4 top-[54px] ${
                          lightTheme ? "text-slate-400" : "text-white/85"
                        }`}
                      />
                    )}

                    <h3
                      className={`text-[14px] font-semibold mb-1.5 ${
                        lightTheme ? "text-slate-900" : "text-[#faf8ff]"
                      }`}
                    >
                      {s.title}
                    </h3>
                    <p
                      className={`text-[13px] leading-[1.45] ${
                        lightTheme ? "text-slate-600" : "text-[#d5d0e7]"
                      }`}
                    >
                      {s.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section (Dark theme matching Features section) */}
      <section
        id="pricing"
        className="relative z-10 text-white py-14 scroll-mt-[84px]"
        style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
      >
        {/* Rich Attractive Aurora + Sweeping Wave Background */}
        <div className="absolute inset-0 pointer-events-none select-none">
          <div
            className="absolute -top-32 right-[4%] w-[680px] h-[480px]"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(99, 29, 249, 0.28) 0%, transparent 68%)",
            }}
          />
          <div
            className="absolute top-[36%] left-1/2 -translate-x-1/2 w-[740px] h-[400px]"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(147, 51, 234, 0.18) 0%, transparent 68%)",
            }}
          />
          <div
            className="absolute -bottom-10 -left-28 w-[580px] h-[380px]"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(124, 58, 237, 0.24) 0%, transparent 68%)",
            }}
          />
          {/* 3D Flowing Bottom Wave for Pricing */}
          <div className="absolute bottom-0 left-0 right-0 h-[120px] overflow-hidden pointer-events-none">
            <div className="absolute inset-y-0 left-0 w-[200%] animate-wave-slow opacity-55">
              <svg viewBox="0 0 2880 120" className="w-full h-full" preserveAspectRatio="none">
                <path
                  d="M0 60 Q 360 20, 720 60 T 1440 60 Q 1800 20, 2160 60 T 2880 60"
                  fill="none"
                  stroke="#7c3aed"
                  strokeOpacity="0.35"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
            <div className="absolute inset-y-0 left-0 w-[200%] animate-wave-fast">
              <svg viewBox="0 0 2880 120" className="w-full h-full" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="priceWaveFade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#19025e" stopOpacity="0.5" />
                    <stop offset="95%" stopColor="#090719" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 65 Q 360 105, 720 65 T 1440 65 Q 1800 105, 2160 65 T 2880 65 L 2880 120 L 0 120 Z"
                  fill="url(#priceWaveFade)"
                />
                <path
                  d="M0 65 Q 360 105, 720 65 T 1440 65 Q 1800 105, 2160 65 T 2880 65"
                  fill="none"
                  stroke="#8b5cf6"
                  strokeOpacity="0.55"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-[1260px] mx-auto px-6 lg:px-10">
          {/* Header */}
          <div className="max-w-2xl mb-6">
            <h2
              className={`text-3xl sm:text-[36px] font-bold tracking-tight leading-[1.15] ${
                lightTheme ? "text-slate-900" : "text-[#faf8ff]"
              }`}
            >
              Pricing that scales with the team,
              <br />
              <span className="bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#d946ef] bg-clip-text text-transparent">
                not with your headcount.
              </span>
            </h2>
            <p
              className={`text-[14px] mt-2 ${
                lightTheme ? "text-slate-600" : "text-[#d5d0e7]"
              }`}
            >
              Start free with 3 open jobs. Upgrade when a limit actually gets in
              the way.
            </p>
          </div>

          {/* Monthly / Yearly Toggle + New 3D Hover-Robot Cartoon on Right */}
          <div className="relative flex items-center justify-center mb-8">
            <div
              className={`inline-flex items-center gap-1 p-1 rounded-full border ${
                lightTheme
                  ? "bg-slate-100 border-slate-200"
                  : "bg-[#14102b] border-[#3d3166]"
              }`}
            >
              <button
                onClick={() => setYearly(false)}
                className={`px-5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  !yearly
                    ? "bg-[#631df9] text-white shadow-sm"
                    : lightTheme
                    ? "text-slate-600 hover:text-slate-900"
                    : "text-[#d5d0e7] hover:text-white"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setYearly(true)}
                className={`px-5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  yearly
                    ? "bg-[#631df9] text-white shadow-sm"
                    : lightTheme
                    ? "text-slate-600 hover:text-slate-900"
                    : "text-[#d5d0e7] hover:text-white"
                }`}
              >
                Yearly
              </button>
              <span
                className={`ml-1 mr-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${
                  lightTheme
                    ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                    : "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                }`}
              >
                -30%
              </span>
            </div>

            {/* Business Savings Callout Pill */}
            <div
              className={`hidden lg:flex items-center gap-2.5 absolute right-0 top-1/2 -translate-y-1/2 px-4 py-2 rounded-full border text-xs font-medium ${
                lightTheme
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-[#14102b]/90 border-[#3d3166] text-[#d5d0e7]"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                {yearly
                  ? "30% Annual Discount Applied"
                  : "Switch to Yearly & save 30%"}
              </span>
            </div>
          </div>

          {/* Pricing Cards (4 on Monthly, 2 on Yearly) */}
          <div
            className={`grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch ${
              yearly ? "lg:grid-cols-2 max-w-4xl mx-auto" : "lg:grid-cols-4"
            }`}
          >
            {[
              {
                name: "Free",
                monthly: 0,
                yearly: 0,
                period: "forever",
                yearlyPeriod: "forever",
                desc: "Default for trying it out",
                yearlyDesc: "Default for trying it out",
                popular: false,
                cta: "Start free",
                yearlyCta: "Start free",
                footnote: "No card required",
                yearlyFootnote: "No card required",
                features: [
                  "3 open jobs",
                  "2 recruiter seats",
                  "100 candidates / month",
                  "20 AI analyses / month",
                  "1 GB storage",
                  "Email support",
                ],
                yearlyFeatures: [],
              },
              {
                name: "Starter",
                monthly: 999,
                yearly: 8400,
                period: "per month",
                yearlyPeriod: "per year (save ৳3,588)",
                desc: "For a single hiring team",
                yearlyDesc: "For a single hiring team",
                popular: false,
                cta: "Buy for 1 month",
                yearlyCta: "Buy for 1 year",
                footnote: "Cancel anytime",
                yearlyFootnote: "Cancel anytime",
                features: [
                  "10 open jobs",
                  "5 recruiter seats",
                  "500 candidates / month",
                  "100 AI analyses / month",
                  "10 GB storage",
                  "Interview scheduling",
                  "Email support",
                ],
                yearlyFeatures: [],
              },
              {
                name: "Professional",
                monthly: 2499,
                yearly: 21000,
                period: "per month",
                yearlyPeriod: "per year (save ৳8,988)",
                desc: "For growing teams",
                yearlyDesc: "For growing teams · Annual plan",
                popular: true,
                cta: "Buy for 1 month",
                yearlyCta: "Buy for 1 year",
                footnote: "Cancel anytime",
                yearlyFootnote: "Billed annually · 30% off",
                features: [
                  "Unlimited jobs",
                  "15 recruiter seats",
                  "2,500 candidates / month",
                  "500 AI analyses / month",
                  "100 GB storage",
                  "Panel interviews",
                  "Analytics",
                  "Priority support",
                ],
                yearlyFeatures: [
                  "Unlimited jobs",
                  "20 recruiter seats (5 bonus seats)",
                  "3,500 candidates / month",
                  "750 AI analyses / month",
                  "250 GB storage",
                  "Panel interviews & scorecards",
                  "Advanced hiring analytics",
                  "Priority onboarding & support",
                ],
              },
              {
                name: "Business",
                monthly: 4999,
                yearly: 42000,
                period: "per month",
                yearlyPeriod: "per year (save ৳17,988)",
                desc: "For multi-brand orgs",
                yearlyDesc: "For multi-brand orgs · Enterprise SLA",
                popular: false,
                cta: "Talk to sales",
                yearlyCta: "Talk to sales",
                footnote: "Annual invoicing available",
                yearlyFootnote: "Annual invoicing & PO supported",
                features: [
                  "Unlimited jobs",
                  "Unlimited seats",
                  "Unlimited candidates",
                  "2,000 AI analyses / month",
                  "500 GB storage",
                  "SAML SSO + 2FA",
                  "Audit log export",
                  "Dedicated CSM",
                ],
                yearlyFeatures: [
                  "Unlimited jobs & brands",
                  "Unlimited seats & departments",
                  "Unlimited candidates",
                  "3,000 AI analyses / month",
                  "1 TB dedicated storage",
                  "SAML SSO + 2FA + Custom RBAC",
                  "Immutable audit log & API export",
                  "Dedicated CSM + Custom SLA",
                ],
              },
            ]
              .filter(
                (plan) =>
                  !yearly ||
                  plan.name === "Professional" ||
                  plan.name === "Business"
              )
              .map((plan, cardIdx) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl p-5 flex flex-col justify-between transition ${
                  plan.popular
                    ? lightTheme
                      ? "bg-white border-2 border-[#631df9] shadow-[0_20px_50px_rgba(99,29,249,0.14)]"
                      : "bg-[#191338] border-2 border-[#7c3aed] shadow-[0_20px_60px_rgba(99,29,249,0.28)]"
                    : lightTheme
                    ? "bg-slate-50 border border-slate-200 hover:border-violet-400"
                    : "bg-[#14102b] border border-[#3d3166] hover:border-[#8766f5]"
                }`}
              >
                {/* Explorer Eyes Peeking Randomly 1-by-1 from the Card (only mounted on active card to prevent scroll lag) */}
                {peekingCardIdx === cardIdx && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 translate-y-1 z-30 w-[100px] h-[36px] pointer-events-none select-none [&>div]:w-full [&>div]:h-full [&_svg]:!w-full [&_svg]:!h-full">
                    <Lottie
                      src={lookingEmojiAnim}
                      className="w-full h-full"
                      autoplay
                      loop
                    />
                  </div>
                )}
                {plan.popular && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#631df9] text-white text-[11px] font-bold tracking-wider uppercase px-4 py-1 rounded-full shadow-lg shadow-[#631df9]/40">
                    MOST POPULAR
                  </span>
                )}

                <div>
                  <h3
                    className={`text-[15px] font-bold ${
                      lightTheme ? "text-slate-900" : "text-[#faf8ff]"
                    }`}
                  >
                    {plan.name}
                  </h3>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span
                      className={`text-3xl font-extrabold tracking-tight ${
                        lightTheme ? "text-slate-900" : "text-[#faf8ff]"
                      }`}
                    >
                      ৳{(yearly ? plan.yearly : plan.monthly).toLocaleString()}
                    </span>
                    <span
                      className={`text-xs ${
                        lightTheme ? "text-slate-500" : "text-[#a59ec4]"
                      }`}
                    >
                      {yearly ? plan.yearlyPeriod : plan.period}
                    </span>
                  </div>
                  <p
                    className={`text-xs mt-1 pb-3.5 border-b ${
                      lightTheme
                        ? "text-slate-600 border-slate-200"
                        : "text-[#d5d0e7]/80 border-white/10"
                    }`}
                  >
                    {yearly ? plan.yearlyDesc : plan.desc}
                  </p>

                  <ul className="mt-3.5 space-y-1.5 mb-5">
                    {(yearly ? plan.yearlyFeatures : plan.features).map((feat) => (
                      <li
                        key={feat}
                        className={`flex items-center gap-2.5 text-[13px] ${
                          lightTheme ? "text-slate-700" : "text-[#d5d0e7]"
                        }`}
                      >
                        <Check
                          className={`w-3.5 h-3.5 shrink-0 ${
                            lightTheme ? "text-emerald-600" : "text-emerald-400"
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setModalOpen(true);
                    }}
                    className={`w-full py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      plan.popular
                        ? "bg-[#631df9] hover:bg-[#7434ff] text-white shadow-lg shadow-[#631df9]/35"
                        : lightTheme
                        ? "bg-white border border-slate-300 hover:bg-slate-100 text-slate-900"
                        : "bg-white/5 border border-white/15 hover:bg-white/10 text-white"
                    }`}
                  >
                    {yearly ? plan.yearlyCta : plan.cta}
                  </button>
                  <p
                    className={`text-center text-[11px] mt-2.5 ${
                      lightTheme ? "text-slate-500" : "text-[#a59ec4]"
                    }`}
                  >
                    {yearly ? plan.yearlyFootnote : plan.footnote}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Human-First AI & Business Guarantee Banner */}
          <div
            className={`mt-6 rounded-2xl border px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              lightTheme
                ? "bg-slate-50 border-slate-200"
                : "bg-[#14102b]/90 border-[#3d3166]"
            }`}
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${
                  lightTheme
                    ? "bg-violet-100 border-violet-200"
                    : "bg-[#631df9]/20 border-[#7c3aed]/40"
                }`}
              >
                <ShieldCheck
                  className={`w-5 h-5 ${
                    lightTheme ? "text-violet-700" : "text-[#a78bfa]"
                  }`}
                />
              </div>
              <div>
                <p
                  className={`text-sm font-semibold ${
                    lightTheme ? "text-slate-900" : "text-[#faf8ff]"
                  }`}
                >
                  Human-First AI Guarantee &amp; Secure Workspace Isolation
                </p>
                <p
                  className={`text-xs mt-1 leading-relaxed max-w-2xl ${
                    lightTheme ? "text-slate-600" : "text-[#d5d0e7]/90"
                  }`}
                >
                  AI scores are always advisory—no candidate is ever auto-rejected
                  by an algorithm. Every plan includes isolated company data,
                  encrypted backups, and transparent BDT billing with zero hidden
                  fees.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span
                className={`px-3 py-1 rounded-full border text-[11px] font-medium ${
                  lightTheme
                    ? "bg-white border-slate-200 text-slate-700"
                    : "bg-white/5 border-white/10 text-[#d5d0e7]"
                }`}
              >
                Human-in-the-Loop AI
              </span>
              <span
                className={`px-3 py-1 rounded-full border text-[11px] font-medium ${
                  lightTheme
                    ? "bg-white border-slate-200 text-slate-700"
                    : "bg-white/5 border-white/10 text-[#d5d0e7]"
                }`}
              >
                bKash · Nagad · Card
              </span>
              <span
                className={`px-3 py-1 rounded-full border text-[11px] font-semibold ${
                  lightTheme
                    ? "bg-emerald-100 border-emerald-200 text-emerald-700"
                    : "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                }`}
              >
                {yearly ? "30% Annual Savings" : "Cancel Anytime"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials & FAQ Section (Matching uploaded layout + Light/Dark theme) */}
      <section
        id="faq"
        className="relative z-10 py-16 scroll-mt-[84px]"
        style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
      >
        <div className="relative z-10 max-w-[1260px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start">
            {/* Left Half: Loved by Professionals / Testimonials */}
            <div className="xl:col-span-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-5 space-y-3">
                <div
                  className={`inline-flex items-center px-3.5 py-1 rounded-full text-[11px] font-semibold ${
                    lightTheme
                      ? "bg-violet-100 text-violet-800"
                      : "bg-[#41256f] text-[#faf8ff]"
                  }`}
                >
                  Loved by Professionals
                </div>
                <h2
                  className={`text-2xl sm:text-[28px] font-bold leading-tight ${
                    lightTheme ? "text-slate-900" : "text-[#faf8ff]"
                  }`}
                >
                  What Our Users Say
                </h2>
                <p
                  className={`text-[13px] leading-relaxed ${
                    lightTheme ? "text-slate-600" : "text-[#d5d0e7]"
                  }`}
                >
                  Join thousands of companies already hiring smarter with Hire
                  Senses.
                </p>
              </div>

              <div className="sm:col-span-7 space-y-4">
                {(() => {
                  const testimonials = [
                    {
                      quote:
                        "\"Hire Senses completely transformed our hiring process. We found top talent faster and saved so much time!\"",
                      author: "Rakib Hasan",
                      role: "HR Manager, TechVora",
                      initials: "RH",
                    },
                    {
                      quote:
                        "\"The AI candidate screening is remarkably accurate. Our recruiting team cut time-to-hire by 65% in two months.\"",
                      author: "Nadia Rahman",
                      role: "Head of People, FinPulse",
                      initials: "NR",
                    },
                    {
                      quote:
                        "\"Clean, fast, and collaborative. Hiring managers actually enjoy reviewing candidates now.\"",
                      author: "Tariq Mahmud",
                      role: "CTO, CloudCraft",
                      initials: "TM",
                    },
                  ];
                  const t = testimonials[testimonialIdx];
                  return (
                    <>
                      <div
                        className={`rounded-2xl border p-5 transition ${
                          lightTheme
                            ? "bg-slate-50 border-slate-200 shadow-sm"
                            : "bg-[#14102b]/90 border-[#3d3166]"
                        }`}
                      >
                        <div className="flex items-start gap-3.5">
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                            {t.initials}
                          </div>
                          <div className="space-y-2.5 min-w-0">
                            <p
                              className={`text-[12.5px] leading-relaxed ${
                                lightTheme ? "text-slate-700" : "text-[#e6e0fa]"
                              }`}
                            >
                              {t.quote}
                            </p>
                            <div>
                              <p
                                className={`text-xs font-semibold ${
                                  lightTheme
                                    ? "text-slate-900"
                                    : "text-[#faf8ff]"
                                }`}
                              >
                                — {t.author}
                              </p>
                              <p
                                className={`text-[11px] ${
                                  lightTheme
                                    ? "text-slate-500"
                                    : "text-[#a59ec4]"
                                }`}
                              >
                                {t.role}
                              </p>
                              <div className="flex items-center gap-0.5 mt-1.5">
                                {[0, 1, 2, 3, 4].map((star) => (
                                  <Star
                                    key={star}
                                    className="w-3 h-3 fill-amber-400 text-amber-400"
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Dots + Prev/Next */}
                      <div className="flex items-center justify-between px-1">
                        <div className="flex items-center gap-1.5">
                          {testimonials.map((_, idx) => (
                            <button
                              key={idx}
                              onClick={() => setTestimonialIdx(idx)}
                              aria-label={`Testimonial ${idx + 1}`}
                              className={`h-2 rounded-full transition-all cursor-pointer ${
                                testimonialIdx === idx
                                  ? "w-4 bg-[#631df9]"
                                  : lightTheme
                                  ? "w-2 bg-slate-300"
                                  : "w-2 bg-white/25"
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              setTestimonialIdx((prev) =>
                                prev === 0 ? testimonials.length - 1 : prev - 1
                              )
                            }
                            aria-label="Previous testimonial"
                            className={`w-7 h-7 rounded-full border flex items-center justify-center transition cursor-pointer ${
                              lightTheme
                                ? "border-slate-300 text-slate-700 hover:bg-slate-100"
                                : "border-white/20 text-white/80 hover:bg-white/10"
                            }`}
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() =>
                              setTestimonialIdx((prev) =>
                                prev === testimonials.length - 1 ? 0 : prev + 1
                              )
                            }
                            aria-label="Next testimonial"
                            className={`w-7 h-7 rounded-full border flex items-center justify-center transition cursor-pointer ${
                              lightTheme
                                ? "border-slate-300 text-slate-700 hover:bg-slate-100"
                                : "border-white/20 text-white/80 hover:bg-white/10"
                            }`}
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>

            {/* Right Half: FAQ / Got Questions? */}
            <div className="xl:col-span-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
              <div className="sm:col-span-5 space-y-3">
                <div
                  className={`inline-flex items-center px-3.5 py-1 rounded-full text-[11px] font-semibold ${
                    lightTheme
                      ? "bg-violet-100 text-violet-800"
                      : "bg-[#41256f] text-[#faf8ff]"
                  }`}
                >
                  FAQ
                </div>
                <h2
                  className={`text-2xl sm:text-[28px] font-bold leading-tight ${
                    lightTheme ? "text-slate-900" : "text-[#faf8ff]"
                  }`}
                >
                  Got Questions?
                </h2>
                <p
                  className={`text-[13px] leading-relaxed ${
                    lightTheme ? "text-slate-600" : "text-[#d5d0e7]"
                  }`}
                >
                  Find answers to common questions about Hire Senses.
                </p>
                <button
                  onClick={() => setOpenFaq(0)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold transition cursor-pointer ${
                    lightTheme
                      ? "text-[#631df9] hover:text-[#4f46e5]"
                      : "text-[#a78bfa] hover:text-white"
                  }`}
                >
                  View All FAQs <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="sm:col-span-7 space-y-2.5">
                {[
                  {
                    q: "Is there a free plan?",
                    a: "Yes! Our Free plan gives you 3 open jobs, 2 recruiter seats, and 20 AI analyses per month with no credit card required.",
                  },
                  {
                    q: "Can I upgrade anytime?",
                    a: "Absolutely. You can upgrade or switch between Monthly and Yearly plans anytime from your workspace billing settings.",
                  },
                  {
                    q: "Do you offer refunds?",
                    a: "Yes, we offer a 14-day money-back guarantee on all paid plans if Hire Senses isn't the right fit for your team.",
                  },
                ].map((item, idx) => (
                  <div
                    key={item.q}
                    className={`rounded-xl border overflow-hidden transition ${
                      lightTheme
                        ? "bg-slate-50 border-slate-200"
                        : "bg-[#14102b]/90 border-[#3d3166]"
                    }`}
                  >
                    <button
                      onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                      className={`w-full px-4 py-3 flex items-center justify-between text-left text-[13px] font-medium cursor-pointer ${
                        lightTheme ? "text-slate-900" : "text-[#faf8ff]"
                      }`}
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          lightTheme ? "text-slate-500" : "text-[#a59ec4]"
                        } ${openFaq === idx ? "rotate-180" : ""}`}
                      />
                    </button>
                    {openFaq === idx && (
                      <div
                        className={`px-4 pb-3 text-[12px] leading-relaxed ${
                          lightTheme ? "text-slate-600" : "text-[#d5d0e7]"
                        }`}
                      >
                        {item.a}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Production-Level Contact Section */}
      <section
        id="contact"
        className="relative z-10 py-20 scroll-mt-[84px]"
        style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
      >
        <div className="relative z-10 max-w-[1260px] mx-auto px-6 lg:px-10">
          <div
            className={`rounded-3xl border p-8 lg:p-12 transition ${
              lightTheme
                ? "bg-slate-50/90 border-slate-200 shadow-xl shadow-slate-200/60"
                : "bg-[#120e26]/90 border-[#3d3166] shadow-2xl shadow-black/40"
            }`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Left Info Column */}
              <div className="lg:col-span-5 space-y-6">
                <div
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                    lightTheme
                      ? "bg-violet-100 text-violet-800"
                      : "bg-[#41256f] text-[#faf8ff]"
                  }`}
                >
                  <CompanyLogo className="w-4 h-4 shrink-0" />
                  Get in Touch
                </div>

                <h2
                  className={`text-3xl sm:text-4xl font-bold leading-tight ${
                    lightTheme ? "text-slate-900" : "text-[#faf8ff]"
                  }`}
                >
                  Let&apos;s Talk About Your{" "}
                  <span className="bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#d946ef] bg-clip-text text-transparent">
                    Next Great Hire
                  </span>
                </h2>

                <p
                  className={`text-sm leading-relaxed ${
                    lightTheme ? "text-slate-600" : "text-[#d5d0e7]"
                  }`}
                >
                  Have a question about pricing, custom enterprise plans, or AI
                  candidate screening? Send us a message and our team will reply
                  within 2 hours.
                </p>

                <div className="space-y-3.5 pt-2">
                  {[
                    {
                      icon: Mail,
                      label: "Email Us",
                      value: "hello@hiresenses.io",
                    },
                    {
                      icon: MapPin,
                      label: "Office",
                      value: "Banani, Road 11, Dhaka 1213",
                    },
                    {
                      icon: Clock,
                      label: "Response Time",
                      value: "Mon–Sat · Under 2 hours",
                    },
                  ].map((info) => {
                    const Icon = info.icon;
                    return (
                      <div
                        key={info.label}
                        className={`flex items-center gap-3.5 p-3.5 rounded-2xl border ${
                          lightTheme
                            ? "bg-white border-slate-200"
                            : "bg-[#191338]/80 border-white/10"
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            lightTheme
                              ? "bg-violet-100 text-violet-700"
                              : "bg-[#631df9]/25 text-[#a78bfa]"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p
                            className={`text-[11px] font-medium ${
                              lightTheme ? "text-slate-500" : "text-[#a59ec4]"
                            }`}
                          >
                            {info.label}
                          </p>
                          <p
                            className={`text-sm font-semibold ${
                              lightTheme ? "text-slate-900" : "text-[#faf8ff]"
                            }`}
                          >
                            {info.value}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Form Column */}
              <div className="lg:col-span-7">
                <div
                  className={`rounded-2xl border p-6 sm:p-8 ${
                    lightTheme
                      ? "bg-white border-slate-200 shadow-sm"
                      : "bg-[#090719]/90 border-[#3d3166]"
                  }`}
                >
                  {contactSent ? (
                    <div className="py-12 text-center space-y-3">
                      <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-500">
                        <CheckCircle2 className="w-7 h-7" />
                      </div>
                      <h3
                        className={`text-xl font-bold ${
                          lightTheme ? "text-slate-900" : "text-white"
                        }`}
                      >
                        Message Sent Successfully!
                      </h3>
                      <p
                        className={`text-sm max-w-sm mx-auto ${
                          lightTheme ? "text-slate-600" : "text-[#d5d0e7]"
                        }`}
                      >
                        Thank you for reaching out. Your request has been saved
                        and our team will contact you shortly.
                      </p>
                      <button
                        onClick={() => setContactSent(false)}
                        className="mt-2 px-5 py-2 rounded-xl bg-[#631df9] text-white text-xs font-semibold hover:bg-[#7434ff] transition cursor-pointer"
                      >
                        Send Another Message
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        setContactSending(true);
                        setContactError(null);
                        try {
                          const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000"}/api/leads`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              name: contactName,
                              email: contactEmail,
                              company: contactCompany,
                              message: `[${contactTopic}] ${contactMessage}`,
                            }),
                          });
                          const data = await res.json();
                          if (!res.ok) {
                            setContactError(
                              data.error ?? "Failed to send message."
                            );
                          } else {
                            setContactSent(true);
                            setContactName("");
                            setContactEmail("");
                            setContactCompany("");
                            setContactMessage("");
                          }
                        } catch {
                          setContactError("Network error. Please try again.");
                        } finally {
                          setContactSending(false);
                        }
                      }}
                      className="space-y-4"
                    >
                      {contactError && (
                        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-2.5 text-xs text-rose-500">
                          {contactError}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            className={`block text-xs font-semibold mb-1.5 ${
                              lightTheme ? "text-slate-700" : "text-[#d5d0e7]"
                            }`}
                          >
                            Full Name
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Rakib Hasan"
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            className={`w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#631df9] ${
                              lightTheme
                                ? "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400"
                                : "bg-[#14102b] border-[#3d3166] text-white placeholder:text-slate-500"
                            }`}
                          />
                        </div>
                        <div>
                          <label
                            className={`block text-xs font-semibold mb-1.5 ${
                              lightTheme ? "text-slate-700" : "text-[#d5d0e7]"
                            }`}
                          >
                            Work Email
                          </label>
                          <input
                            type="email"
                            required
                            placeholder="rakib@company.com"
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            className={`w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#631df9] ${
                              lightTheme
                                ? "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400"
                                : "bg-[#14102b] border-[#3d3166] text-white placeholder:text-slate-500"
                            }`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            className={`block text-xs font-semibold mb-1.5 ${
                              lightTheme ? "text-slate-700" : "text-[#d5d0e7]"
                            }`}
                          >
                            Company Name
                          </label>
                          <input
                            type="text"
                            placeholder="TechVora Ltd."
                            value={contactCompany}
                            onChange={(e) => setContactCompany(e.target.value)}
                            className={`w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#631df9] ${
                              lightTheme
                                ? "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400"
                                : "bg-[#14102b] border-[#3d3166] text-white placeholder:text-slate-500"
                            }`}
                          />
                        </div>
                        <div>
                          <label
                            className={`block text-xs font-semibold mb-1.5 ${
                              lightTheme ? "text-slate-700" : "text-[#d5d0e7]"
                            }`}
                          >
                            Inquiry Topic
                          </label>
                          <select
                            value={contactTopic}
                            onChange={(e) => setContactTopic(e.target.value)}
                            className={`w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#631df9] ${
                              lightTheme
                                ? "bg-slate-50 border-slate-200 text-slate-900"
                                : "bg-[#14102b] border-[#3d3166] text-white"
                            }`}
                          >
                            <option value="Book a Live Demo">
                              Book a Live Demo
                            </option>
                            <option value="Enterprise / Custom Plan">
                              Enterprise / Custom Plan
                            </option>
                            <option value="General Inquiry">
                              General Inquiry
                            </option>
                            <option value="Technical Support">
                              Technical Support
                            </option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          className={`block text-xs font-semibold mb-1.5 ${
                            lightTheme ? "text-slate-700" : "text-[#d5d0e7]"
                          }`}
                        >
                          Message
                        </label>
                        <textarea
                          rows={4}
                          required
                          placeholder="Tell us about your team size and hiring goals..."
                          value={contactMessage}
                          onChange={(e) => setContactMessage(e.target.value)}
                          className={`w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#631df9] ${
                            lightTheme
                              ? "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400"
                              : "bg-[#14102b] border-[#3d3166] text-white placeholder:text-slate-500"
                          }`}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={contactSending}
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-[#631df9] to-[#7c3aed] hover:brightness-110 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#631df9]/30 transition cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        {contactSending ? "Sending..." : "Send Message"}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer
        className={`relative z-10 border-t py-8 ${
          lightTheme
            ? "border-slate-200 bg-white text-slate-600"
            : "border-white/10 bg-[#090719] text-[#a59ec4]"
        }`}
      >
        <div className="max-w-[1260px] mx-auto px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <CompanyLogo className="w-8 h-8 shrink-0" />
            <span
              className={`font-semibold text-sm ${
                lightTheme ? "text-slate-900" : "text-white"
              }`}
            >
              Hire Senses
            </span>
            <span className="text-xs ml-1">
              Smarter Hiring. Stronger Teams.
            </span>
          </div>
          <p className="text-xs">
            © 2026 Hire Senses. All rights reserved.
          </p>
        </div>
      </footer>
      </div>

      {/* Lead / Get Started Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#130a32] border border-violet-500/40 p-6 shadow-2xl relative">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-white mb-1">
              Start Your Free Trial
            </h3>
            <p className="text-xs text-slate-300 mb-5">
              Leave your details and our team will reach out shortly.
            </p>

            {submitted ? (
              <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 p-4 text-sm text-emerald-300 text-center">
                Thank you! Your request has been saved.
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} className="space-y-3.5">
                {submitError && (
                  <p className="text-xs text-rose-400">{submitError}</p>
                )}
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  className="w-full bg-[#0b0620] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <input
                  type="email"
                  required
                  placeholder="Work Email"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  className="w-full bg-[#0b0620] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <input
                  type="text"
                  placeholder="Company (Optional)"
                  value={leadCompany}
                  onChange={(e) => setLeadCompany(e.target.value)}
                  className="w-full bg-[#0b0620] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <textarea
                  rows={3}
                  placeholder="Tell us about your hiring needs..."
                  value={leadMessage}
                  onChange={(e) => setLeadMessage(e.target.value)}
                  className="w-full bg-[#0b0620] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-[#9333ea] to-[#6366f1] hover:brightness-110 disabled:opacity-60 text-white font-semibold text-sm py-2.5 rounded-xl transition cursor-pointer"
                >
                  {submitting ? "Submitting..." : "Submit Request"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

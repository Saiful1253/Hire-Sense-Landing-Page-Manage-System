"use client";

import { useState, FormEvent } from "react";
import {
  Sparkles,
  ArrowRight,
  Play,
  Cpu,
  FileText,
  Scale,
  BarChart3,
  Puzzle,
  Zap,
  UserPlus,
  Briefcase,
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Check,
  Sun,
} from "lucide-react";

const FEATURES = [
  {
    icon: Cpu,
    title: "AI Candidate Screening",
    description:
      "Automatically filter top talent with advanced AI.",
  },
  {
    icon: FileText,
    title: "Smart Resume Analysis",
    description: "Get deep insights into resumes instantly.",
  },
  {
    icon: Scale,
    title: "Bias-Free Hiring",
    description: "Build a fair and inclusive hiring process.",
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    description: "Track performance with powerful insights.",
  },
  {
    icon: Puzzle,
    title: "Seamless Integration",
    description: "Connect with your favorite tools & ATS.",
  },
  {
    icon: Zap,
    title: "Faster Hiring",
    description: "Hire the best talent in less time.",
  },
];

const STEPS = [
  {
    num: 1,
    icon: UserPlus,
    title: "Create Your Account",
    description: "Sign up and set up your hiring needs.",
  },
  {
    num: 2,
    icon: Briefcase,
    title: "Post a Job",
    description: "Tell us what kind of talent you're looking for.",
  },
  {
    num: 3,
    icon: Brain,
    title: "Let AI Work",
    description: "Get matched with the best candidates.",
  },
  {
    num: 4,
    icon: CheckCircle2,
    title: "Hire with Confidence",
    description: "Choose the perfect candidate.",
  },
];

const PLANS = [
  {
    name: "Free",
    subtitle: "Perfect for small teams getting started.",
    monthly: 0,
    yearly: 0,
    popular: false,
    cta: "Get Started",
    features: [
      "Up to 50 AI Credits / Month",
      "Basic Features",
      "Community Support",
    ],
  },
  {
    name: "Starter",
    subtitle: "For growing teams.",
    monthly: 19,
    yearly: 15,
    popular: true,
    cta: "Start Free Trial",
    features: [
      "1,000 AI Credits / Month",
      "Advanced Screening",
      "Priority Support",
    ],
  },
  {
    name: "Pro",
    subtitle: "For ambitious teams.",
    monthly: 49,
    yearly: 39,
    popular: false,
    cta: "Upgrade Now",
    features: [
      "5,000 AI Credits / Month",
      "Advanced Analytics",
      "Dedicated Support",
    ],
  },
  {
    name: "Business",
    subtitle: "For large organizations.",
    monthly: 99,
    yearly: 79,
    popular: false,
    cta: "Contact Sales",
    features: [
      "15,000 AI Credits / Month",
      "Custom Solutions",
      "24/7 Priority Support",
    ],
  },
];

const TESTIMONIALS = [
  {
    quote:
      "\"Hire Senses completely transformed our hiring process. We found top talent faster and saved so much time!\"",
    author: "Rakib Hasan",
    role: "HR Manager, TechVora",
  },
  {
    quote:
      "\"The AI candidate screening is remarkably accurate. Our recruiting team cut time-to-hire by 65% in two months.\"",
    author: "Nadia Rahman",
    role: "Head of People, FinPulse",
  },
  {
    quote:
      "\"Clean, fast, and collaborative. Hiring managers actually enjoy reviewing candidates now.\"",
    author: "Tariq Mahmud",
    role: "CTO, CloudCraft",
  },
];

const FAQS = [
  {
    q: "Is there a free plan?",
    a: "Yes! Our Free plan includes up to 50 AI credits per month, basic screening features, and community support with no credit card required.",
  },
  {
    q: "Can I upgrade anytime?",
    a: "Absolutely. You can upgrade, downgrade, or cancel your subscription at any time directly from your workspace settings.",
  },
  {
    q: "Do you offer refunds?",
    a: "Yes, we offer a 14-day money-back guarantee on all paid plans if Hire Senses isn't the right fit for your team.",
  },
];

export default function LandingPage() {
  const [yearly, setYearly] = useState(false);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [modalOpen, setModalOpen] = useState(false);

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
      const res = await fetch("/api/leads", {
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
    <div className="min-h-screen bg-[#070514] text-slate-100 selection:bg-violet-600/40 overflow-x-hidden">
      {/* Ambient Purple Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/4 w-[600px] h-[600px] bg-violet-700/20 rounded-full blur-[140px]" />
        <div className="absolute top-1/3 -right-32 w-[500px] h-[500px] bg-fuchsia-700/15 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-800/15 rounded-full blur-[140px]" />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#070514]/80 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="#home" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center font-bold text-white text-sm shadow-lg shadow-violet-600/30">
              H
            </div>
            <span className="font-bold text-lg tracking-tight text-white">
              Hire Senses
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm text-slate-300">
            <a href="#home" className="text-white font-medium hover:text-violet-400 transition">
              Home
            </a>
            <a href="#features" className="hover:text-violet-400 transition">
              Features
            </a>
            <a href="#pricing" className="hover:text-violet-400 transition">
              Pricing
            </a>
            <a href="#faq" className="hover:text-violet-400 transition">
              FAQ
            </a>
            <button
              onClick={() => {
                setSubmitted(false);
                setModalOpen(true);
              }}
              className="hover:text-violet-400 transition cursor-pointer"
            >
              Contact
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              aria-label="Theme"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition"
            >
              <Sun className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setSubmitted(false);
                setModalOpen(true);
              }}
              className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white text-sm font-medium px-4 py-2 rounded-full flex items-center gap-1.5 shadow-lg shadow-violet-600/30 transition cursor-pointer"
            >
              Get Started <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-950/80 border border-violet-500/30 text-xs font-medium text-violet-300">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              AI-Powered Hiring Platform
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
              Hire Smarter.
              <br />
              Build{" "}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-purple-300 bg-clip-text text-transparent">
                Stronger.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              Hire Senses helps you find, screen, and hire the best talent with
              the power of AI — faster than ever.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => {
                  setSubmitted(false);
                  setModalOpen(true);
                }}
                className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold text-sm px-6 py-3.5 rounded-full flex items-center gap-2 shadow-xl shadow-violet-600/30 transition cursor-pointer"
              >
                Start Free Trial <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#how-it-works"
                className="px-6 py-3.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-sm font-medium text-white flex items-center gap-2 transition"
              >
                <Play className="w-4 h-4 fill-white" /> Watch Demo
              </a>
            </div>

            <div className="flex items-center gap-3 pt-4">
              <div className="flex -space-x-2">
                {["A", "R", "N", "T"].map((initial, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full border-2 border-[#070514] bg-gradient-to-br from-violet-500 to-indigo-700 flex items-center justify-center text-xs font-bold text-white"
                  >
                    {initial}
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-400">
                Trusted by <span className="text-slate-200 font-semibold">2,000+</span> companies worldwide
              </p>
            </div>
          </div>

          {/* Hero Dashboard Mockup */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-2xl border border-violet-500/30 bg-[#110c24]/90 p-5 shadow-2xl shadow-violet-900/30 backdrop-blur-xl">
              {/* Floating Badge */}
              <div className="absolute -top-4 -right-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-xs font-semibold px-3.5 py-2 rounded-xl shadow-lg flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                Save 70% Hiring Time
              </div>

              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                <div>
                  <p className="text-sm font-semibold text-white">Welcome back!</p>
                  <p className="text-xs text-slate-400">
                    Here&apos;s what&apos;s happening with your hiring.
                  </p>
                </div>
                <span className="text-[11px] px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-300">
                  Last 30 days
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="rounded-xl bg-[#191233] border border-white/10 p-3.5">
                  <p className="text-2xl font-bold text-white">124</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Total Applicants
                  </p>
                  <p className="text-[11px] text-emerald-400 mt-1">↑ 12%</p>
                </div>
                <div className="rounded-xl bg-[#191233] border border-white/10 p-3.5">
                  <p className="text-2xl font-bold text-white">32</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Shortlisted</p>
                  <p className="text-[11px] text-emerald-400 mt-1">↑ 8%</p>
                </div>
                <div className="rounded-xl bg-[#191233] border border-white/10 p-3.5">
                  <p className="text-2xl font-bold text-white">18</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Hired</p>
                  <p className="text-[11px] text-emerald-400 mt-1">↑ 20%</p>
                </div>
              </div>

              <div className="h-24 rounded-xl bg-gradient-to-t from-violet-600/20 to-transparent border border-violet-500/20 flex items-end p-3 gap-2">
                {[35, 55, 45, 70, 60, 85, 75, 95].map((h, idx) => (
                  <div
                    key={idx}
                    style={{ height: `${h}%` }}
                    className="flex-1 rounded-t-md bg-gradient-to-t from-violet-600 to-fuchsia-400/80"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted By */}
      <section className="relative z-10 border-y border-white/5 bg-[#0a071a]/60 py-10">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-xs font-medium uppercase tracking-widest text-slate-400 mb-6">
            Trusted by Leading Companies
          </p>
          <div className="flex flex-wrap items-center justify-center gap-10 sm:gap-16 text-slate-400 font-semibold text-lg">
            <span>Microsoft</span>
            <span>Google</span>
            <span>Meta</span>
            <span>aws</span>
            <span>stripe</span>
            <span>Notion</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-950/80 border border-violet-500/30 text-xs font-medium text-violet-300">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              Powerful Features
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
              Everything You Need in One Platform
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              From AI screening to advanced analytics, Hire Senses gives you the
              tools to hire smarter and faster.
            </p>
            <a
              href="#pricing"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white text-sm font-medium px-5 py-2.5 rounded-full transition"
            >
              Explore Features <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-white/10 bg-[#110c24]/80 p-5 hover:border-violet-500/50 transition"
                >
                  <div className="w-10 h-10 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-semibold text-white mb-1.5">
                    {f.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {f.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-4 space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-violet-950/80 border border-violet-500/30 text-xs font-medium text-violet-300">
              Simple Process
            </span>
            <h2 className="text-3xl font-bold text-white">How It Works?</h2>
            <p className="text-sm text-slate-400">
              Get started in just a few simple steps and experience the future
              of hiring.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="relative rounded-2xl border border-white/10 bg-[#110c24]/80 p-5 text-center"
                >
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-bold mb-3">
                    {step.num}
                  </span>
                  <div className="w-10 h-10 mx-auto rounded-xl bg-white/5 flex items-center justify-center text-violet-300 mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-semibold text-white mb-1">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-400">{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="relative z-10 max-w-7xl mx-auto px-6 py-24">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="inline-block px-3 py-1 rounded-full bg-violet-950/80 border border-violet-500/30 text-xs font-medium text-violet-300">
            Flexible Pricing
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Simple, Transparent Pricing
          </h2>
          <p className="text-sm text-slate-400">
            Choose the perfect plan for your hiring needs. Upgrade anytime.
          </p>

          <div className="inline-flex items-center gap-2 p-1 rounded-full bg-[#110c24] border border-white/10 mt-4">
            <button
              onClick={() => setYearly(false)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                !yearly ? "bg-violet-600 text-white" : "text-slate-400"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                yearly ? "bg-violet-600 text-white" : "text-slate-400"
              }`}
            >
              Yearly <span className="text-emerald-400 ml-1">Save 20%</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl p-6 flex flex-col justify-between border transition ${
                plan.popular
                  ? "bg-gradient-to-b from-violet-950/90 to-[#110c24] border-violet-500 shadow-2xl shadow-violet-700/20"
                  : "bg-[#110c24]/80 border-white/10"
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-[11px] font-semibold px-3 py-0.5 rounded-full">
                  Most Popular
                </span>
              )}

              <div>
                <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                <p className="text-xs text-slate-400 mt-1 mb-5">
                  {plan.subtitle}
                </p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold text-white">
                    ${yearly ? plan.yearly : plan.monthly}
                  </span>
                  <span className="text-xs text-slate-400">/month</span>
                </div>

                <ul className="space-y-2.5 mb-6">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-center gap-2 text-xs text-slate-300"
                    >
                      <Check className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => {
                  setSubmitted(false);
                  setModalOpen(true);
                }}
                className={`w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  plan.popular
                    ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-500 hover:to-fuchsia-500"
                    : "bg-white/5 border border-white/10 text-white hover:bg-white/10"
                }`}
              >
                {plan.cta} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials & FAQ */}
      <section id="faq" className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Testimonials */}
          <div className="space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-violet-950/80 border border-violet-500/30 text-xs font-medium text-violet-300">
              Loved by Professionals
            </span>
            <h2 className="text-3xl font-bold text-white">
              What Our Users Say
            </h2>
            <div className="rounded-2xl border border-white/10 bg-[#110c24]/80 p-6 space-y-4">
              <p className="text-sm text-slate-200 leading-relaxed">
                {TESTIMONIALS[testimonialIdx].quote}
              </p>
              <div className="flex items-center justify-between pt-2">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {TESTIMONIALS[testimonialIdx].author}
                  </p>
                  <p className="text-xs text-slate-400">
                    {TESTIMONIALS[testimonialIdx].role}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setTestimonialIdx((prev) =>
                        prev === 0 ? TESTIMONIALS.length - 1 : prev - 1
                      )
                    }
                    className="p-2 rounded-full border border-white/10 hover:bg-white/10 transition cursor-pointer"
                    aria-label="Previous testimonial"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      setTestimonialIdx((prev) =>
                        prev === TESTIMONIALS.length - 1 ? 0 : prev + 1
                      )
                    }
                    className="p-2 rounded-full border border-white/10 hover:bg-white/10 transition cursor-pointer"
                    aria-label="Next testimonial"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* FAQ */}
          <div className="space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-violet-950/80 border border-violet-500/30 text-xs font-medium text-violet-300">
              FAQ
            </span>
            <h2 className="text-3xl font-bold text-white">Got Questions?</h2>
            <div className="space-y-3">
              {FAQS.map((item, idx) => (
                <div
                  key={item.q}
                  className="rounded-xl border border-white/10 bg-[#110c24]/80 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left text-sm font-medium text-white cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform ${
                        openFaq === idx ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="px-5 pb-4 text-xs text-slate-400 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#05030e] py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center font-bold text-white text-xs">
              H
            </div>
            <span className="font-semibold text-white">Hire Senses</span>
            <span className="text-xs text-slate-500 ml-2">
              Smarter Hiring. Stronger Teams.
            </span>
          </div>
          <p className="text-xs text-slate-500">
            © 2026 Hire Senses. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Lead / Get Started Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#110c24] border border-violet-500/30 p-6 shadow-2xl relative">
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
            <p className="text-xs text-slate-400 mb-5">
              Leave your details and our team will reach out shortly.
            </p>

            {submitted ? (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-sm text-emerald-300 text-center">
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
                  className="w-full bg-[#070514] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <input
                  type="email"
                  required
                  placeholder="Work Email"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  className="w-full bg-[#070514] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <input
                  type="text"
                  placeholder="Company (Optional)"
                  value={leadCompany}
                  onChange={(e) => setLeadCompany(e.target.value)}
                  className="w-full bg-[#070514] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <textarea
                  rows={3}
                  placeholder="Tell us about your hiring needs..."
                  value={leadMessage}
                  onChange={(e) => setLeadMessage(e.target.value)}
                  className="w-full bg-[#070514] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-60 text-white font-semibold text-sm py-2.5 rounded-xl transition cursor-pointer"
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

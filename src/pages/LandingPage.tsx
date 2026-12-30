import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Columns2,
  Layers,
  Link2,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
  Check,
} from "lucide-react";

type MockPin = {
  id: number;
  x: string;
  y: string;
  author: string;
  role: string;
  comment: string;
  status: "open" | "resolved";
};

const MOCK_PINS: MockPin[] = [
  {
    id: 1,
    x: "26%",
    y: "34%",
    author: "Kelly Snyder",
    role: "Client",
    comment: "Bump the icon spacing slightly on the dark lockup.",
    status: "open",
  },
  {
    id: 2,
    x: "72%",
    y: "66%",
    author: "Alex Rivera",
    role: "Agency",
    comment: "Updated kerning and contrast for mobile headers.",
    status: "resolved",
  },
];

export const LandingPage: React.FC = () => {
  const [previewMode, setPreviewMode] = useState<"v1" | "v2" | "compare">("v2");
  const [activePin, setActivePin] = useState<number>(1);

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 font-bold text-white shadow-sm shadow-indigo-600/25 transition-transform group-hover:scale-105">
              R
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Revize
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="transition hover:text-slate-900">
              Features
            </a>
            <a href="#workflow" className="transition hover:text-slate-900">
              How it works
            </a>
            <a href="#compare" className="transition hover:text-slate-900">
              Why Rivize
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
            >
              Start Free
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-slate-50/90 via-white to-white pb-24 pt-16 md:pt-24">
        {/* Subtle grid background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#e2e8f080_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f080_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_65%_55%_at_50%_0%,#000_60%,transparent_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 -z-0 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-6">
          <div className="grid items-center gap-14 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/90 px-3.5 py-1 text-xs font-semibold text-indigo-700 shadow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Built for creative & digital agencies
              </div>

              <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem]">
                Stop collecting design feedback on{" "}
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  WhatsApp.
                </span>
              </h1>

              <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">
                Send one magic link for posters, logos, and campaign creatives.
                Clients drop exact pins, compare every version side by side, and
                approve work inside your included revision rounds.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:-translate-y-0.5 hover:bg-indigo-700"
                >
                  Create Agency Workspace
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                >
                  Log in to Workspace
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Zero client login
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Version compare built in
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Round limit guardrails
                </span>
              </div>
            </div>

            {/* Right Interactive Product Preview */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-2xl shadow-slate-300/50 ring-1 ring-slate-900/5">
                {/* Preview Header */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        Primary Brand Lockup
                      </p>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        2 Viewing
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Round 2 of 3 included · Magic link room
                    </p>
                  </div>

                  {/* Interactive Version Switcher */}
                  <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setPreviewMode("v1")}
                      className={`rounded-md px-2.5 py-1 transition ${
                        previewMode === "v1"
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      v1
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode("v2")}
                      className={`rounded-md px-2.5 py-1 transition ${
                        previewMode === "v2"
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      v2 Latest
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode("compare")}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                        previewMode === "compare"
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      <Columns2 className="h-3 w-3" />
                      Compare
                    </button>
                  </div>
                </div>

                {/* Canvas */}
                {previewMode === "compare" ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="relative flex h-56 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-900 p-4 text-center text-white">
                      <span className="absolute left-2.5 top-2.5 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200">
                        v1 · Previous
                      </span>
                      <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-xl font-bold ring-1 ring-white/20">
                        S
                      </div>
                      <p className="text-sm font-semibold tracking-normal">
                        SHIFTWAVE
                      </p>
                      <p className="mt-1 text-[10px] text-slate-400">
                        Tight kerning · Draft
                      </p>
                    </div>
                    <div className="relative flex h-56 flex-col items-center justify-center rounded-xl border-2 border-indigo-400 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4 text-center text-white">
                      <span className="absolute left-2.5 top-2.5 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
                        v2 · Latest
                      </span>
                      <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/25 text-xl font-bold ring-1 ring-indigo-300/40">
                        S
                      </div>
                      <p className="text-sm font-semibold tracking-[0.22em]">
                        SHIFTWAVE
                      </p>
                      <p className="mt-1 text-[10px] text-indigo-200">
                        Balanced spacing · Updated
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="relative flex h-56 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white">
                    <div className="text-center transition-all">
                      <div
                        className={`mx-auto mb-2.5 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl font-bold ring-1 ${
                          previewMode === "v2"
                            ? "bg-indigo-500/25 ring-indigo-300/40"
                            : "bg-white/10 ring-white/20"
                        }`}
                      >
                        S
                      </div>
                      <p
                        className={`text-lg font-semibold transition-all ${
                          previewMode === "v2"
                            ? "tracking-[0.22em]"
                            : "tracking-normal"
                        }`}
                      >
                        SHIFTWAVE
                      </p>
                      <p className="mt-0.5 text-xs text-indigo-200/80">
                        {previewMode === "v2"
                          ? "Brand Concept · v2 (Spacing Fixed)"
                          : "Brand Concept · v1 (Initial Draft)"}
                      </p>
                    </div>

                    {/* Interactive Transparent Hollow-Ring Pins */}
                    {MOCK_PINS.map((pin) => {
                      const isSelected = activePin === pin.id;
                      return (
                        <button
                          key={pin.id}
                          type="button"
                          onClick={() => setActivePin(pin.id)}
                          style={{ left: pin.x, top: pin.y }}
                          className={`group absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 bg-transparent transition-transform ${
                            isSelected
                              ? "scale-125 border-indigo-400 ring-4 ring-indigo-400/40"
                              : "border-white/90 ring-1 ring-slate-900/40 hover:scale-110"
                          }`}
                        >
                          <span
                            className={`absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white shadow ${
                              isSelected ? "bg-indigo-500" : "bg-slate-800"
                            }`}
                          >
                            {pin.id}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Comment Thread */}
                <div className="mt-3 space-y-2">
                  {MOCK_PINS.map((pin) => {
                    const isSelected = activePin === pin.id;
                    return (
                      <div
                        key={pin.id}
                        onClick={() => {
                          setActivePin(pin.id);
                          if (previewMode === "compare") setPreviewMode("v2");
                        }}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition ${
                          isSelected
                            ? "border-indigo-200 bg-indigo-50/70"
                            : "border-slate-100 bg-slate-50 hover:bg-slate-100/70"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                            isSelected ? "bg-indigo-600" : "bg-slate-500"
                          }`}
                        >
                          {pin.id}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span>
                              <span className="font-semibold text-slate-900">
                                {pin.author}
                              </span>{" "}
                              <span className="text-slate-400">
                                · {pin.role}
                              </span>
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase ${
                                pin.status === "resolved"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {pin.status}
                            </span>
                          </div>
                          <p className="mt-0.5 text-slate-600">{pin.comment}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Before / After Comparison */}
      <section id="compare" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Why agencies switch
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Replace messy feedback loops with one clean room
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {/* Old Way */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
              <X className="h-3.5 w-3.5" />
              Before Rivize
            </span>
            <ul className="mt-5 space-y-3.5 text-sm text-slate-600">
              {[
                "Screenshots and voice notes buried in WhatsApp groups",
                '"Move that text a little up" — with zero visual context',
                "Clients losing track of whether they're reviewing v1 or v3",
                "Endless unpaid tweak rounds beyond the project scope",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* New Way */}
          <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/50 p-7 shadow-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <Check className="h-3.5 w-3.5" />
              With Rivize
            </span>
            <ul className="mt-5 space-y-3.5 text-sm text-slate-700">
              {[
                "One shareable magic link—clients review without creating an account",
                "Transparent hollow-ring pins tied to exact coordinates on the asset",
                "Side-by-side version comparison so fixes are unmistakable",
                "Built-in revision round limits and timestamped client sign-off",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section
        id="features"
        className="border-y border-slate-100 bg-slate-50/60 py-20"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
              Features
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Everything your agency needs to approve assets faster
            </h2>
            <p className="mt-2.5 text-slate-600">
              Purpose-built to eliminate scattered comments, version confusion,
              and scope creep.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 transition group-hover:bg-indigo-600 group-hover:text-white">
                <MessageSquare className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                Click-to-Pin Feedback
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Clients click right on logos, posters, or creatives to drop
                numbered pins with real-time presence and threaded comments.
              </p>
            </div>

            <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100 transition group-hover:bg-emerald-600 group-hover:text-white">
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                Version History & Compare
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Stack v1, v2, and v3 inside one link. Clients toggle between
                versions or view them side by side to verify every fix.
              </p>
            </div>

            <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-200 hover:shadow-md">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-100 transition group-hover:bg-amber-500 group-hover:text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                Revision Round Guardrails
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Display included rounds upfront and capture clear approval
                history to protect your team’s time and agency margins.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="workflow" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            How it works
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            From upload to sign-off in three steps
          </h2>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: UploadCloud,
              title: "Upload your deliverable",
              desc: "Create a client workspace, upload your creative asset, and set how many revision rounds are included.",
            },
            {
              step: "02",
              icon: Link2,
              title: "Share one magic link",
              desc: "Send the client room link over WhatsApp or email. Clients open it instantly—no signup or password needed.",
            },
            {
              step: "03",
              icon: CheckCircle2,
              title: "Iterate & get approval",
              desc: "Upload v2 based on pinned feedback, let clients compare before vs. after side by side, and lock the final version.",
            },
          ].map(({ step, icon: Icon, title, desc }) => (
            <div key={step} className="relative flex flex-col">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold tracking-widest text-slate-400">
                  STEP {step}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-8 py-14 text-center text-white shadow-xl md:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-64 w-96 -translate-x-1/2 rounded-full bg-indigo-500/30 blur-3xl"
          />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to ship client approvals faster?
            </h2>
            <p className="mt-3 text-base text-slate-300">
              Set up your agency workspace in under a minute and send your first
              magic link today.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-slate-100"
              >
                Create Agency Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Log in
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-xs text-slate-500 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600 text-[11px] font-bold text-white">
              R
            </div>
            <span className="font-semibold text-slate-800">Rivize</span>
            <span>· Client Proofing & Approvals for Agencies</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#features" className="hover:text-slate-800">
              Features
            </a>
            <a href="#workflow" className="hover:text-slate-800">
              How it works
            </a>
            <span>© {new Date().getFullYear()} Rivize</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

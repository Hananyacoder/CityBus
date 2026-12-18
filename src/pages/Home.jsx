import { useEffect, useState } from "react";
import { FiArrowRight, FiBell, FiClock, FiMapPin, FiNavigation, FiSearch, FiShield, FiTruck } from "react-icons/fi";
import { useLocation } from "react-router-dom";
import Button from "../components/ui/Button.jsx";

const locations = ["Kadapa", "Rajampet"];

const features = [
  {
    icon: FiNavigation,
    title: "Live bus tracking",
    description: "See how live location sharing could help you follow your bus along the way.",
  },
  {
    icon: FiClock,
    title: "Estimated arrival time",
    description: "Get a clearer idea of when your bus may arrive with easy-to-read updates.",
  },
  {
    icon: FiMapPin,
    title: "Route information",
    description: "Explore local routes and stops in one simple, convenient place.",
  },
  {
    icon: FiBell,
    title: "Travel alerts",
    description: "Keep up with service notices that can help you plan your next journey.",
  },
];

const steps = [
  { number: "01", title: "Search your bus", description: "Choose your starting point and destination." },
  { number: "02", title: "Track its location", description: "Follow your journey with clear, helpful updates." },
  { number: "03", title: "Reach your destination", description: "Travel with more confidence, all the way there." },
];

export default function Home() {
  const { hash } = useLocation();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [searchResult, setSearchResult] = useState(false);

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth" }));
  }, [hash]);

  function handleSearch(event) {
    event.preventDefault();
    setSearchResult(true);
  }

  return (
    <>
      <section className="bg-hero relative overflow-hidden">
        <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-24">
          <div className="relative z-10 motion-rise">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3.5 py-2 text-xs font-bold text-brand-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Made for Kadapa &amp; Rajampet
            </div>
            <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Your Bus Journey, <span className="text-brand-600">Connected.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Make local travel feel simpler. Explore routes, follow bus journeys, and stay up to date with a smarter way to move around your community.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-semibold text-slate-600">
              <span className="inline-flex items-center gap-2"><FiShield className="text-brand-600" aria-hidden="true" /> Passenger-first</span>
              <span className="inline-flex items-center gap-2"><FiMapPin className="text-brand-600" aria-hidden="true" /> Local routes</span>
            </div>

            <form onSubmit={handleSearch} className="mt-9 rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_20px_60px_rgba(27,62,105,0.12)] sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-extrabold text-ink">Where are you headed?</h2>
                  <p className="mt-1 text-xs text-slate-400">Choose a sample location to preview a journey</p>
                </div>
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-amber-700">Sample</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold text-slate-600">Starting location</span>
                  <select
                    value={from}
                    onChange={(event) => { setFrom(event.target.value); setSearchResult(false); }}
                    required
                    className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                  >
                    <option value="" disabled>Select a city</option>
                    {locations.map((location) => <option key={location} value={location}>{location}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold text-slate-600">Destination</span>
                  <select
                    value={to}
                    onChange={(event) => { setTo(event.target.value); setSearchResult(false); }}
                    required
                    className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                  >
                    <option value="" disabled>Select a city</option>
                    {locations.map((location) => <option key={location} value={location}>{location}</option>)}
                  </select>
                </label>
                <button type="submit" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-bold text-white transition hover:bg-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
                  <FiSearch aria-hidden="true" /> Search
                </button>
              </div>
              {searchResult && (
                <p role="status" className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-700">
                  Sample journey: {from} to {to}. Live buses and schedules are not connected yet.
                </p>
              )}
            </form>
            <p className="mt-4 text-xs leading-5 text-slate-400">CityBus is a project preview. Routes, tracking, and schedules shown are sample information only.</p>
          </div>

          <div className="relative mx-auto w-full max-w-[540px] motion-rise motion-delay">
            <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-blue-200/50 blur-3xl" />
            <div className="relative overflow-hidden rounded-[30px] border border-white/80 bg-white p-3 shadow-[0_30px_90px_rgba(27,62,105,0.18)] sm:p-4">
              <div className="relative min-h-[350px] overflow-hidden rounded-[23px] bg-[#edf4f9] p-5 sm:min-h-[430px] sm:p-7">
                <div className="absolute inset-0 opacity-70" aria-hidden="true">
                  <div className="absolute left-[13%] top-[-10%] h-[125%] w-[18px] rotate-[29deg] rounded-full bg-white" />
                  <div className="absolute left-[55%] top-[-15%] h-[140%] w-[12px] -rotate-[27deg] rounded-full bg-white" />
                  <div className="absolute left-[-10%] top-[35%] h-[14px] w-[125%] rotate-[14deg] rounded-full bg-white" />
                  <div className="absolute left-[-8%] top-[73%] h-[18px] w-[120%] -rotate-[9deg] rounded-full bg-white" />
                  <div className="absolute left-[35%] top-[-10%] h-[125%] w-[4px] rotate-[29deg] border-l-2 border-dashed border-blue-200" />
                  <div className="absolute left-[70%] top-[-10%] h-[130%] w-[4px] -rotate-[27deg] border-l-2 border-dashed border-blue-200" />
                </div>
                <div className="relative flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-400">Local network</p>
                    <p className="mt-1 text-lg font-extrabold text-ink">A route, at a glance</p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wide text-slate-500 shadow-sm">Illustration</span>
                </div>
                <div className="relative mt-8 h-[220px] sm:mt-10 sm:h-[260px]" aria-label="Illustration of a sample bus route">
                  <svg className="absolute inset-0 h-full w-full" viewBox="0 0 450 250" fill="none" aria-hidden="true">
                    <path d="M75 199C114 168 115 131 181 133C235 135 220 77 283 91C333 102 322 51 388 45" stroke="#2475DB" strokeWidth="8" strokeLinecap="round" />
                    <path d="M75 199C114 168 115 131 181 133C235 135 220 77 283 91C333 102 322 51 388 45" stroke="white" strokeWidth="2" strokeLinecap="round" strokeDasharray="7 9" />
                  </svg>
                  <span className="absolute left-[12%] top-[72%] grid h-10 w-10 place-items-center rounded-full border-4 border-white bg-brand-600 text-white shadow-lg"><FiMapPin size={16} aria-hidden="true" /></span>
                  <span className="absolute left-[38%] top-[44%] grid h-8 w-8 place-items-center rounded-full border-[3px] border-white bg-sky-400 shadow-md" />
                  <span className="absolute left-[61%] top-[27%] grid h-8 w-8 place-items-center rounded-full border-[3px] border-white bg-sky-400 shadow-md" />
                  <span className="absolute right-[8%] top-[6%] grid h-10 w-10 place-items-center rounded-full border-4 border-white bg-emerald-500 text-white shadow-lg"><FiNavigation size={15} aria-hidden="true" /></span>
                  <span className="absolute left-[5%] top-[91%] rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 shadow-sm">Kadapa</span>
                  <span className="absolute right-0 top-[-1%] rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 shadow-sm">Rajampet</span>
                </div>
                <div className="relative mt-1 flex items-center justify-between rounded-2xl bg-white px-4 py-3.5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><FiTruck size={18} aria-hidden="true" /></span>
                    <div><p className="text-sm font-bold text-ink">Your local bus network</p><p className="mt-0.5 text-xs text-slate-400">Sample route illustration</p></div>
                  </div>
                  <FiArrowRight className="text-brand-600" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="scroll-mt-24 mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">Travel made simpler</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Everything you need for the journey.</h2>
          <p className="mt-4 text-base leading-7 text-slate-500">A friendly place to find the details that make getting around feel easier.</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, description }, index) => (
            <article key={title} className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(27,62,105,0.12)]">
              <span className={`grid h-12 w-12 place-items-center rounded-2xl ${index === 3 ? "bg-amber-50 text-amber-600" : "bg-brand-50 text-brand-600"} transition-transform duration-300 group-hover:scale-105`}>
                <Icon size={21} aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-extrabold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 md:grid-cols-[0.8fr_1.2fr] md:items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">How it works</p>
            <h2 className="mt-3 max-w-md text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Three simple steps. One smoother journey.</h2>
            <p className="mt-4 max-w-md text-base leading-7 text-slate-500">CityBus brings the important parts of your trip together, so you can focus on getting where you need to go.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {steps.map(({ number, title, description }) => (
              <article key={number} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <span className="text-sm font-extrabold tracking-widest text-brand-600">{number}</span>
                <h3 className="mt-4 font-extrabold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="routes" className="scroll-mt-24 mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">Local routes</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Start with your community.</h2>
            <p className="mt-3 max-w-xl text-base leading-7 text-slate-500">Explore a sample connection between Kadapa and Rajampet. This preview does not show verified route or timetable data.</p>
          </div>
          <span className="w-fit rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-800">Sample route only</span>
        </div>
        <article className="mt-8 flex flex-col gap-5 rounded-3xl border border-slate-100 bg-white p-5 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600"><FiMapPin size={22} aria-hidden="true" /></span>
            <div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Sample connection</p><h3 className="mt-1 text-lg font-extrabold text-ink">Kadapa <span className="px-1 text-brand-500">to</span> Rajampet</h3></div>
          </div>
          <p className="max-w-md text-sm leading-6 text-slate-500">A local journey preview to demonstrate how route information may appear. No service times or live locations are provided.</p>
          <a href="#tracking" className="inline-flex shrink-0 items-center gap-2 text-sm font-extrabold text-brand-600 transition hover:text-brand-700">Explore tracking <FiArrowRight aria-hidden="true" /></a>
        </article>
      </section>

      <section id="tracking" className="scroll-mt-24 bg-brand-50/70">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">Track your bus</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">A clearer view of your bus journey.</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">Live tracking is part of the CityBus vision. This preview uses sample information only and is not connected to buses or operator systems.</p>
          </div>
          <Button to="/register">Get started <FiArrowRight aria-hidden="true" /></Button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">Working together</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Supporting every kind of operator.</h2>
          <p className="mt-4 text-base leading-7 text-slate-500">CityBus is designed to make local transport information easier to explore.</p>
        </div>
        <div className="mt-9 grid gap-4 sm:grid-cols-2">
          <article className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-card">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><FiTruck size={22} aria-hidden="true" /></span>
            <div><h3 className="font-extrabold text-ink">APSRTC</h3><p className="mt-1 text-sm text-slate-500">Public transport operator · example</p></div>
          </article>
          <article className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-card">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-50 text-sky-600"><FiNavigation size={22} aria-hidden="true" /></span>
            <div><h3 className="font-extrabold text-ink">Private bus operators</h3><p className="mt-1 text-sm text-slate-500">Local services · example category</p></div>
          </article>
        </div>
        <p className="mt-4 text-center text-xs text-slate-400">Operator names are examples only. CityBus is not affiliated with or endorsed by any operator.</p>
      </section>
    </>
  );
}

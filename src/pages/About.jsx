import { FiBell, FiMap, FiUsers } from "react-icons/fi";
import Button from "../components/ui/Button.jsx";

const principles = [
  {
    icon: FiMap,
    title: "Routes made clearer",
    text: "Bring route and stop information into a layout that feels simple to explore, not difficult to decode.",
  },
  {
    icon: FiBell,
    title: "Updates that matter",
    text: "Explore how timely service alerts could help passengers plan with more confidence.",
  },
  {
    icon: FiUsers,
    title: "Designed for everyone",
    text: "Create an approachable experience for daily commuters, students, visitors, and local operators.",
  },
];

export default function About() {
  return (
    <div>
      <section className="bg-hero">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">About CityBus</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">Better journeys begin with better information.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            CityBus is a student-built platform concept exploring how technology can make local public transport easier to navigate.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1fr_0.8fr] md:items-center md:py-20">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">Our purpose</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink">Local travel deserves a thoughtful digital experience.</h2>
          <p className="mt-5 leading-7 text-slate-500">
            We are shaping a simple place where passengers can explore bus routes, understand their options, and stay informed. The initial project concept is designed around the communities of Kadapa and Rajampet, Andhra Pradesh.
          </p>
          <p className="mt-4 leading-7 text-slate-500">
            The platform is intended to support information from public and private operators. This demonstration does not publish verified schedules or represent any transport operator.
          </p>
        </div>
        <div className="rounded-3xl border border-brand-100 bg-brand-50 p-7 sm:p-9">
          <span className="text-4xl font-extrabold tracking-tight text-brand-600">One journey</span>
          <p className="mt-2 text-2xl font-extrabold text-ink">A more connected city.</p>
          <div className="mt-7 h-px bg-brand-100" />
          <p className="mt-6 text-sm leading-6 text-slate-600">
            A scalable cloud platform vision, starting with a friendly and accessible experience for local passengers.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-brand-700">Passenger-first</span>
            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-brand-700">Community-minded</span>
            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-brand-700">Built to grow</span>
          </div>
        </div>
      </section>
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="max-w-xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">What guides us</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink">Useful by design.</h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {principles.map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-2xl border border-slate-100 bg-white p-6">
                <Icon className="text-brand-600" size={23} aria-hidden="true" />
                <h3 className="mt-4 font-extrabold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
              </article>
            ))}
          </div>
          <div className="mt-10"><Button to="/contact">Talk to our team</Button></div>
        </div>
      </section>
    </div>
  );
}

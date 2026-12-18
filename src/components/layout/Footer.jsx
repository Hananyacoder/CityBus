import { FiArrowUpRight, FiMapPin } from "react-icons/fi";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link to="/" className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight text-ink">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-base text-white">C</span>
            city<span className="-ml-2 text-brand-600">bus</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-500">
            CityBus is a local public transport platform concept for Kadapa and Rajampet, designed to make bus journeys easier to explore.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-ink">Services</h2>
          <div className="mt-4 flex flex-col gap-3 text-sm text-slate-500">
            <Link className="hover:text-brand-600" to="/track">Bus tracking</Link>
            <Link className="hover:text-brand-600" to="/#routes">Route information</Link>
            <Link className="hover:text-brand-600" to="/contact">Contact</Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-bold text-ink">About CityBus</h2>
          <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-slate-500">
            <FiMapPin className="mt-1 shrink-0 text-brand-600" aria-hidden="true" />
            Kadapa &amp; Rajampet, Andhra Pradesh
          </p>
          <p className="mt-3 text-sm leading-6 text-slate-500">Sample information only. Live bus services are not connected.</p>
          <Link to="/register" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-700">
            Register <FiArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="border-t border-slate-100">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-slate-400 sm:px-8 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} CityBus. All rights reserved.</p>
          <p>Route and service information shown here is illustrative only.</p>
        </div>
      </div>
    </footer>
  );
}

import { FiArrowUpRight, FiMapPin, FiNavigation } from "react-icons/fi";
import { Link } from "react-router-dom";

export default function AuthLayout({
  eyebrow,
  title,
  description,
  footerText,
  footerLink,
  footerLabel,
  children,
}) {
  return (
    <section className="bg-hero px-5 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[30px] border border-white/80 bg-white shadow-[0_24px_80px_rgba(27,62,105,0.12)] lg:grid-cols-[0.88fr_1.12fr]">
        <aside className="relative hidden min-h-[650px] overflow-hidden bg-[#123e78] p-9 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
          <div className="absolute -right-28 -top-20 h-80 w-80 rounded-full border-[1px] border-white/10" />
          <div className="absolute -right-16 -top-8 h-56 w-56 rounded-full border-[1px] border-white/10" />
          <div className="relative">
            <Link to="/" className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15">C</span>
              city<span className="-ml-2 text-sky-300">bus</span>
            </Link>
            <p className="mt-16 text-xs font-extrabold uppercase tracking-[0.2em] text-sky-200">{eyebrow}</p>
            <h2 className="mt-4 max-w-sm text-3xl font-extrabold leading-tight tracking-tight xl:text-4xl">Move around your city with confidence.</h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-blue-100/80">One place for a more connected local bus journey in Kadapa and Rajampet.</p>
          </div>

          <div className="relative rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100/70">Local network</p>
                <p className="mt-1 font-extrabold">Your journey, connected</p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-sky-200">
                <FiNavigation size={19} aria-hidden="true" />
              </span>
            </div>
            <div className="mt-5 flex items-center gap-3 text-xs font-semibold text-blue-50">
              <span className="inline-flex items-center gap-1.5"><FiMapPin aria-hidden="true" /> Kadapa</span>
              <span className="h-px flex-1 border-t border-dashed border-sky-200/60" />
              <span className="inline-flex items-center gap-1.5"><FiMapPin aria-hidden="true" /> Rajampet</span>
            </div>
            <p className="mt-4 text-[10px] text-blue-100/60">Sample locations · Live services are not connected</p>
          </div>
        </aside>

        <div className="p-6 sm:p-9 lg:p-11 xl:p-14">
          <div className="mx-auto max-w-md">
            <div className="mb-8 text-center lg:text-left">
              <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-brand-600 text-lg font-extrabold text-white lg:hidden">C</span>
              <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">{eyebrow}</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink">{title}</h1>
              <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
            </div>
            {children}
            <p className="mt-7 text-center text-sm text-slate-500">
              {footerText}{" "}
              <Link to={footerLink} className="inline-flex items-center gap-1 font-bold text-brand-600 hover:text-brand-700">
                {footerLabel}<FiArrowUpRight aria-hidden="true" />
              </Link>
            </p>
            <p className="mt-5 text-center text-[11px] leading-5 text-slate-400">
              Frontend preview only. Your details are not sent or stored.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from "react";
import { FiMail, FiMapPin, FiMessageCircle } from "react-icons/fi";
import FormField from "../components/ui/FormField.jsx";

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <section className="bg-hero">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">Get in touch</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">We’d love to hear from you.</h1>
          <p className="mt-4 text-base leading-7 text-slate-500">Have feedback, a question, or an idea for CityBus? Send a note to our project team.</p>
        </div>
        <div className="mt-10 grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="space-y-4">
            <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><FiMail size={19} aria-hidden="true" /></span>
              <h2 className="mt-4 font-extrabold text-ink">Project enquiries</h2>
              <p className="mt-1 text-sm leading-6 text-slate-500">Use the form to share a message with the CityBus student project team.</p>
            </article>
            <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><FiMapPin size={19} aria-hidden="true" /></span>
              <h2 className="mt-4 font-extrabold text-ink">Our project region</h2>
              <p className="mt-1 text-sm leading-6 text-slate-500">The first concept focuses on Kadapa and Rajampet, Andhra Pradesh.</p>
            </article>
            <div className="flex items-start gap-3 rounded-2xl bg-brand-50 p-5 text-sm leading-6 text-brand-800">
              <FiMessageCircle className="mt-0.5 shrink-0" aria-hidden="true" />
              <p>This demo form shows a local confirmation only. It does not send or store your message.</p>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5 rounded-3xl border border-slate-100 bg-white p-6 shadow-card sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="name" label="Your name" placeholder="Name" autoComplete="name" required />
              <FormField id="email" label="Email address" type="email" placeholder="you@example.com" autoComplete="email" required />
            </div>
            <div className="space-y-2">
              <label htmlFor="subject" className="block text-sm font-semibold text-slate-700">Subject</label>
              <select id="subject" name="subject" className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100">
                <option>General question</option>
                <option>Feedback or suggestion</option>
                <option>Project collaboration</option>
              </select>
            </div>
            <div className="space-y-2">
              <label htmlFor="message" className="block text-sm font-semibold text-slate-700">Your message</label>
              <textarea id="message" name="message" rows="5" required placeholder="How can we help?" className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100" />
            </div>
            <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-700 sm:w-auto">
              Send message
            </button>
            {submitted && <p role="status" className="text-sm font-semibold text-emerald-700">Thanks for reaching out. Your demo message is ready, but hasn’t been sent.</p>}
          </form>
        </div>
      </div>
    </section>
  );
}

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Phone, Clock, ArrowLeft, CheckCircle, ArrowRight } from 'lucide-react';

const ContactPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* ── Nav ── */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
          >
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900 tracking-tight">ReconcileIQ</span>
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors"
            >
              Get a Demo
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 text-white py-20">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="relative max-w-3xl mx-auto px-6 text-center">
          <p className="text-sm font-semibold text-blue-300 uppercase tracking-widest mb-4">
            Direct Contact
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-5">
            Talk to a real person,{' '}
            <span className="bg-gradient-to-r from-blue-300 to-cyan-300 bg-clip-text text-transparent">
              today
            </span>
          </h1>
          <p className="text-blue-100/70 text-lg max-w-xl mx-auto">
            Questions about ReconcileIQ? Ready to get your team set up? Reach out to Ross directly —
            no bots, no wait queues.
          </p>
        </div>
      </section>

      {/* ── Contact cards ── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-3xl mx-auto px-6">
          <div className="grid sm:grid-cols-2 gap-6">
            {/* Email card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 flex flex-col gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                <Mail className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1">
                  Email
                </p>
                <a
                  href="mailto:lross@paintbrushmarketing.net"
                  className="text-lg font-bold text-blue-600 hover:text-blue-700 transition-colors break-all"
                >
                  lross@paintbrushmarketing.net
                </a>
                <p className="mt-2 text-sm text-gray-500">
                  Send us a message and we'll get back to you within one business day.
                </p>
              </div>
              <a
                href="mailto:lross@paintbrushmarketing.net"
                className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
              >
                Send an email <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            {/* Phone card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 flex flex-col gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
                <Phone className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1">
                  Phone
                </p>
                <a
                  href="tel:+18135166801"
                  className="text-lg font-bold text-gray-900 hover:text-blue-600 transition-colors"
                >
                  813-516-6801
                </a>
                <p className="mt-2 text-sm text-gray-500">
                  Prefer a quick call? We're available during business hours.
                </p>
                <div className="mt-3 flex items-center gap-2 text-xs text-emerald-600 font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  Mon–Fri, 9 AM – 6 PM ET
                </div>
              </div>
              <a
                href="tel:+18135166801"
                className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 hover:text-emerald-700 transition-colors"
              >
                Call now <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Who you're talking to */}
          <div className="mt-8 bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-extrabold text-xl flex-shrink-0">
                R
              </div>
              <div>
                <p className="font-bold text-gray-900 text-lg">Ross</p>
                <p className="text-sm text-blue-600 font-medium">Digital Marketer · ReconcileIQ</p>
                <p className="mt-2 text-sm text-gray-500 leading-relaxed">
                  Ross helps accounting teams and finance departments get the most out of ReconcileIQ.
                  Whether you need onboarding support, a custom demo, or just have questions — he's
                  your direct line.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <section className="py-16 bg-white border-t border-gray-100">
        <div className="max-w-xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-extrabold text-gray-900 mb-3">
            Rather see it for yourself?
          </h2>
          <p className="text-gray-500 mb-8">
            Jump straight into the live dashboard — no login required.
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="group inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-base px-8 py-4 rounded-xl transition-colors shadow-lg shadow-blue-200"
          >
            Open the Demo Dashboard
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-slate-900 text-white py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-white/40">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded-md flex items-center justify-center">
              <CheckCircle className="w-3 h-3 text-white" />
            </div>
            <span className="font-semibold text-white/70">ReconcileIQ</span>
          </div>
          <p>© {new Date().getFullYear()} ReconcileIQ. All rights reserved.</p>
          <button
            onClick={() => navigate('/')}
            className="text-blue-400 hover:text-blue-300 transition-colors"
          >
            Back to Home
          </button>
        </div>
      </footer>
    </div>
  );
};

export default ContactPage;

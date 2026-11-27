import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, CheckCircle2, Lock, ShieldCheck, Users } from 'lucide-react';
import { USE_MOCK_API } from '@/constants';
import { apiClient } from '@/services';
import { registerNavigator } from '@/utils';
import { Header } from './Header';
import { Footer } from './Footer';
import { PricingSection } from './Component/PricingSection';

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: '16-Role Access Matrix',
    description:
      'Org, project, and external portal roles isolated across five dedicated application shells.',
  },
  {
    icon: Lock,
    title: 'Field-Level Redaction',
    description:
      'Billing rates, margins, and internal notes are stripped server-side before reaching external roles.',
  },
  {
    icon: Users,
    title: 'Plan-Gated Capabilities',
    description:
      'Pick Starter, Professional, Enterprise, or Sovereign to unlock governance workflows automatically.',
  },
];

export function LandingPage() {
  const navigate = useNavigate();

  useEffect(() => {
    registerNavigator(navigate);
    return () => registerNavigator(null);
  }, [navigate]);

  const handleLogin = () => {
    navigate('/login');
  };

  const handleSelectPlan = async (plan) => {
    const planTier = plan?.planTier || 'starter';
    if (USE_MOCK_API) {
      await apiClient('/demo/simulate', {
        method: 'POST',
        body: { action: 'set_plan', planTier },
        skipAuthRedirect: true,
      }).catch(() => null);
    }
    toast.success(`Selected ${plan?.name || planTier} plan — continue to sign in`);
    navigate(`/login?plan=${encodeURIComponent(planTier)}`);
  };

  const scrollToPricing = () => {
    const target = document.getElementById('pricing');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header onLogin={handleLogin} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#1e5b96] via-[#1b5085] to-[#143d66] text-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-sky-100 backdrop-blur-xs">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                PLAN IQ · Enterprise Delivery &amp; RBAC Platform
              </span>
              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-tight">
                Project governance with ironclad role &amp; tenant boundaries
              </h1>
              <p className="mt-5 text-base leading-relaxed text-sky-100/90 sm:text-lg">
                Unify engineering sprints, portfolio oversight, client portals, and immutable audit
                trails in one workspace — pick your tier below to launch your sign-in session.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                <button
                  type="button"
                  onClick={scrollToPricing}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#1e5b96] shadow-md transition hover:bg-slate-50 active:scale-95 cursor-pointer"
                >
                  Choose a plan
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleLogin}
                  className="inline-flex w-full sm:w-auto items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20 active:scale-95 cursor-pointer"
                >
                  Sign in to workspace
                </button>
              </div>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-xs"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h2 className="mt-4 text-base font-bold text-white">{item.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-sky-100/85">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pricing Section (from src/Landing/Component) */}
        <PricingSection onSelectPlan={handleSelectPlan} onContactSales={handleSelectPlan} />
      </main>

      <Footer onLogin={handleLogin} />
    </div>
  );
}

export default LandingPage;
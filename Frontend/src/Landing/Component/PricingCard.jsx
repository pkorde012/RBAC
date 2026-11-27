
import { Link } from 'react-router-dom';
import { Odometer } from './Odometer';
import { trackEvent } from '../../utils/analytics';
import { scrollToTopInstant } from '../../utils/scroll';

export function PricingCard({
  name,
  planTier,
  price,
  description,
  audience,
  features = [],
  popular = false,
  isCustomPrice = false,
  currency = 'INR',
  isAnnual = false,
  isHovered = false,
  isOtherHovered = false,
  onHover,
  onLeave,
  onSelectPlan,
  onContactSales,
  className = '',
}) {
  const isFree = name === 'Free';
  const resolvedTier = planTier || name.toLowerCase();
  const loginTarget = `/login?plan=${encodeURIComponent(resolvedTier)}`;

  const handlePlanClick = (e, action) => {
    trackEvent('pricing_plan_click', { plan: name, currency, ...(action ? { action } : {}) });
    scrollToTopInstant();
    const handler = isCustomPrice ? onContactSales || onSelectPlan : onSelectPlan;
    if (typeof handler === 'function') {
      e.preventDefault();
      handler({ name, planTier: resolvedTier, isCustomPrice });
    }
  };
  // Dynamic card styling based on hover states and recommended status
  let cardStateClasses;
  if (isHovered) {
    cardStateClasses = popular
      ? 'z-30 border-2 border-[#2565AB] ring-4 ring-[#2565AB]/20 shadow-2xl -translate-y-3 scale-[1.02] lg:scale-[1.05]'
      : 'z-30 border-2 border-[#2565AB] ring-4 ring-[#2565AB]/15 shadow-2xl -translate-y-3 scale-[1.02] lg:scale-[1.04]';
  } else if (isOtherHovered) {
    cardStateClasses =
      'z-0 border border-slate-200/60 opacity-60 scale-[0.98] shadow-xs';
  } else {
    // Normal state when no card is hovered
    cardStateClasses = popular
      ? 'z-10 border-2 border-[#2565AB] shadow-2xl lg:scale-105'
      : 'z-0 border border-slate-200 shadow-md lg:scale-100 hover:border-slate-300';
  }

  return (
    <article
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      className={`relative h-full flex flex-col rounded-[20px] bg-white px-6 py-8 sm:px-8 sm:py-10 transition-all duration-300 ${cardStateClasses} ${className}`}
    >
      {popular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-md bg-[#2565AB] px-6 py-1.5 text-sm font-medium text-white shadow-sm z-20">
          Most Popular
        </div>
      )}

      <div className="text-center mt-4">
        <h3 className="text-2xl sm:text-3xl font-bold text-[#111827]">
          {name}
        </h3>
        <p className="mx-auto mt-4 flex min-h-[3.75rem] max-w-[240px] items-start justify-center text-sm leading-relaxed text-slate-600">
          <span>{audience || description}</span>
        </p>
      </div>

      <div className="my-8 sm:my-10 flex flex-col items-center justify-center gap-1">
        {isCustomPrice ? (
          <>
            <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111827] leading-[1.14]">
              {price}
            </span>
            <span className="text-xs text-slate-600 font-medium">
              Tailored to your organisation
            </span>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline justify-center gap-x-1 gap-y-0.5">
              <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111827]">
                <Odometer value={price} />
              </span>
              <span className="text-sm font-medium text-slate-600">{isFree ? 'Free forever' : '/ user / month'}</span>
              {currency === 'INR' && !isFree && <span className="text-xs font-semibold text-slate-500">+ GST</span>}
            </div>
            {isAnnual && !isFree && <span className="text-xs text-emerald-700 font-semibold">Billed annually — 2 months free</span>}
          </>
        )}
      </div>

      <ul className="mb-10 flex-grow space-y-4 text-sm text-slate-600">
        {features.map((feature) => (
          <li className="flex items-start gap-3.5" key={feature}>
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#2565AB] text-[#2565AB]"
            >
              <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {isCustomPrice ? (
        <Link
          to={loginTarget}
          aria-label={`Contact sales about ${name} plan`}
          onClick={(e) => handlePlanClick(e, 'contact_sales')}
          className="mt-auto block w-full rounded-lg border border-[#2565AB] bg-white py-3 text-center text-sm font-semibold text-[#2565AB] transition-all duration-200 hover:bg-[#2565AB] hover:text-white shadow-2xs"
        >
          Contact sales
        </Link>
      ) : (
        <Link
          to={loginTarget}
          aria-label={`Start free trial with ${name} plan`}
          onClick={(e) => handlePlanClick(e)}
          className={`mt-auto block w-full rounded-lg py-3 text-center text-sm font-semibold transition-all duration-200 ${
            popular
              ? 'bg-[#2565AB] text-white hover:bg-[#1e528b] shadow-sm hover:shadow-md'
              : 'border border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-[#1e528b] hover:text-white'
          }`}
        >
          Start Free Trial
        </Link>
      )}
    </article>
  );
}

export default PricingCard;

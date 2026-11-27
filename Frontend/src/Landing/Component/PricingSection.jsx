import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { PRICING, formatInrPrice } from '../../data/pricing'
import { PricingCard } from './PricingCard'
import { Confetti } from './Confetti'

const detectCurrency = () => {
  const locale = Intl.DateTimeFormat().resolvedOptions().locale || navigator.language
  return locale.toUpperCase().endsWith('-IN') ? 'INR' : 'USD'
}

function PlanComparison() {
  const [expanded, setExpanded] = useState(false)
  const featureNames = useMemo(() => Object.keys(PRICING.plans[0].comparison), [])

  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm">
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2565AB] focus-visible:ring-inset sm:px-6"
      >
        <span>
          <span className="block text-base font-bold text-slate-900">Compare all plan features</span>
          <span className="mt-0.5 block text-sm text-slate-500">A detailed view of limits, access, support, and security.</span>
        </span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-slate-500 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>

      {expanded && (
        <div className="overflow-x-auto border-t border-slate-200">
          <table className="min-w-[760px] w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-6 py-4 text-left font-semibold text-slate-600">Feature</th>
                {PRICING.plans.map((plan) => (
                  <th key={plan.name} className={`px-4 py-4 text-left font-bold ${plan.popular ? 'bg-[#EAF3FD] text-[#1e5b96]' : 'text-slate-800'}`}>
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {featureNames.map((feature, index) => (
                <tr key={feature} className={index % 2 ? 'bg-slate-50/60' : 'bg-white'}>
                  <th scope="row" className="px-6 py-3.5 text-left font-medium text-slate-700">{feature}</th>
                  {PRICING.plans.map((plan) => (
                    <td key={plan.name} className={`px-4 py-3.5 leading-relaxed text-slate-600 ${plan.popular ? 'bg-[#EAF3FD]/50' : ''}`}>
                      {plan.comparison[feature]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export function PricingSection({ onSelectPlan, onContactSales }) {
  const [isAnnual, setIsAnnual] = useState(false)
  const [currency, setCurrency] = useState(detectCurrency)
  const [hoveredPlan, setHoveredPlan] = useState(null)
  const [showCelebration, setShowCelebration] = useState(false)
  const [activePlanIndex, setActivePlanIndex] = useState(0)
  const pricingScrollRef = useRef(null)
  const celebrationTimer = useRef(null)
  const billingCycle = isAnnual ? 'annual' : 'monthly'

  useEffect(() => () => window.clearTimeout(celebrationTimer.current), [])

  const handlePricingScroll = (e) => {
    const container = e.currentTarget
    const scrollLeft = container.scrollLeft
    const cardWidth = container.firstElementChild?.offsetWidth || 1
    const gap = 20
    const index = Math.round(scrollLeft / (cardWidth + gap))
    setActivePlanIndex(Math.max(0, Math.min(PRICING.plans.length - 1, index)))
  }

  const scrollToPlan = (index) => {
    const container = pricingScrollRef.current
    if (!container) return
    const card = container.children[index]
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    }
  }

  const handleBillingToggle = (annual) => {
    setIsAnnual(annual)
    window.clearTimeout(celebrationTimer.current)
    if (!annual) {
      setShowCelebration(false)
      return
    }
    setShowCelebration(true)
    celebrationTimer.current = window.setTimeout(() => setShowCelebration(false), 2600)
  }

  const getPrice = (plan) => {
    if (plan.isCustomPrice) return 'Custom'
    const price = currency === 'INR'
      ? PRICING.billing[billingCycle][plan.name]
      : PRICING.usdBilling[billingCycle][plan.name]
    return currency === 'INR' ? formatInrPrice(price) : `$${price}`
  }

  return (

    
    <section id="pricing" className="scroll-mt-16 relative overflow-hidden px-4 py-12 sm:px-6 sm:py-16 md:px-12 md:py-24 w-full">
      <Confetti active={showCelebration} />
      <div className="relative mx-auto max-w-[1400px] text-center w-full min-w-0">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1e5b96]">Simple, transparent pricing</p>
        <h2 className="mt-3 text-[clamp(28px,4vw,48px)] font-bold tracking-tight text-slate-900 font-['Poppins']">Plans that scale with your team</h2>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">Pay per user, keep your team flexible, and move up only when you need more capability.</p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-5">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm" role="group" aria-label="Select billing frequency">
            <button type="button" onClick={() => handleBillingToggle(false)} className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${!isAnnual ? 'bg-[#2565AB] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>Monthly</button>
            <button type="button" onClick={() => handleBillingToggle(true)} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${isAnnual ? 'bg-[#2565AB] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
              Annual <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${isAnnual ? 'bg-emerald-300 text-emerald-950' : 'bg-emerald-100 text-emerald-800'}`}>2 months free</span>
            </button>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm" role="group" aria-label="Select currency">
            {[['INR', '₹ INR'], ['USD', '$ USD']].map(([id, label]) => (
              <button key={id} type="button" onClick={() => setCurrency(id)} className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${currency === id ? 'bg-[#2565AB] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>{label}</button>
            ))}
          </div>
        </div>

        <p className="mt-3 text-xs font-medium text-slate-500">{isAnnual ? 'Annual pricing is billed once yearly — equal to two months free.' : 'Monthly pricing with no long-term commitment.'}</p>

        <div
          ref={pricingScrollRef}
          onScroll={handlePricingScroll}
          className="mt-10 flex sm:grid sm:grid-cols-2 xl:grid-cols-4 items-stretch gap-5 sm:gap-6 text-left overflow-x-auto sm:overflow-visible snap-x snap-mandatory pb-6 pt-4 -mx-4 px-4 sm:mx-0 sm:px-0 overscroll-x-contain w-full min-w-0"
        >
          {PRICING.plans.map((plan) => (
            <PricingCard
              key={plan.name}
              className="w-[85vw] max-w-[340px] shrink-0 snap-center sm:w-auto sm:max-w-none sm:shrink"
              {...plan}
              price={getPrice(plan)}
              currency={currency}
              isAnnual={isAnnual}
              isHovered={hoveredPlan === plan.name}
              isOtherHovered={hoveredPlan !== null && hoveredPlan !== plan.name}
              onHover={() => setHoveredPlan(plan.name)}
              onLeave={() => setHoveredPlan(null)}
              onSelectPlan={onSelectPlan}
              onContactSales={onContactSales}
            />
          ))}
        </div>

        {/* Mobile pagination dots & swipe hint */}
        <div className="flex flex-col items-center gap-2 sm:hidden mt-2 mb-4">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Pricing plans navigation">
            {PRICING.plans.map((plan, i) => (
              <button
                key={plan.name}
                type="button"
                role="tab"
                aria-selected={activePlanIndex === i}
                aria-label={`Scroll to ${plan.name} plan`}
                onClick={() => scrollToPlan(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  activePlanIndex === i
                    ? 'w-6 bg-[#2565AB]'
                    : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] font-medium text-slate-400">
            Swipe to compare plans
          </span>
        </div>

        <PlanComparison />
       
      </div>
    </section>
  )
}

export default PricingSection

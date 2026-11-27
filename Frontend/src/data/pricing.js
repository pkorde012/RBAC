const monthlyPricing = {
  Free: 0,
  Starter: 2499,
  Professional: 8299,
}

const annualPricing = Object.fromEntries(
  Object.entries(monthlyPricing).map(([plan, monthlyPrice]) => [
    plan,
    Math.round((monthlyPrice * 10) / 12),
  ])
)

export const PRICING = {
  currency: 'INR',
  gstRate: 0.18,
  billing: { monthly: monthlyPricing, annual: annualPricing },
  usdBilling: {
    monthly: { Free: 0, Starter: 29, Professional: 99 },
    annual: { Free: 0, Starter: 24, Professional: 83 },
  },
  plans: [
    {
      name: 'Free', maxMembers: 5, audience: 'Best for teams of up to 5 users, trying it out.',
      description: 'A simple way to explore Plan IQ with a small team.',
      features: ['1 project space', 'PM agent in suggest-only mode', 'Basic boards'],
      comparison: { 'Users included': 'Up to 5 users', 'Project spaces': '1 project space', 'AI agents': 'PM agent — suggest only', 'Roles and controls': 'Basic roles', Analytics: '—', Timesheets: '—', 'Client portal': '—', 'API access': '—', 'Security and deployment': '—', Support: 'Community support' },
    },
    {
      name: 'Starter', maxMembers: 10, audience: 'Perfect for small teams getting started.',
      description: 'For focused teams ready to run more of their delivery in Plan IQ.',
      features: ['Unlimited projects', '3 AI agents', 'Standard roles', 'Basic analytics', 'Email support'],
      comparison: { 'Users included': 'Up to 10 users', 'Project spaces': 'Unlimited', 'AI agents': '3 agents', 'Roles and controls': 'Standard roles', Analytics: 'Basic analytics', Timesheets: '—', 'Client portal': '—', 'API access': '—', 'Security and deployment': '—', Support: 'Email support' },
    },
    {
      name: 'Professional', maxMembers: 50, audience: 'For growing teams that need more power.', popular: true,
      description: 'More intelligence, flexibility, and client collaboration for growing delivery teams.',
      features: ['All 4 AI agents', 'Custom roles', 'Delay prediction with reasons', 'Timesheets', 'Client portal — 5 client users free', 'API access', 'Priority support'],
      comparison: { 'Users included': 'Up to 50 users', 'Project spaces': 'Unlimited', 'AI agents': 'All 4 agents', 'Roles and controls': 'Custom roles', Analytics: 'Advanced analytics', Timesheets: 'Included', 'Client portal': '5 client users included', 'API access': 'Included', 'Security and deployment': '—', Support: 'Priority support' },
    },
    {
      name: 'Enterprise', maxMembers: Infinity, audience: 'For large organisations that need security, control and dedicated support.', isCustomPrice: true,
      description: 'Enterprise governance, security, deployment control, and dedicated partnership.',
      features: ['Everything in Professional', 'SSO and SCIM', 'Audit log export', 'India data residency', 'On-premise option', 'Custom agent training', 'Dedicated success manager', 'SLA'],
      comparison: { 'Users included': 'Unlimited', 'Project spaces': 'Unlimited', 'AI agents': 'All 4 + custom training', 'Roles and controls': 'Custom roles + SCIM', Analytics: 'Advanced analytics', Timesheets: 'Included', 'Client portal': 'Included', 'API access': 'Included', 'Security and deployment': 'SSO, audit export, India residency, on-premise', Support: 'Dedicated success manager + SLA' },
    },
  ],
}

export const formatInrPrice = (price) => `₹${new Intl.NumberFormat('en-IN').format(price)}`

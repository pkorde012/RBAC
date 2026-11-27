# KPMS RBAC – Frontend Implementation Plan

Nov 26, 2026 · @prathamesh

React implementation plan for Phase 2 RBAC (KPMS spec §5.1–§5.12): permission flow, route guards, all 16 role dashboards, the 8 screens in §5.11, and the edge cases in §5.9 — built to the standard the backend spec already sets (server-enforced, UI hides for usability only).

## 1. Architecture & Permission Flow

&#91;embedded content: permission flow · fetch, cache, gate, render\]

The backend resolves access once and exposes it at `GET /me/permissions`; the frontend only reads and caches that list — it never re-derives permissions on its own. A denied check hides or unmounts the element, it never just disables it (the hide-not-grey rule, §5.3). Two events force an immediate refetch instead of waiting for the next poll: a role change (R02, must take effect within 60 seconds) and a deactivation (R03, session must end within 60 seconds).

## 2. Core Permission Primitives

Three building blocks cover every permission check in the app; no component calls `/me/permissions` directly.

**`usePermissions()`** — reads the cached list from the permission store (§3) and exposes one `can(key, resource?)` test that mirrors the backend's `can()` from §5.10, including the `Own` and `Client-visible` scope checks against the resource it's given.

```jsx
function usePermissions() {
  const { data: permissions } = usePermissionCache(); // §3

  function can(key, resource) {
    const grant = permissions?.[key];
    if (!grant) return false;
    if (grant.scope === 'own') {
      return resource?.createdBy === user.id || resource?.assigneeIds?.includes(user.id);
    }
    if (grant.scope === 'clientVisible') return !!resource?.clientVisible;
    return true; // 'all' / 'project' scopes are already resolved server-side for this project
  }

  return { can, isLoading: !permissions };
}
```

**`<Can>`** — the only way a component decides whether to render a button, menu item or field. It renders nothing when denied, never a disabled state — matching the hide-not-grey rule in §5.3/§5.4.

```jsx
function Can({ permission, resource, children, fallback = null }) {
  const { can } = usePermissions();
  return can(permission, resource) ? children : fallback;
}

// usage
<Can permission="story.delete" resource={story}>
  <DeleteButton onClick={...} />
</Can>
```

**`<ProtectedRoute>`** — guards whole pages, not just buttons. A route the user can't open renders the same 404 page the backend returns (§5.9 R07) — never a 403 and never a redirect to login — so a record's existence is never revealed.

```jsx
function ProtectedRoute({ permission, children }) {
  const { can, isLoading } = usePermissions();
  if (isLoading) return <PageSkeleton />;
  if (!can(permission)) return <NotFoundPage />; // same copy as the backend's 404
  return children;
}

// usage
<Route path="/projects/:id/budget" element={
  <ProtectedRoute permission="budget.view.project">
    <BudgetPage />
  </ProtectedRoute>
} />
```

Every route declares its permission key at the router level. A route with no declared key fails the same lint/startup check the backend uses for its middleware (§5.10 step 4), so a screen can't ship unguarded by accident.

## 3. Navigation & Menu System

The left menu is never 16 hand-built components. One `<SideNav>` reads a single **menu registry** — an ordered list of `{ label, route, permission }` entries — and renders only the entries the signed-in user's `can()` passes. A failing entry doesn't render as a disabled link; it doesn't render at all, matching §5.3's "hidden, not greyed out" rule.

```jsx
const ORG_MENU = [
  { label: 'Home', route: '/home', permission: null }, // always visible once authenticated
  { label: 'Portfolio', route: '/portfolio', permission: 'portfolio.view' },
  { label: 'Projects', route: '/projects', permission: null }, // every internal role sees their own projects
  { label: 'People', route: '/people', permission: 'people.directory.view' },
  { label: 'Resources', route: '/resources', permission: 'resources.view' },
  { label: 'Finance', route: '/finance', permission: 'rates.view' },
  { label: 'Reports', route: '/reports', permission: 'reports.portfolio' },
  { label: 'AI Agents', route: '/ai-agents', permission: 'ai.org.policy' },
  { label: 'Admin', route: '/admin', permission: 'members.invite' },
  { label: 'Billing', route: '/billing', permission: 'billing.manage' },
  { label: 'Timesheet', route: '/timesheet', permission: 'time.log' },
  { label: 'Audit Log', route: '/audit-log', permission: 'audit.view' },
];
```

One registry, 12 entries, reproduces every org-level menu row in §5.3 — e.g. a Member passes only `Projects` and `Timesheet` and lands with Home + My Work + Projects + Timesheet; an Owner passes everything. Project-level menus (Overview, Board, Backlog, Sprints, Timeline, Files, Time, Budget, Client Portal, Reports, AI Agents, Settings) are a second, smaller registry scoped inside the project shell, keyed off the §5.5 permission keys the same way.

Client, Guest and Auditor don't share this registry at all — they get their own minimal shells (§5), so there's nothing in `ORG_MENU` to filter down for them in the first place.

## 4. Role-Based Home Dashboards

§5.3 defines 16 dashboards, but the frontend only ever builds one `<Dashboard>` component plus two small registries. There are two landing contexts, not one: the **org role** decides what a user sees at `/home`, and the **project role** decides what they see at a project's `/overview` — a PM who is also a Member sees the Member home at `/home` and the PM dashboard only inside projects where they hold that role.

```jsx
const ORG_DASHBOARD_REGISTRY = {
  owner: ['orgHealth', 'seatsVsPlan', 'billingStatus', 'securityAlerts', 'portfolioRag'],
  admin: ['pendingInvites', 'integrationsStatus', 'securityAlerts', 'recentAuditEvents'],
  pmo: ['portfolioRag', 'slipPrediction', 'utilisationByTeam', 'openRisks', 'budgetBurnTop5'],
  exec: ['portfolioRag', 'top5Risks', 'milestoneForecast', 'aiWeeklySummary'],
  finance: ['revenueVsCost', 'unbilledHours', 'timesheetsPending', 'budgetOverruns'],
  resource: ['bench', 'overAllocated', 'upcomingLeave', 'openStaffingRequests'],
  member: ['myTasksToday', 'myProjects', 'mentions'],
};

const PROJECT_DASHBOARD_REGISTRY = {
  pm: ['projectHealth', 'delayPrediction', 'sprintBurndown', 'blockers', 'aiActionsWaiting', 'budgetVsActual'],
  lead: ['sprintBoard', 'teamWorkload', 'blockers', 'standupSummary', 'timesheetsToApprove'],
  po: ['backlogHealth', 'releaseScope', 'stakeholderFeedback'],
  contributor: ['myFocusToday', 'mySprintTasks', 'prsAwaitingReview', 'timeLoggedThisWeek'],
  qa: ['testRunsInProgress', 'bugsBySeverity', 'storiesReadyForTesting'],
  viewer: ['projectOverview', 'milestones', 'latestStatusReport'],
};
```

Each key maps 1:1 to a widget component in a `WIDGET_COMPONENTS` map, in the exact order §5.3 lists them. One generic component renders whichever registry and role key it's given:

```jsx
function Dashboard({ registry, roleKey }) {
  const allowed = registry[roleKey] ?? [];
  const { layout } = useDashboardLayout(roleKey); // the user's saved hide/reorder, scoped per role

  const widgetKeys = layout
    ? layout.order.filter(key => allowed.includes(key) && !layout.hidden.includes(key))
    : allowed; // first visit: default order, nothing hidden

  return widgetKeys.map(key => <Widget key={key} component={WIDGET_COMPONENTS[key]} />);
}
```

That `filter` line is what makes P2-05 hold: a saved layout can drop or reorder widgets, but `.filter(key => allowed.includes(key))` means a widget key absent from the role's registry entry can never render, however the layout object got built or tampered with.

Client, Guest and Auditor don't go through this at all — each gets one fixed, non-customisable page (Client Portal home, My Tasks, Audit Log search) built as a plain page, not a widget board, since §5.3 gives each of them only two or three fixed items. Those live in §5's app shells, not in a registry.

The generated test suite in §11 asserts widget-for-widget parity against every row of §5.3's table, so this doc doesn't repeat that table a second time.

## 5. App Shells Per User Type

Which shell mounts is decided once, at login, from the user's org role — never per-route. An external user never receives the internal shell's bundle of routes or menu data at all, so there's nothing for them to discover even before any permission check runs.

| Shell | Layout Component | Routes | Used By | Notes |
| --- | --- | --- | --- | --- |
| Internal App Shell | `<AppShell>` | `/home`, `/portfolio`, `/projects/*`, `/people`, `/resources`, `/finance`, `/reports`, `/ai-agents`, `/admin`, `/billing`, `/my-work`, `/timesheet` | Owner, Admin, PMO, Exec, Finance, Resource, Member | Full `<SideNav>` from `ORG_MENU` (§3). `/projects/:id/*` nests the Project Shell below. |
| Project Shell (nested) | `<ProjectShell>` | `/projects/:id/overview`, `/board`, `/backlog`, `/sprints`, `/timeline`, `/files`, `/time`, `/budget`, `/client-portal`, `/reports`, `/ai-agents`, `/settings` | PM, Lead, PO, Contributor, QA, Viewer — whichever project role the user holds in `:id` | Second-level nav scoped to §5.5 keys; the same person can see a different menu in each project they're in. |
| Client Portal Shell | `<ClientPortalShell>` | `/portal/:projectId` (one route; internal tabs: Milestones, Deliverables, Files, Status, Comments) | Client | No left menu — §5.3 gives Clients "Client Portal only". Every data hook this shell uses is pre-filtered to client-visible records; it never imports the internal app's hooks. |
| Guest Shell | `<GuestShell>` | `/my-tasks` (one route) | Guest | Shows only tasks explicitly shared with them (§5.7). Checks the invite's expiry client-side too, and renders an "Access expired" state rather than an empty list once it passes. |
| Auditor Shell | `<AuditorShell>` | `/audit-log`, `/projects` (read-only) | Auditor | Every page view inside this shell fires a `logPageView()` call, so §5.9's "every page an Auditor opens is written to the audit log" holds from the frontend too, not only via API middleware. |

A Client or Guest invited to two projects in the same org gets two separate Portal/Guest sessions, one per `:projectId` — the shell never lists "other projects" for them, matching §5.7's isolation rule.

## 6. Field-Level Visibility On The Frontend

§5.6 makes the backend responsible for stripping hidden fields from the response — "hiding them only in the UI is a security bug." The frontend's job is the second layer: never assume a field exists, and never backfill it with a guess.

| Data (§5.6) | If The API Sends It | If It's Missing/Null For This Viewer |
| --- | --- | --- |
| Cost rate / billing rate | Render normally | Omit the row or column entirely — never show "—" or "$0", either of which reads as a real value |
| Salary, grade, cost centre | Render in the People profile panel | Hide that panel section; don't show an empty "Salary: " label |
| Individual hours on a task | Render the per-person breakdown table | Fall back to the task's `hoursTotal` field alone — never try to sum a breakdown that wasn't sent |
| Leave reason | Render the reason | Render literally "Unavailable" — the same copy the backend substitutes, so there's no visual tell that a reason was withheld rather than never filled in |
| Individual team health signals | N/A — only the signal's owner ever requests it | No component in the codebase reads another user's individual signal, including an "admin view" — §5.6: "No admin override exists," so none is built |
| Team health aggregates | Render the chart | Render the exact string "Not enough people to show safely" the backend returns for groups under 5 — the frontend never recomputes group size itself to decide this |
| Internal comments | Render in the internal comment thread | The component is never imported into Client or Guest shells at all |
| Items not marked client-visible | Render normally inside internal shells | Filtered server-side before the Client Portal queries them; the portal's list components carry no "all items" code path to fall back to |
| Private tasks | Render only inside the creator's own task list | Excluded client-side too — from every aggregate, search result and AI suggestion list — even though the API should already drop them |
| Audit log entries | Render inside `<AuditorShell>` / Admin → People | The audit-log table component is never imported outside those two surfaces |

Every rule above is defense-in-depth, not the primary control — a bug in one layer should never be enough on its own to expose a field.

## 7. The 8 Screens To Build

| ID | Route | Shell | Key Components | API Calls |
| --- | --- | --- | --- | --- |
| P2-01 Admin → People | `/admin/people` | AppShell | `<PeopleTable>` (sortable, filters by role/status), `<BulkActionBar>` (change role, deactivate, resend invite), `<RoleDropdown>` | `GET /org/users`, `PATCH /org/users/:id/role`, `POST /org/users/:id/deactivate`, `POST /org/users/:id/resend-invite` |
| P2-02 Invite users modal | opened from People/Members screens, no route of its own | shared modal | `<InviteModal>` (multi-email chip input, `<RoleSelect>` filtered to roles the inviter may grant, optional `<ProjectPicker>` + project-role select, message textarea, 7-day expiry notice) | `GET /org/roles?grantable=true`, `POST /org/invites` |
| P2-03 Admin → Roles | `/admin/roles` | AppShell | `<RolesList>` (system + custom, user count), `<RoleEditor>` (permission-key row × scope dropdown per §5.4/§5.5), `<ViewAsRolePreview>` (read-only mode) | `GET /org/roles`, `POST /org/roles`, `PATCH /org/roles/:id`, `DELETE /org/roles/:id` (triggers the reassign-users dialog first), `GET /me/permissions?previewRole=:id` |
| P2-04 Project → Members tab | `/projects/:id/settings/members` | ProjectShell | `<ProjectMembersTable>` (role dropdown per row), `<ExternalMembersSection>` (Clients/Guests, expiry date picker, per-item client-visible toggle) | `GET /projects/:id/members`, `PATCH /projects/:id/members/:userId`, `POST /projects/:id/invites` |
| P2-05 Role-based home dashboards | `/home`, `/projects/:id/overview` | AppShell / ProjectShell | `<Dashboard>` (§4), `<WidgetPicker>` (hide/reorder only — can't add a widget outside the role's registry) | `GET /me/dashboard-layout`, `PUT /me/dashboard-layout` |
| P2-06 Access denied / not found | catch-all, mounted on any blocked route | any shell | `<NotFoundPage>` (the R-07 copy, identical whether the record doesn't exist or is just inaccessible), `<RequestAccessButton>` | `POST /projects/:id/access-requests` |
| P2-07 Access request inbox | `/admin/access-requests`, `/projects/:id/access-requests` | AppShell (Admin) / ProjectShell (PM) | `<AccessRequestInbox>` (pending list), `<ApproveRejectDialog>` (role picker on approve) | `GET /access-requests`, `POST /access-requests/:id/approve`, `POST /access-requests/:id/reject` |
| P2-08 My profile → My access | `/profile/access` | any internal shell | `<MyAccessList>` (read-only: org role + every project role the user holds) | `GET /me/access` |

All eight reuse the primitives from §2 and §3 — none of them needs its own bespoke permission-checking logic.

## 8. Edge Cases & Real-Time Behaviour

| Rule | Frontend Behaviour |
| --- | --- |
| R01 — last Owner can't leave/deactivate/change role | This is a business-rule block, not a hidden action: the Owner can still click it. The UI sends the request and surfaces the backend's exact message ("Transfer ownership first.") rather than guessing client-side whether they're the last Owner — seat/ownership counts can change between page load and click. |
| R02 — role changes mid-session, must apply within 60s | The permission cache (§9) polls `GET /me/permissions` every \~45 seconds and refetches immediately on every route change, so the 60-second bound is met without a full reload. Menu and dashboard re-render off the same cache invalidation — no separate "refresh menu" code path. |
| R03 — deactivated user's session must end within 60s | Same 45-second poll doubles as a liveness check: a 401/403 from it (or from any call) forces an immediate logout and redirect to login, never a silent retry. |
| R04 — user removed from a project | The next fetch inside that project returns an updated membership; the shell shows "You were removed from this project" and redirects to `/projects` rather than rendering a stale, half-permissioned page. |
| R05 — project has no PM | `<ProjectShell>` renders a persistent "No project manager" banner when the API flags it. The Members screen (P2-04) also blocks its own save client-side if the change being submitted would leave zero PMs — mirrors the backend rule, doesn't just wait for a server error. |
| R06 — conflicting org/project roles union, never pick one | No code should ever branch on "which role is this user" to decide what to show — only `can()` (§2), which already unions both roles. This is a review-checklist item (§11) as much as a build item: a PR that adds an `if (role === 'finance')` branch outside the registries in §3/§4 is the bug this rule exists to catch. |
| R07 — 404, not 403, for inaccessible records | Already covered by `<ProtectedRoute>` (§2) and the catch-all in P2-06 — no further frontend work beyond reusing it everywhere. |
| R08 — plan downgrade loses a feature | No special UI branch: the plan cap is baked into what `/me/permissions` returns, so `can()` simply comes back `false` for create actions on that module and the existing read-only rendering (§6) takes over. A banner ("Not included in your plan") appears wherever the module is still readable. |
| R09 — seat limit reached | The invite modal (P2-02) shows the backend's inline error ("Seat limit reached — ask an Owner to add seats.") on the internal-role path only; external-role invites in the same modal aren't blocked by this and show no such error. |
| R10 — personal-domain email invited | Same modal shows a non-blocking inline warning when the email's domain isn't a recognised company domain; Enterprise orgs' "Only company domains" toggle lives in Admin → Security, not in the modal itself. |
| R11 — AI agent acts on a user's behalf | Every AI action card in the UI (dashboard widgets, the agent log, approval queues) displays whose permissions it ran under, and a "paused — configuring PM lost access" badge when the backend reports that state — the frontend never computes this itself. |
| R12 — exports follow field-level rules | Any client-side export (CSV/PDF) is built only from the same filtered API response already on screen — never from a separate "full data" call. |
| R13 — search is filtered before ranking | Search-as-you-type always hits the server search endpoint; the frontend never fuzzy-searches a larger, unfiltered local cache for snappier results, since that cache could hold records the viewer can't see. |
| R14 — notifications never leak hidden data | Notification components render only the fields the notification payload includes — a client-facing notification template has no field for `internalComment.body` to accidentally interpolate. |
| R15 — bot integrations use the linked user's permissions | The only frontend surface is the integrations settings screen, which shows a per-user "Link your account to use this" state for Slack/Teams/WhatsApp until that user links their own account. |

## 9. State Management & Caching Strategy

- **React Query (TanStack Query)** holds `/me/permissions` as server state, keyed `['permissions', userId]` — not Redux or a plain context, since it's cached, remote, and has a clear staleness policy rather than being client-owned state.
- `refetchInterval: 45_000` — comfortably inside the 60-second bound R02 and R03 both set — plus `refetchOnWindowFocus: true` and `refetchOnReconnect: true`, so a backgrounded tab re-checks the moment someone looks at it again.
- Route-level revalidation: the router's navigation guard calls `queryClient.invalidateQueries(['permissions'])` on every navigation that changes the `projectId` param, since project-role permissions resolve per-project and a stale cache from the last project should never leak into the next one.
- Optional for Phase 2, worth flagging for Phase 3+: a WebSocket/SSE channel pushing a `permissions.changed` event the moment an Admin changes someone's role turns the 45-second poll into a fallback instead of the primary path — tightens R02/R03 from "within 60 seconds" to near-instant without touching anything above the cache.
- The menu registries (§3) and dashboard registries (§4) are static config; only the per-user layout override (`/me/dashboard-layout`) needs a fetch, and it can use a much longer `staleTime` than permissions since it changes far less often.

```jsx
function usePermissionCache() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['permissions', user.id],
    queryFn: fetchMyPermissions, // GET /me/permissions
    refetchInterval: 45_000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    staleTime: 0,
  });
}
```

## 10. Tech Stack, Folder Structure & Component Conventions

Matches the rest of KPMS: React + Vite, React Router, TanStack Query, Tailwind CSS. Nothing above needs a new dependency — `usePermissions`, `<Can>`, `<ProtectedRoute>` and the registries are all plain React + TanStack Query.

The permissions module lives in one place, not scattered across feature folders:

```
src/
  permissions/
    usePermissionCache.js   // §9 — the React Query hook
    usePermissions.js       // §2 — can() + isLoading
    Can.jsx                 // §2
    ProtectedRoute.jsx      // §2
    menuRegistry.js         // §3 — ORG_MENU + per-project menu configs
    dashboardRegistry.js    // §4 — ORG_DASHBOARD_REGISTRY + PROJECT_DASHBOARD_REGISTRY
    fieldGuards.js          // §6 — formatRate(), formatHours(), formatLeaveReason()
  shells/
    AppShell.jsx            // §5
    ProjectShell.jsx
    ClientPortalShell.jsx
    GuestShell.jsx
    AuditorShell.jsx
  widgets/
    <one file per widget key used in the registries>
  pages/
    admin/people.jsx, admin/roles.jsx, admin/access-requests.jsx   // §7, P2-01/03/07
    profile/access.jsx                                              // P2-08
    not-found.jsx                                                   // P2-06
```

Three conventions, enforced by review and lint rather than left as guidance:

1. No component outside `permissions/` imports the raw `/me/permissions` response directly — everything goes through `usePermissions()`'s `can()`.
2. No component branches on a role name to decide what to render (the R06 rule, §8) — only on a permission key, through `can()`.
3. Every route declares a `permission` prop, or an explicit `permission: null` for the handful of always-visible routes (Home, the catch-all). An ESLint rule fails the build on a route with neither — the frontend's mirror of the backend's build-time check in §5.10 step 4.

## 11. Testing Strategy

Four layers, mirroring the backend's approach in §5.10 rather than inventing a separate one:

1. **Unit tests** — `usePermissions`/`can()` against a mocked permission list: every scope type (`all`, `own`, `project`, `clientVisible`, `read`) gets a passing and a failing case. `<Can>` and `<ProtectedRoute>` are each tested once, generically — thin wrappers around `can()` don't need their own per-key tests.
2. **Component/integration tests** — one test per registry entry (§3's menu, §4's dashboards): render `<SideNav>` / `<Dashboard>` with each of the 16 roles' mocked permission sets and snapshot which items or widgets appear. This automates the frontend half of the §5.3 parity check that §5.12 otherwise asks a person to do by hand.
3. **Generated E2E matrix tests** — for every permission key in §5.4/§5.5 and every role column, one Playwright test logs in as that role (or impersonates it via a test-only token) and asserts the UI state: a button, menu item or route is present and works, or is absent and the route 404s. Same roughly 70 × 16 ≈ 1,100 count the backend targets, generated from the same `permissions.json` it reads — one source of truth, two generated suites, so a change to that file without matching frontend test updates fails CI the same way it fails the backend's.
4. **A timing/state suite for §8's edge cases**, since they aren't permission lookups: role change resolves within 60 seconds (R02), deactivation ends the session within 60 seconds (R03), the last-Owner action is blocked with the right message (R01), and a Members-tab save that would leave zero PMs is blocked client-side (R05).

## 12. Build Order / Rollout Plan

| Sprint | Focus | Deliverables | Depends On |
| --- | --- | --- | --- |
| 1 | Foundation | `usePermissions`, `can()`, `<Can>`, `<ProtectedRoute>`, the permission cache (§2, §9), the ESLint route-guard rule (§10) | Backend's `GET /me/permissions` live (§5.10 step 8) |
| 2 | Shells & navigation | `AppShell`, `ProjectShell`, `ClientPortalShell`, `GuestShell`, `AuditorShell` (§5); `ORG_MENU` + project menu registries (§3) | Sprint 1 |
| 3 | Dashboards | `ORG_DASHBOARD_REGISTRY` + `PROJECT_DASHBOARD_REGISTRY`, `<Dashboard>`, widget components for all 16 roles, hide/reorder layout save (P2-05, §4) | Sprint 2 |
| 4 | Admin screens | P2-01 People, P2-02 Invite modal, P2-03 Roles (custom role editor + "View as this role"), P2-04 Project Members tab | Sprints 1–2 |
| 5 | Remaining screens & edge cases | P2-06 access denied/404, P2-07 access request inbox, P2-08 My access, the field-level guards (§6), the §8 edge-case handling (role-change refresh, deactivation logout, seat-limit and personal-domain messaging) | Sprints 1–4 |
| 6 | Test matrix & hardening | The generated E2E matrix and component parity tests (§11), the edge-case timing suite, a full IDOR/404 pass run alongside the backend's own (§5.12) | All prior sprints, plus the backend's `permissions.json` finalised |

Sprints 1–2 are the only hard sequential dependency — once the cache and shells exist, 3 and 4 can run in parallel if the team splits; 5 and 6 should not start until the screens they test actually exist.

## 13. Frontend Acceptance Checklist

- [ ] Every registry entry (§3's menu, §4's dashboards) passes its component-test parity check against §5.3, for all 16 roles.
- [ ] Every route declares a `permission` prop or an explicit `permission: null`; the ESLint rule (§10) fails the build otherwise.
- [ ] The generated E2E matrix (§11, roughly 70 permissions × 16 roles) passes in full.
- [ ] Manual check: log in as each of the 16 roles in the seeded demo org and confirm the home/project dashboard and menu match §5.3 exactly — the frontend half of §5.12's manual check.
- [ ] A Contributor navigating directly to a project they're not in sees the same 404 page as a direct API call (§5.9 R07), for every route, not just the ones with visible menu links.
- [ ] A client user's network tab never shows an internal comment, time entry or budget value in any response, even one the UI doesn't render — checked per field in §6, not just on the rendered page.
- [ ] A role change takes effect in the menu and dashboard within 60 seconds without the user logging out (R02); a deactivation logs the user out within 60 seconds (R03).
- [ ] No component outside `permissions/` or `shells/` branches on a role name (R06) — a repo-wide check for `role ===` or `role.includes` outside those two folders returns nothing.

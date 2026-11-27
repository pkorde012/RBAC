gives every user exactly one organisation role plus one role per project they join, and every screen, API call, AI action and export is checked against those roles on the server. This section defines 16 system roles (7 organisation, 6 project, 3 external), what each one sees, what each one can do, the rules for edge cases, and how to build and test it. 

# **5.1 Core concepts (read this first)** 

|**Term**|**Meaning**|
|---|---|
|Organisation|i<br>One customer account (a company or a government department). All data belongs to<br>exactly one organisation. Users in one organisation can never see another<br>organisation’s data.|
|Project|A unit of work inside an organisation: boards, backlog, sprints, files, time, budget.|
|Portfolio|A named group of projects (for example, "Banking clients" or "Smart City<br>programme"). Optional.|
|Team|A named group of people (for example, "Mobile squad"). Used for assignment and<br>reporting, not for permissions.|
|User|One person with one login.|
|Role|A named set of permissions. There are**org roles**(which apply across the whole<br>organisation) and**project roles**(which apply inside one project).|
|Permission|One allowed action, written as module.action, e.g. task.delete. The full list is in 5.4.|
|Scope|Which records a permission applies to:**All**(every record),**Project**(only projects where<br>the user holds a project role),**Own**(only records the user created or is assigned to),<br>**Client-visible**(only records marked visible to clients).|



**How a user's access is calculated (the effective permission rule):** 

1. Start with the permissions of the user's **org role** . 

2. Inside a project, add the permissions of the user's **project role** in that project. 

3. Access is the **union** of both (permissions only add, never subtract), with two exceptions: 

   1. **External roles** (Client, Guest, Auditor) are never combined with internal roles. An external user has only what the external role grants, capped to the projects they are invited to. 

   2. **Plan limits** apply last. If the organisation's plan does not include a feature (for example timesheets on Starter), nobody gets it, whatever their role. 

4. If no rule grants an action, it is **denied** . 

How can(user, action, record) decides · 5 steps 

The server runs these five steps on every request, in this order; the can() function in 5.10 implements exactly this. 

- **5.2 The 16 system roles** 

**Organisation roles** — every internal user has exactly one. 

|**Role**|**Who it is for**|**In one line**|
|---|---|---|
|Owner|The person who bought the<br>product; usually founder, CTO<br>or IT head|Full control, including billing, deleting the<br>organisation and transferring ownership. At least<br>one Owner must always exist.|
|Admin|IT or operations admins|Everything an Owner can do except billing changes,<br>deleting the organisation and changing Owners.|
|PMO /<br>Portfolio<br>Manager|Delivery head, PMO lead|Sees and manages all projects, staffing and portfolio<br>reports; does not edit task content unless also given<br>a project role.|
|Executive<br>Viewer|CXOs, directors, government<br>nodal officers|Read-only view of portfolio dashboards, reports and<br>project overviews. Cannot see individual timesheets<br>or cost rates.|
|Finance<br>Manager|Finance and accounts team|Manages rates, budgets, timesheet exports, invoices<br>and profitability across all projects. Read-only on<br>project overviews.|
|Resource<br>Manager|HR or delivery operations|Manages people's skills, availability, leave and<br>allocation across projects. Sees utilisation, not<br>financials.|
|Member|Every other internal employee<br>(default)|Sees only projects they are added to. Manages own<br>profile, own time, own notifications. Can create<br>projects if the org setting allows.|



**Project roles** — set per project; a user can be PM on one project and Contributor on another. 

|**Role**|**Who it is for**|**In one line**|
|---|---|---|
|Project Manager|<sup>Owner of a project's</sup><br>delivery|Full control of the project: settings, members, sprints,<br>budget view, client portal, AI autonomy levels, status<br>reports.|
|Team Lead /<br>Scrum Master|Tech lead, scrum<br>master|Runs sprints and the board, assigns work, approves team<br>timesheets, approves AI actions for the team. Cannot<br>change project settings or budget.|
|Product Owner|Business analyst,<br>product manager|Owns the backlog: epics, stories, priority, acceptance<br>criteria, releases. Cannot manage members or timesheets.|
|Contributor|Developers,<br>designers, analysts|Works on assigned tasks: updates status, logs time,<br>comments, creates tasks and sub-tasks. Cannot delete<br>others' work or plan sprints.|



|**Role**|**Who it is for**|**In one line**|
|---|---|---|
|QA / Tester|Test engineers|Contributor rights plus full control of test cases, test runs<br>and bugs.|
|Project Viewer|Internal stakeholders<br>who only watch|Read-only on the whole project except timesheets and<br>financials.|



**External roles** — for people outside the organisation. They never get an org role, and they do not count as paid seats [DECISION: limits per plan]. 

|**Role**|**Who it is for**|**In one line**|
|---|---|---|
|Client|The customer the<br>project is delivered to|Sees only the client portal of projects they are invited to:<br>client-visible milestones, deliverables, files and comments.<br>Approves or rejects deliverables.|
|Guest<br>Collaborator|Freelancer, vendor,<br>partner developer|Contributor rights limited to tasks explicitly shared with<br>them. Cannot see the rest of the project, other tasks,<br>members list or any financials. Access expires on a set date<br>(default 90 days).|
|Auditor|Internal audit, external<br>auditor, government<br>inspection|Read-only access to selected projects plus the audit log,<br>time-boxed (default 30 days). Every page they open is itself<br>logged.|



# **5.3 What each role sees: home dashboard and menu** 

Every role lands on its own home dashboard after login. The left menu shows only modules the role can open; a menu item the role cannot use is **hidden** , not greyed out. 

|**Role**|**Home dashboard widgets (top**<br>**to bottom)**|**Left menu items**|**Notifications they get**<br>**by default**|
|---|---|---|---|
|Owner|Org health summary · Seats used<br>vs plan · Billing status · Security<br>alerts · Portfolio RAG summary|Home, Portfolio, Projects,<br>People, Resources, Finance,<br>Reports, AI Agents, Admin,<br>Billing|Billing failures,<br>security alerts, seat<br>limit at 90%|
|Admin|Users pending invite ·<br>Integrations status · Security<br>alerts · Recent audit events|Home, Projects, People, AI<br>Agents, Admin|New user requests,<br>integration errors,<br>security alerts|
|PMO|Portfolio RAG grid · Projects<br>predicted to slip · Utilisation by<br>team · Open risks across projects<br>· Budget burn top 5|Home, Portfolio, Projects,<br>Resources, Reports, AI<br>Agents|Any project turning<br>red, resource<br>conflicts, weekly<br>portfolio digest|
|Executive<br>Viewer|Portfolio RAG grid · Top 5 risks ·<br>Delivery forecast for key<br>milestones · AI weekly summary|Home, Portfolio, Reports|Weekly summary<br>email; project turning<br>red (optional)|



|**Role**|**Home dashboard widgets (top**<br>**to bottom)**|**Left menu items**|**Notifications they get**<br>**by default**|
|---|---|---|---|
|Finance<br>Manager|Revenue vs cost by project ·<br>Unbilled hours · Timesheets<br>pending approval (count) ·<br>Budget overruns|Home, Projects (overview<br>only), Finance, Reports|Budget at 80% and<br>100%, timesheet cut-<br>off reminders|
||Bench (people under 50%|||
|Resource<br>Manager|<br>allocated) · Over-allocated<br>people · Upcoming leave · Open<br>staffing requests|Home, People, Resources,<br>Reports|New staffing requests,<br>over-allocation|
|Member|My tasks today · My projects ·<br>Mentions|Home, My Work, Projects<br>(only theirs), Timesheet|Assignments,<br>mentions, due<br>tomorrow|
|Project<br>Manager|Project health card · Delay<br>prediction with reasons · Sprint<br>burndown · Blockers · AI actions<br>waiting for approval · Budget vs<br>actual (totals)|Inside project: Overview,<br>Board, Backlog, Sprints,<br>Timeline, Files, Time, Budget,<br>Client Portal, Reports, AI<br>Agents, Settings|<br>Delay alerts, blockers,<br>AI approvals, client<br>approvals or<br>rejections|
|Team Lead|Sprint board · Team workload ·<br>Blockers · Today's standup<br>summary · Timesheets to<br>approve|Overview, Board, Backlog,<br>Sprints, Timeline, Files, Time,<br>Reports, AI Agents|<br>Blockers, missed<br>standups, timesheet<br>submissions|
|Product<br>Owner|Backlog health (stories without<br>criteria) · Upcoming release<br>scope · Stakeholder feedback|Overview, Board, Backlog,<br>Releases, Files, Reports|Feedback from<br>clients, stories moved<br>to done|
|Contributor|My focus list for today · My sprint<br>tasks · PRs awaiting review · Time<br>logged this week|<br>i<br>Overview, Board, My Tasks,<br>Files, Time|Assignments,<br>mentions, PR review<br>requests|
|QA / Tester|Test runs in progress · Bugs by<br>severity · Stories ready for testing|i<br>Overview, Board, Tests, Bugs,<br>Files, Time|Story ready for QA,<br>bug reopened|
|Project<br>Viewer|Project overview · Milestones ·<br>Latest status report|Overview, Board (read),<br>Timeline, Files, Reports|Status report<br>published|
||Milestone timeline · Deliverables||Deliverable ready for|
|Client|awaiting my approval · Latest<br>status report · Shared files|Client Portal only|review, status report<br>published|
|Guest|Tasks shared with me|My Tasks only|Assignments,<br>mentions|



|**Role**|**Home dashboard widgets (top**<br>**to bottom)**|**Left menu items**|**Notifications they get**<br>**by default**|
|---|---|---|---|
|Auditor|Audit log search · Projects in<br>scope|Audit Log, Projects (read)|None|



# **5.4 Permission matrix — organisation level** 

**Legend used in both matrices:** ✓ = allowed on every record in scope · **Own** = only records the user created or is assigned to · **Read** = view only · **Appr** = can approve or reject · **Agg** = aggregated numbers only, no names · — = not allowed, and the related menu, button and API are hidden or return 404. 

Owner and Admin automatically have Project Manager rights in every project. PMO automatically has Project Viewer rights in every project plus the project-settings and member permissions marked below. 

|**Permission key**|**What it**<br>**allows**|**Owne**<br>**r**|**Admin**|**PM**<br>**O**|**Exe**<br>**c**|**Finance**|**Resou**|**rce Member**|<sup>**Audito**</sup><br>**r**|
|---|---|---|---|---|---|---|---|---|---|
|org.settings.edit|Change org<br>name, logo,<br>timezone,<br>working<br>days,<br>holidays|✓|✓|—|—|—|—|—|Read|
||Delete the<br>organisatio|||||||||
|org.delete|n (30-day<br>recovery<br>window)|✓|—|—|—|—|—|—|—|
||Make|||||||||
|org.owner.transfer|someone<br>else Owner|✓|—|—|—|—|—|—|—|
||Change<br>plan, seats,|||||||||
|billing.manage|payment<br>method,<br>download<br>invoices|✓|Read|—|—|Read|—|—|—|
||Invite<br>internal|||||||||
|members.invite|users to the<br>organisatio<br>n|<br>✓|✓|✓|—|—|✓|—|—|



|**Permission key**|**What it**<br>**allows**|**Owne**<br>**r**|**Admin**|**PM**<br>**O**|**Exe**<br>**c**|**Finance**|**Resource**|**Member**|<sup>**Audito**</sup><br>**r**|
|---|---|---|---|---|---|---|---|---|---|
||Deactivate|||||||||
|members.deactivate|or<br>reactivate a<br>user|✓|✓|—|—|—|—|—|—|
|roles.assign.org|Change a<br>user's org<br>role|✓|✓(not to<br>or from<br>Owner)|—|—|—|—|—|—|
||Create,|||||||||
|roles.custom.manage|edit, delete<br>custom<br>roles|✓|✓|—|—|—|—|—|—|
||SSO,<br>password<br>policy, 2FA|||||||||
|security.manage|enforceme<br>nt, IP allow-<br>list, session<br>length, data<br>retention|<br>✓|✓|—|—|—|—|—|Read|
|audit.view|Search and<br>export the<br>audit log|✓|✓|—|—|—|—|—|✓(in-<br>scope<br>project<br>s + org<br>events<br>)|
||Connect<br>org-wide|||||||||
|integrations.org.man<br>age|tools (Slack<br>workspace,<br>GitHub org,<br>SSO)|✓|✓|—|—|—|—|—|—|
||Set the<br>maximum<br>AI|||||||||
|ai.org.policy|autonomy<br>level any<br>project may<br>use; turn<br>agents on|✓|✓|—|—|—|—|—|Read|



|**Permission key**|**What it**<br>**allows**<br>or off org-<br>wide|**Owne**<br>**r**|**Admin**|**PM**<br>**O**|**Exe**<br>**c**|**Finance**|**Resource**|**Member**|<sup>**Audito**</sup><br>**r**|
|---|---|---|---|---|---|---|---|---|---|
|portfolio.view|See the<br>portfolio<br>grid of all<br>projects|✓|✓|✓|✓|✓<br>(financi<br>al<br>column<br>s)|✓<br>(staffing<br>columns)|Own<br>projects<br>only|Read<br>(in<br>scope)|
|portfolio.manage|Create<br>portfolios,<br>group<br>projects,<br>set<br>portfolio<br>owners|✓|✓|✓|—|—|—|—|—|
||Create a|||||||✓if org<br>setting<br>"Membe||
||new project|||||||rs can||
|project.create|(creator<br>becomes its<br>PM)|<br>✓|✓|✓|—|—|—|create<br>projects"<br>is on<br>(default<br>on)|<br>—|
||Delete a<br>project|||||||||
|project.delete|(soft delete,<br>30-day<br>restore)|t<br>✓|✓|—|—|—|—|—|—|
|project.archive|Archive or<br>unarchive a<br>project|✓|✓|✓|—|—|—|—|—|
|people.directory.view|See the list<br>of all users<br>in the org|✓|✓|✓|✓|✓|✓|✓(name,<br>photo,<br>role<br>only)|<br>—|
|people.skills.edit|Edit<br>anyone's<br>skills,|✓|✓|—|—|—|✓|Own<br>skills<br>only|—|



|**Permission key**|**What it**<br>**allows**<br>grade, cost<br>centre|**Owne**<br>**r**|**Admin**|**PM**<br>**O**|**Exe**<br>**c**|**Finance**|**Resource**|**Member**|<sup>**Audito**</sup><br>**r**|
|---|---|---|---|---|---|---|---|---|---|
|resources.view|See<br>availability<br>and<br>allocation<br>of everyone|✓|✓|✓|Agg|—|✓|—|—|
||Allocate|||||||||
|resources.allocate|people to<br>projects (%<br>per week)|✓|—|✓|—|—|✓|—|—|
||See cost|||||||||
|rates.view|rate and<br>billing rate<br>per person|✓|Read|—|—|✓|—|—|—|
||Set cost|||||||||
|rates.edit|and billing<br>rates|✓|—|—|—|✓|—|—|—|
||Set or|||||||||
|budget.edit|change<br>project<br>budgets|✓|—|✓|—|✓|—|—|—|
|timesheets.view.all|See every<br>person's<br>timesheet|✓|—|✓|Agg|✓|✓(hours<br>only)|Own<br>only|Read<br>(in<br>scope)|
||Lock a|||||||||
|timesheets.lock|period so<br>no more<br>edits are<br>possible|✓|—|—|—|✓|—|—|—|
||Create<br>invoices|||||||||
|invoices.manage|from<br>billable<br>time, mark<br>paid|✓|—|—|—|✓|—|—|—|



|**Permission key**|**What it**<br>**allows**|**Owne**<br>**r**|**Admin**|**PM**<br>**O**|**Exe**<br>**c**|**Finance**|**Resource**|**Member**|<sup>**Audito**</sup><br>**r**|
|---|---|---|---|---|---|---|---|---|---|
|reports.portfolio|Open<br>portfolio,<br>utilisation<br>and<br>profitability<br>reports|✓|✓(no<br>profitabilit<br>y)|✓|✓|✓|✓<br>(utilisatio<br>n only)|—|Read|
|reports.schedule|Schedule<br>reports to<br>be emailed|✓|✓|✓|✓<br>(to<br>self<br>)|✓|✓|—|—|
||Export all|||||||||
|data.export.org|org data<br>(CSV/JSON)|✓|✓|—|—|—|—|—|—|
||Org-wide|||||||||
|teamhealth.view.org|team<br>health<br>trends|✓|—|Agg|Agg|—|Agg|—|—|



# **5.5 Permission matrix — project level** 

These apply only inside a project where the user holds that project role. Column headers: PM = Project Manager, Lead = Team Lead / Scrum Master, PO = Product Owner, Contrib = Contributor, QA = QA / Tester, Viewer = Project Viewer. 

|**Permission key**|**What it**<br>**allows**|**PM**|**Lead**|**PO**|**Contri**<br>**b**|**QA**|**Viewer**|**Client**|**Guest**|
|---|---|---|---|---|---|---|---|---|---|
||Name,<br>dates,<br>workflow|||||||||
||statuses,|||||||||
|project.settings.edit|custom<br>fields,|✓|—|—|—|—|—|—|—|
||methodolo<br>gy (Scrum,|||||||||
||Kanban,<br>hybrid)|||||||||
||Add or||Add|||||||
|project.members.man<br>age|remove<br>members,|✓|Contribut<br>ors and|—|—|—|—|—|—|
||change<br>their||QA only|||||||



|**Permission key**|**What it**<br>**allows**<br>project<br>role|**PM**|**Lead**|**PO**|**Contri**<br>**b**|**QA**|**Viewer**|**Client**|**Guest**|
|---|---|---|---|---|---|---|---|---|---|
|project.invite.external|Invite<br>Clients and<br>Guests to<br>this project|✓|Guests<br>only|—|—|—|—|—|—|
|project.overview.view|Project<br>overview<br>page,<br>health,<br>milestones|✓|✓|✓|✓|✓|✓|Client-<br>visible|—|
|epic.manage|Create,<br>edit, delete<br>epics|<br>✓|Edit|✓|—|—|—|—|—|
|story.create|Create<br>stories and<br>tasks|✓|✓|✓|✓|✓|—|Request<br>only<br>(see<br>5.7)|<br>—|
|story.edit|Edit title,<br>description<br>, fields|✓|✓|✓|Own|Own +<br>bugs|—|—|Own<br>(share<br>d<br>tasks)|
|story.delete|Delete<br>stories or<br>tasks<br>(moved to<br>trash for<br>30 days)|✓|✓|✓|Own,<br>only if<br>no<br>time<br>logged|Own<br>bugs|—|—|—|
|story.view|See stories<br>and tasks|✓|✓|✓|✓|✓|Read|Client-<br>visible|Share<br>d only|
|story.assign|Assign or<br>reassign<br>anyone|✓|✓|✓|Self<br>only|Self<br>only|—|—|—|
|story.status.change|Move<br>cards on<br>the board|✓|✓|✓|Own|Own +<br>any to<br>"QA<br>failed"|—|—|Own|



|**Permission key**|**What it**<br>**allows**|**PM**|**Lead**|**PO**|**Contri**<br>**b**|**QA**|**Viewer**|**Client**|**Guest**|
|---|---|---|---|---|---|---|---|---|---|
|backlog.prioritise|Reorder<br>backlog,<br>set priority|✓|Within<br>sprint<br>only|✓|—|—|—|—|—|
|acceptance.edit|Write<br>acceptance<br>criteria|✓|—|✓|—|Sugge<br>st|—|—|—|
||Create,<br>start, close|||||||||
|sprint.manage|sprints;<br>move<br>items in<br>and out|✓|✓|Propo<br>se|—|—|—|—|—|
|release.manage|Create<br>releases<br>and<br>milestones,<br>set dates|✓|—|✓|—|—|—|—|—|
|deliverable.approve|Approve or<br>reject a<br>deliverable<br>or<br>milestone|✓|—|✓|—|—|—|Appr<br>(client-<br>visible)|—|
|comment.create|Comment<br>on items|✓|✓|✓|✓|✓|—|Client-<br>visible<br>items,<br>client<br>thread<br>only|Share<br>d<br>items|
||See|||||||||
|comment.internal.view|internal-<br>only<br>comments|✓|✓|✓|✓|✓|✓|—|—|
|file.upload|Upload<br>files|✓|✓|✓|✓|✓|—|Client<br>folder<br>only|Share<br>d<br>items|
|file.delete|Delete files|✓|Own|Own|Own|Own|—|Own|Own|



|**Permission key**|**What it**<br>**allows**|**PM**|**Lead**|**PO**|**Contri**<br>**b**|**QA**|**Viewer**|**Client**|**Guest**|
|---|---|---|---|---|---|---|---|---|---|
|test.manage|Test cases,<br>test runs,<br>test plans|✓|Edit|Read|Read|✓|Read|—|—|
|bug.manage|Create,<br>edit, close<br>bugs|✓|✓|Edit|Edit<br>own<br>and<br>assign<br>ed|✓|Read|Report<br>only<br>(client-<br>visible)|—|
|time.log|Log own<br>time on<br>this project|✓|✓|✓|✓|✓|—|—|✓(if<br>org<br>enabl<br>es<br>guest<br>time)|
|time.view.project|See all<br>time<br>logged on<br>this project|✓|Team<br>members<br>only|—|Own|Own|—|—|Own|
|time.approve|Approve or<br>reject<br>timesheets<br>for this<br>project|✓|✓(if PM<br>delegates)|<sup>—</sup>|—|—|—|—|—|
||See project<br>budget,|||||||||
|budget.view.project|spend and<br>forecast as<br>totals|✓|—|Read|—|—|—|—|—|
|resources.request|Request a<br>person or<br>skill for this<br>project<br>Choose<br>what|<br>✓|✓|—|—|—|—|—|—|
|client.portal.configure|clients see,<br>branding<br>of the<br>portal|✓|—|—|—|—|—|—|—|



|**Permission key**|**What it**<br>**allows**|**PM**|**Lead**|**PO**|**Contri**<br>**b**|**QA**|**Viewer**|**Client**|**Guest**|
|---|---|---|---|---|---|---|---|---|---|
|status.report.publish|Generate,<br>edit and<br>send status<br>reports|✓|Draft|Draft|—|—|—|Receive|—|
||Risks,<br>issues,|||||||||
|risk.manage|assumptio<br>ns,<br>dependenc<br>ies (RAID)<br>Link repo,<br>Slack|✓|✓|✓|Create|Create|Read|—|—|
|integrations.project.m<br>anage|channel,<br>Teams<br>channel to<br>this project|✓|✓|—|—|—|—|—|—|
|data.export.project|Export<br>project<br>data|✓|✓(no<br>time or<br>budget)|✓<br>(backl<br>og<br>only)|—|—|—|Client-<br>visible<br>PDF|—|
|ai.copilot.use|Use the<br>role copilot<br>and "Ask<br>your<br>project"|✓|✓|✓|✓|✓|✓<br>(read-<br>only<br>answer<br>s)|Client-<br>visible<br>data<br>only<br>[Phase<br>5]|—|
||Set<br>autonomy<br>level per|||||||||
|ai.autonomy.set|agent for<br>this project<br>(cannot<br>exceed org<br>cap)|✓|—|—|—|—|—|—|—|
|ai.action.approve|Approve or<br>reject a<br>pending AI<br>action|✓|Actions<br>on sprint,<br>board,<br>assignme<br>nts|Action<br>s on<br>backlo<br>g|Action<br>s on<br>own<br>tasks|Action<br>s on<br>tests<br>and<br>bugs|—|—|—|



|**Permission key**|**What it**<br>**allows**|**PM**|**Lead**|**PO**|**Contri**<br>**b**|**QA**|**Viewer**|**Client**|**Guest**|
|---|---|---|---|---|---|---|---|---|---|
|||||Same|Same|Same||||
|ai.action.undo|Undo an AI<br>action|✓|Same as<br>approve|as<br>appro<br>ve|as<br>approv<br>e|as<br>appro<br>ve|—|—|—|
|ai.log.view|See the<br>agent<br>activity log|✓|✓|✓|Own<br>tasks|Own<br>tasks|<sup>Read</sup>|—|—|
|||||||||Milesto||
|prediction.view|See delay<br>predictions<br>and<br>reasons|✓|✓|✓|✓|✓|✓|ne<br>forecast<br>only, if<br>PM<br>turns it<br>on|<br>—|
|teamhealth.view.proje<br>ct|Team<br>health<br>signals for<br>this project|Agg<br>(min<br>5<br>peopl<br>e)|Agg (min<br>5 people)|<sup>—</sup>|Own<br>signals<br>only|Own<br>signals<br>only|<br>—|—|—|



# **5.6 Field-level visibility (who sees which data inside a record)** 

Some fields are hidden even when the user can open the record. The API must strip these fields from the response; hiding them only in the UI is a security bug. 

|**Data**|**Visible to**|**Hidden from everyone else (field**<br>**removed from API response)**|
|---|---|---|
|Cost rate of a person|||
|(what they cost the<br>company)|Owner, Finance|Yes|
|Billing rate of a person<br>(what the client is<br>charged)|Owner, Finance, PM of that project<br>(for that project only)|Yes|
|Salary, grade, cost centre|Owner, Finance, Resource Manager|Yes|
||The person, their Lead and PM in that||
|Individual hours on a task|project, PMO, Finance, Resource<br>Manager|Others see only task total hours|
|Leave reason|The person and Resource Manager|Others see "Unavailable" only|



|**Data**|**Visible to**|**Hidden from everyone else (field**<br>**removed from API response)**|
|---|---|---|
|Individual team health<br>signals|Only the person themself|Everyone, including Owner. No<br>admin override exists.|
|Team health aggregates|PM, Lead, PMO, Exec, Resource<br>Manager, only when the group has at<br>least 5 people|Groups under 5 show "Not<br>enough people to show safely"|
|Internal comments|Internal project members|Clients, Guests|
|Items not marked "Client-<br>visible"|Internal members|Clients|
|Private tasks (personal to-<br>dos marked private)|The creator only|Everyone, including PM and<br>Admin; excluded from AI agents<br>too|
|Audit log entries|Owner, Admin, Auditor|Everyone else|



# **5.7 Client and guest rules** 

- Every story, milestone, file and comment has a **Client-visible** toggle (default **off** ). Only the PM can turn it on for milestones and the portal; PM, Lead and PO can turn it on for individual items. 

- Clients cannot create tasks. They use a **Request** form in the portal (title, description, attachment, priority suggestion). A request lands in the PM's inbox and becomes a story only when the PM or PO accepts it. 

- Clients comment in a separate **client thread** on each item. Internal comments never show in the portal. 

- Clients cannot see: member names other than the PM and people the PM marks as "clientfacing", time logged, budget, internal statuses (the portal shows simplified statuses: Not started, In progress, Ready for review, Approved, Changes requested). 

- A Client or Guest invited to two projects of the same organisation sees each project separately and never sees the other client's project, even inside one organisation. 

- Guest access ends automatically on the expiry date. The PM gets an email 7 days before. Expired guests keep nothing; their logged work stays in the project under their name with "(expired guest)". 

- Auditor access ends automatically; every page an Auditor opens is written to the audit log. 

# **5.8 Custom roles** 

Available on Professional (project roles only) and Enterprise (org and project roles) [DECISION D-06]. 

1. Admin opens **Admin → Roles** and clicks **Create role** or **Duplicate** on any system role. 

2. The editor shows every permission key from 5.4 or 5.5 as a row with a scope dropdown (None, Own, Project, All, Read) where the permission supports scopes. 

3. A custom role can never grant more than **Admin** (for org roles) or **Project Manager** (for project roles). delete, org.owner.transfer and billing.manage are never available in custom roles. 

4. System roles cannot be edited or deleted, only duplicated. 

5. A custom role in use cannot be deleted until every user is moved to another role; the delete dialog lists the affected users and asks for a replacement role. 

6. Every change to a role is written to the audit log with before and after values. 

7. **Preview as role:** the editor has a button "View as this role" that opens the app in a read-only preview showing exactly what that role sees. Nothing can be changed in preview mode. 

# **5.9 Rules and edge cases (no exceptions)** 

# **# Situation Required behaviour** 

|R-<br>01|Last Owner tries to leave, be<br>deactivated or change their<br>role|Blocked with message "Transfer ownership first."|
|---|---|---|
|||New permissions apply on their next API call. Server checks the|
|R-<br>02|User's role is changed while<br>they are logged in|role on every request; no permissions are cached in the browser<br>token beyond the user id and org id. Open pages refresh their<br>menu within 60 seconds.|
|R-<br>03|<sup>User is deactivated</sup>|All sessions end within 60 seconds; API tokens and integrations<br>connected by them are revoked; their open tasks stay assigned<br>but are flagged "Owner inactive" to the PM; their seat is freed.|
|R-<br>04|User is removed from a<br>project|Their tasks in that project become unassigned and appear in the<br>PM's "Needs owner" list; their time logs stay.|
|R-<br>05|Project has no PM (PM left or<br>was removed)|PMO and Admins get an alert; the project shows a banner "No<br>project manager" until one is set. A project can never be saved<br>with zero PMs through the members screen.|
|R-<br>06|User has two roles that<br>conflict (e.g. org role Finance,<br>project role Contributor)|Union rule applies (5.1): they can log time as Contributor and see<br>rates as Finance.|
|R-<br>07|User tries to open a record<br>they cannot access (direct<br>URL or API)|Return**404 Not found**, not 403, so the existence of the record is<br>not revealed. UI shows "This page doesn't exist or you don't have<br>access."|
|R-<br>08|Plan is downgraded and loses<br>a feature|Data is kept read-only for 90 days; roles that depended on the<br>feature keep read access; nobody can create new records in that<br>module.|



# **# Situation Required behaviour** 

Invites for internal roles are blocked with "Seat limit reached — R- 09<sup>Seat limit reached</sup> ask an Owner to add seats." External roles (Client, Guest, Auditor) are not blocked up to the plan's external limit. 

Someone invites an email 

- R- from a personal domain Allowed, but Admin sees a warning; Enterprise orgs can turn on 10 (gmail.com etc.) as an internal "Only company domains for internal users". user 

R- 11<sup>An AI agent acts</sup> 

The agent acts **on behalf of a user** and can never do more than that user's role allows. Scheduled agent actions use the permissions of the PM who configured them; if that PM loses access, the schedule pauses and notifies the PMO. 

R- 12<sup>Export of data</sup> R- 13<sup>Search</sup> 

Exports apply the same field-level rules as the screen (5.6). An export never contains a field the exporting user cannot see. 

Search results are filtered by the same rules before ranking; hidden records never appear, not even as a count. 

R- 14<sup>Notifications and emails</sup> 

A notification never contains data the recipient cannot see (for example, a client notification never quotes an internal comment). 

- R- Integrations (Slack, Teams, A bot answer uses the permissions of the linked user who asked. 15 WhatsApp bot) Unlinked users get "Link your account to use this." 

# **5.10 How to build it** 

**Enforcement lives on the server.** The UI hides buttons for usability only; every API endpoint checks permission again. 

1. Store the permission catalogue as one versioned JSON file, json, holding every key from 5.4 and 5.5 with its description and allowed scopes. The roles screen, the API checks and the test suite all read from this one file. 

2. Store system roles as JSON (role → list of {permission, scope}); store custom roles in the database in the same shape. 

3. Write one function used everywhere: can(user, permissionKey, resource) → boolean. It loads the user's org role and their project role for projectId, merges them by the union rule, applies external caps, then plan limits, then checks scope (Own compares resource.createdBy or resource.assigneeIds with user.id; Client-visible checks resource.clientVisible). 

4. Add a middleware or decorator on every route: @requires('story.delete'). A route without a declared permission must fail the build (lint rule or startup check). 

5. For list endpoints, filter in the database query (add WHERE project_id IN (user's projects) and client-visible conditions), never fetch everything and filter in code. 

6. Apply field-level rules (5.6) in a single response serializer per entity, not in each endpoint. 

7. Cache a user's resolved permissions per request only. Invalidate on role change (R-02). 

8. Return the user's resolved permission list in GET /me/permissions so the frontend can hide menu items and buttons. Frontend uses a <Can permission="story.delete" resource={story}> wrapper component. 

9. Log every permission change, role assignment, invite, deactivation and denied access attempt to the audit log (Phase 6 extends this). 

**Testing:** generate automated tests from the matrices. For every row in 5.4 and 5.5 and every role column, one test calls the API as that role and asserts allowed (2xx) or denied (404). That is roughly 70 permissions × 16 roles ≈ 1,100 generated tests. Any change to permissions.json without matching test results fails CI. 

# **5.11 Screens to build for RBAC** 

|**ID**|**Screen**|**Who can open it**|**Must contain**|
|---|---|---|---|
|P2-<br>01|<sup>Admin → People</sup>|Owner, Admin, PMO<br>(read), Resource<br>Manager|Table: name, email, org role, projects count, status<br>(Active, Invited, Deactivated), last active. Filters by<br>role and status. Bulk actions: change role, deactivate,<br>resend invite.|
||||Multiple emails at once, org role dropdown (only|
|P2-|Invite users|Anyone with|roles the inviter may grant), optional project and|
|02|modal|members.invite|project role, personal message. Invite link expires in 7<br>days.|
|P2-<br>03|<sup>Admin → Roles</sup>|<sup>Owner, Admin</sup>|List of system and custom roles with user count; role<br>editor (5.8); "View as this role" preview.|
|P2-<br>04|Project →<br>Members tab|PM; Lead (limited)|Members with project role dropdown; separate<br>"External" section for Clients and Guests with expiry<br>date and client-visible settings.|
|P2|Role-based||One dashboard per role as listed in 5.3; users can|
|-<br>05|home<br>dashboards|All roles|hide or reorder widgets but cannot add widgets their<br>role cannot see.|
|P2-|Access denied /<br>|<sup>All</sup>|Message from R-07 and a "Request access" button|
|06|not found page||that notifies the project's PM.|
|P2-<br>07|Access request<br>inbox|PM, Admin|Pending requests with approve (pick role) or reject.|
|P2-|My profile →|All|Read-only list of the user's org role and each project|
|08|My access||role, so users know what they can do.|



# **5.12 Phase 2 acceptance** 

- ☐ All generated matrix tests pass (5.10). 

- ☐ Manual check: log in as each of the 16 roles in a seeded demo org and confirm the home dashboard and menu match 5.3 exactly. 

- ☐ Direct API calls with a Contributor token to a project they are not in return 404 for every endpoint. 

- ☐ A client user cannot find any internal comment, time entry or budget value through UI, API, search, export or notification. 

- ☐ A role change takes effect within 60 seconds without the user logging out. 

- ☐ Penetration test of IDOR (changing ids in URLs) on all endpoints finds nothing. 


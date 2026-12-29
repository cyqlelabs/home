# Product Marketing Context

*Last updated: 2026-12-12. Source of truth: `platform/docs/CONVERSION_PLAN.md` §4. This replaces the April "P2P cloud desktop you can share" positioning.*

## The one promise

**Cyqle is the cloud computer for your agents.** For developers and small teams who already work with AI agents. Unlike a VPS or a headless sandbox, you can watch it work and take over when it gets stuck. Unlike your laptop, whatever goes wrong stays there.

- **Headline:** Your agent's own computer. / *Una computadora propia para tu agente.*
- **Primary button:** Connect your agent, free / *Conecta tu agente gratis*
- **Trust line:** Works with the agent you already use. No card needed. / *Funciona con el agente que ya usas. Sin tarjeta.*

Every page, ad, email and post tells this one story. Collaboration, the REST API and snapshots are supporting reasons, never the headline.

## Who it is for

People who already run agents (Claude Code, Codex, OpenClaw, Hermes, Gemini CLI, Cursor) and want them working somewhere other than their own laptop: indie developers, technical freelancers, founders of teams of 1–10.

- **What they use today:** their own computer, a headless VPS with tmux and Tailscale, a Mac mini, or box, Orgo or E2B Desktop.
- **Why they switch:** the agent needs a real logged-in browser; they fear giving it their own machine; they want it working while they sleep; it gets stuck at a login, a 2FA code or a captcha and needs a person.
- **Where they gather:** r/ClaudeAI, r/ClaudeCode, r/LocalLLaMA, r/selfhosted, the OpenClaw and Hermes communities, Hacker News, X.

**Not the audience now:** people looking for a free PC or "virtual office", non-coders who want a built-in agent, remote teams sharing a desktop, multi-account browser users, B2B sandbox infrastructure buyers.

## Three pillars

1. **Away from your laptop.** Each desktop is isolated, with encrypted storage; damage stays there.
2. **Watch and step in.** Live view, your cursor next to its cursor; rescue it at the login, 2FA or captcha.
3. **Still there tomorrow.** Files, logged-in sessions and tools stay on paid plans; free desktops keep their files once the free plan v2 ships (plan T10). Until then, say it only about paid plans.

**The one thing only Cyqle does:** several people and agents on one desktop, each with their own cursor. Sell it as supervision and rescue, never as "agents collaborating".

**Foil:** the headless VPS you cannot see, and your own laptop you cannot risk.
**Why now:** agents do real work (90% of developers use them weekly) but cannot be trusted alone; the best agent finishes 32% of long desktop tasks.

## Names

- **Cyqle** is the computer. **Factor** is the open-source agent with its own site.
- Inside Cyqle, Factor is one compatible agent and a ready-made agent desktop. Until 2027-03-13 it stays off the homepage, the ads and the first-session screens.
- Never "Operator" or "AI Operator" (reads as OpenAI's product).

## What is true (say only this)

| Topic | Say | Never say |
|---|---|---|
| Isolation | Each desktop has its own network and its own encrypted storage, with keys made for that desktop | "Zero-knowledge", "we couldn't read your data even if we wanted to" |
| Streaming | The screen streams through our servers to your browser | "Peer-to-peer streaming", "no server in your data path", "low latency" |
| Audits | Nothing, until an audit exists | "Annual third-party audits and penetration testing" |
| Speed | Desktops start in seconds | "Sub-5-second boot" (unmeasured) |
| Scale | Snapshot a desktop and boot copies of it | "Clone thousands" |
| Phones | Nothing in headlines until the phone view ships (plan T27) | "Native mobile experience" |
| Queues | Nothing | "Priority queue" (not implemented) |
| Popularity | Nothing | "Most popular" on any plan (no sales back it) |

**Stack anonymity (`platform/docs/MARKETING.md`):** never name the underlying technology, libraries or vendors; describe them by role. Naming the user's own agents (Claude Code, Codex, OpenClaw, Hermes) is fine: that is compatibility.

## Plans (Dec 2026)

- **Live today:** Free (5 hours of running time a month, 1 vCPU, 2 GB, files kept while it sleeps, no AI usage), Lite USD 6, Pro Standard USD 12 (2 vCPU, 4 GB, 40 GB), Turbo USD 23 (4 vCPU, 8 GB, 60 GB), Max USD 45, pay-per-hour USD 0.02/h; downloads up to 1 Gbps on every plan; AI credit packs for the built-in agent.
- **Planned (T09, after "paying keeps your desktop" ships):** new buyers see Free, Personal USD 12 and Turbo USD 23; Lite and pay-per-hour hidden; Max under "Need more?". Existing customers keep their plan.
- **Currency words:** "hours" for desktop time; "AI credits" only next to the built-in agent, never on plan cards, never with decimals.
- **The free plan includes no AI usage.** Never promise free AI.

## Objections

| Objection | True answer |
|---|---|
| "Is it safe to let my agent loose?" | It runs on its own desktop, with its own network and encrypted storage, not on your laptop. Its key can't touch billing, sharing or your account. |
| "Why not a VPS with tmux?" | You can't see a VPS. Here you watch the agent and step in at the login it can't pass. |
| "Why not my laptop or a Mac mini?" | A mistake there hits your files and accounts; here it stays on that desktop. |
| "Which agents work?" | Claude Code, Codex, Gemini CLI, Qwen Code and Cursor connect with one command; anything else through a short prompt and the REST API. |
| "What does it cost?" | Free to start, no card. Paid plans per desktop from USD 6 today. |

## Voice

- Direct, technical, plainspoken; short sentences; concrete words (cursor, window, login, file, snapshot).
- No exclamation points, no "revolutionary", "leverage", "AI-powered", "platform".
- **Spanish:** neutral Latin American Spanish with *tú* ("conecta", "puedes", "haz"), never voseo ("conectá", "podés", "hacé").

## Proof points

None published yet. Design partners (plan T17) supply the first cases with a screenshot and the time saved. Until then: no customer logos, no invented quotes, no unmeasured numbers.

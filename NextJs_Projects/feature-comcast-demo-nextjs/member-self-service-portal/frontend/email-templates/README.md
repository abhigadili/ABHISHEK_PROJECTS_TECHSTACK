# Xfinity Membership — notification email templates

Five standalone, self-contained HTML emails — one per notification type. Each file
is a complete, valid email (no shared partials to assemble), so any one of them
can be handed off or sent through a testing tool on its own.

Built table-based with inline styles and Outlook (Word-engine) hardening: a VML
fallback button, an MSO-only fixed-width wrapper table, `bgcolor` attributes
alongside CSS backgrounds, and no `rgba()` (Outlook desktop doesn't render it).
The Xfinity wordmark is a styled text lockup ("xfinity", bold, lowercase, DM
Sans/Segoe UI/Arial fallback stack) rather than an inline SVG or hosted image.
Inline `<svg>` is stripped by most webmail clients (Gmail, Yahoo, Outlook.com)
and unsupported entirely in Outlook desktop, so a real logo asset would fail to
render for most recipients. No hosted raster (PNG) version of the mark exists
at Comcast's asset CDN to fall back to via `<img>`, so text is the reliable
choice here — same rendering everywhere, no blocked-image risk.

| File | Fires on (mockClient.ts notification kind) |
|---|---|
| `01-welcome-signup.html` | `signup` |
| `02-tier-upgrade.html` | `tier-up` |
| `03-benefit-unlocked.html` | `new-benefit` |
| `04-benefit-claimed.html` | claim flow confirmation |
| `05-reward-expiring.html` | `expiring` |

## Merge tokens

Every file uses `${token_name}` placeholders — resolve these (NiFi
`ReplaceText`/ExpressionLanguage, or any templating step) before send.

**Common to all five:**
- `${member_first_name}` — Denise
- `${cta_url}` — destination the button links to
- `${preheader_text}` — hidden inbox-preview line

**02-tier-upgrade.html** only:
- `${tier_name}` — Silver / Gold / Platinum / Diamond
- `${tier_color_hex}` — must match `TIER_STYLE.hex` in the member app:
  Silver `#5b4fa0` · Gold `#d58f14` · Platinum `#3c5fed` · Diamond `#7d33ea`
- `${tier_benefit_summary}` — e.g. "Priority support and a free line upgrade are now included."
- `${points_balance}`

**01-welcome-signup.html** only:
- `${tier_name}`

**03-benefit-unlocked.html** only:
- `${benefit_name}`, `${benefit_description}`

**04-benefit-claimed.html** only:
- `${benefit_name}`, `${redemption_code}`, `${expiry_date}`

**05-reward-expiring.html** only:
- `${benefit_name}`, `${expiry_date}`, `${days_left}`

## Footer

Legal link labels, `© 2026 Comcast`, and the physical mailing address are pulled
from xfinity.com's own site footer. "Manage email preferences" and "About
Xfinity Membership" link to real, live Xfinity URLs (`xfinity.com/myaccount`,
`xfinity.com/membership`) rather than placeholders.

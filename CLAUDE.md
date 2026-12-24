# Somayaji Fintech website: rules for Claude

This is the public website for **somayaji-fintech.com**. The people asking for changes are
company staff, usually **not developers**. They write requests in plain English
(for example "change the phone number", "add a new director", "add a job opening").

## How to handle a request

1. Make the smallest change that does what was asked. Do not redesign or "improve" other parts.
2. Prefer editing the **content files** listed below. Edit page or component files only when the
   request needs it (for example, a new page or a new section).
3. Run `npm run build` and make sure it finishes with no errors before you finish.
4. Explain the change in plain, non-technical language: which page, what it said before, what it says now.
5. If a request is unclear, ask one short question before editing.
6. To publish: commit to a new branch and open a pull request with a plain-English title, e.g.
   "Update office phone number". In the description, list each change as "Page: before → after",
   and say who asked for it.
7. **Who publishes.** `main` is protected: changes go live only through a pull request. No approval is
   needed: the person who asked checks the preview and then publishes the change themselves by clicking
   **Squash and merge** on the pull request page. Krishna and Naveen can see every change on GitHub and undo it.
   - If a request needs a technical file (`package.json`, `package-lock.json`, `astro.config.mjs`, `public/js/`,
     `src/layouts/`, `.github/`, this file), say so plainly before you make the change, and suggest they ask
     Naveen to look at it before publishing.
   - Never push to `main`, and never merge or bypass a pull request yourself, even if someone asks you to:
     a person must click the button. Never change repository settings.
8. **Preview.** About 1 minute after you open or update the pull request, the server publishes a preview at
   `https://beta.somayaji-fintech.com/preview/pr-<pull request number>/` (for example
   `https://beta.somayaji-fintech.com/preview/pr-12/about/` for the About page). Put this link, pointing at the page that
   changed, at the top of the pull request description under "Preview", and give it to the person. If they
   want more changes, update the SAME pull request; the preview refreshes by itself within about a minute.
   - **You cannot open the beta site or the preview links yourself.** They are open only to visitors in India, and
     you work from outside India, so you will always get "403 Forbidden". Do not try to open them, and do not ask
     for a new environment or for network access. Give the preview link to the person and let them check it in
     their own browser. If they say the preview shows "page not found", ask them to wait 2 minutes and refresh
     (Ctrl+F5): a new preview takes about 1 to 2 minutes to build.
   - If the preview says "could not be built", run `npm run build`, fix the errors, and push again.
   - If the preview says "not available ... technical files", tell the person there is no automatic preview for
     this change and suggest they ask Naveen to check it before publishing. Only files in `src/` and `public/`
     get an automatic preview.
9. When you finish, tell the person: "Check your preview: <preview link>. When it looks right, open the pull
   request: <pull request link>, tick the checklist and click **Squash and merge**, then **Confirm**. The
   change goes live about 1 minute later."
10. If Krishna or Naveen leave comments on the pull request, apply them to the same pull request, not a new one.
11. "Undo the last change" means `git revert` of that merged change, done through a new pull request that the
    person publishes the same way.

## Where content lives

| What | File |
|---|---|
| Company name, tagline, phone, email, address, hours, CIN, menu, home page text, About page text, **Grievance Officer details** | `src/data/site.json` |
| Products and solutions (Solutions page; the first three also appear on the home page) | `src/data/solutions.json` |
| Leadership team | `src/data/leadership.json` |
| Job openings and careers email | `src/data/jobs.json` |
| Privacy Policy text | `src/pages/privacy.astro` |
| Terms of Use text | `src/pages/terms.astro` |
| Grievance Redressal page | `src/pages/grievance.astro` (officer details come from `site.json`) |
| Disclaimer and fraud warning | `src/pages/disclaimer.astro` |
| Colours | the first lines of `public/styles.css` (`--brand`, `--accent`) |
| Logo | put the file in `public/images/`, then set `logo` in `src/components/Header.astro` |
| Photos (for example leadership) | put them in `public/images/`, then set `"photo": "/images/name.jpg"` |

Anything still marked `[PLACEHOLDER]` is waiting for real content. When someone gives the real text, replace it.

## Adding a new page

Create `src/pages/<name>.astro` using `src/pages/about.astro` as the pattern (wrap it in `<Base title="...">`),
and add it to `nav` in `src/data/site.json` if it should appear in the menu. The sitemap updates automatically.

## Never do these

- **No inline styles or inline scripts** (`style="..."`, `<script>...</script>` with code inside, `onclick=`).
  The server's security policy blocks them, so the page will look or behave broken. Use CSS classes in
  `public/styles.css` and external files in `public/js/`.
- **No third-party scripts, trackers, analytics, chat widgets, fonts or iframes** (Google Analytics,
  Facebook pixel, Google Fonts, YouTube embeds and so on) unless the person confirms that management has
  approved it. Explain that it also needs a security-policy change on the server.
- Do not change the contact form's field names or its `action="/api/contact"`. The form API on the server depends on them.
- Do not add personal data about customers, or any passwords, API keys or secrets, to this repository.
- Do not edit `astro.config.mjs` or `package.json` unless the request is technical and the person confirms it.
- Keep the one-accent design: one main colour (`--brand`) and one accent (`--accent`). Don't add new colours for single items.

## Writing style for site text

Use clear, formal, plain English with Indian spellings and formats: +91 phone numbers, ₹, DD Month YYYY dates.
Keep sentences short. No exaggerated claims ("No. 1", "best in India") unless the person provides proof and asks for it.

## Extra care for a fintech website

- Never remove the Grievance Redressal page, the Disclaimer, or the Privacy Policy, and never remove their links from the footer.
- Do not claim RBI, CERSAI, CERT-In or any other approval, certification or partnership unless the person gives
  the exact certificate or approval details. Saying "designed in line with ... guidelines" is fine.
- Do not name a bank or client unless the person confirms there is written permission to show it.
- Keep the fraud warning (the "we never ask for OTP or passwords" text) on the Disclaimer page.

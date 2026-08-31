<div align="center">

# ◆ Preact Security Policy Studio

**A production-minded access-policy studio with JSON Logic conditions, conflict visibility, scenario evaluation, versioning, and kill controls.**

![Preact](https://img.shields.io/badge/Preact-10-673ab8?style=for-the-badge&logo=preact&logoColor=ffffff)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=for-the-badge&logo=typescript&logoColor=ffffff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=ffffff)
![Policy Studio](https://img.shields.io/badge/Policy_Studio-Workspace-24817A?style=for-the-badge)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=ffffff)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

</div>

---

## ✨ Highlights

- **Policy Inventory:** Searches allow, deny, enabled, and disabled rules.
- **JSON Logic Editor:** Edits executable conditions with parse feedback.
- **Scenario Simulator:** Evaluates role, department, country, trust, and amount context.
- **Deterministic Decision:** Applies priority ordering and secure default deny.
- **Conflict Visibility:** Detects opposite effects at the same resource, action, and priority.
- **Versioned Saves:** Increments policy version and timestamp on every edit.
- **Safe Duplication:** Creates disabled policy copies for controlled experimentation.
- **Emergency State:** Enables and disables individual rules without deleting history.

## 🧱 Project Structure

```text
public/favicon.svg
public/sample-policies.json
src/app.tsx
src/components/policy-editor.tsx
src/components/policy-list.tsx
src/domain/policies.ts
src/index.css
src/main.tsx
src/services/policy-store.ts
```

## 🛠️ Tech Stack

- Preact 10 with Vite 8
- TypeScript 6
- Tailwind CSS 4
- Prettier 3
- JSON Logic for executable policy conditions
- Fuse.js, Zod, IndexedDB, nanoid, date-fns, and Lucide icons

## 📦 Included Demo Data

`public/sample-policies.json` includes six synthetic allow and deny policies across finance approval, device trust, report export, regional targeting, and legacy override states.

All organizations, identities, amounts, events, and operational records are synthetic and remain in the browser.

## 🚀 Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## 🔌 Extension Notes & Nuances

- Replace `src/services/policy-store.ts` with a versioned policy and approval API.
- Client evaluation is explanatory only; production authorization must be enforced on a trusted service.
- Validate policy schemas, referenced attributes, types, and unreachable branches before publication.
- Use staged rollout, peer approval, immutable versions, and rollback for policy changes.
- Conflict detection is deliberately conservative and should be extended with semantic overlap analysis.
- Never rely on hidden UI controls as access enforcement.

## 🧪 Build & Checks

```bash
npm run format:check
npm run build
npm run preview
npm audit --omit=dev
```

## 🌐 Vercel Deployment

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

## 📄 License

MIT License. See [LICENSE](./LICENSE).


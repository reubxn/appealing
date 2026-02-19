# Appealing – LC Appeals Planner

**Live:** [appealing.vercel.app](https://appealing.vercel.app)

A small web app for **Leaving Certificate (LC)** students in Ireland. Add your subjects and enter your **raw marks** (the "Total Marks" on your SEC portal). The app shows how many raw marks you need to find to reach the next grade boundary for each subject, using the official PMA (Percentage Marks Adjustment) formula.

**Note:** The PMA formula constants in this app are for **2025** only (the inflation-adjustment year at time of writing). If the SEC publishes new constants for later years, a PR adding support for them would be very much appreciated.

## Features

- Add multiple subjects (Higher or Ordinary level) with raw marks
- See current grade and target grade after PMA
- See how many extra raw marks are needed to reach the next grade boundary
- Data stored in your browser (localStorage); no account or server required

## Tech stack

- **Next.js 14** (React 18)
- **TypeScript**
- **Tailwind CSS**
- **Radix UI** (Popover, Tooltip), **cmdk** (command palette), **lucide-react** (icons)

## Getting started

### Prerequisites

- Node.js 18+
- npm (or yarn/pnpm)

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build for production

```bash
npm run build
npm start
```

### Lint

```bash
npm run lint
```

## Project structure

- `pages/` – Next.js pages (`index`, `_app`)
- `components/` – React UI components
- `lib/` – validation and utilities
- `Appeals.tsx` – main appeals planner app (client-only, loaded dynamically)

## Author

[reubxn](https://github.com/reubxn)

# Frontend

React + Vite (JavaScript) frontend configured with Tailwind CSS v4, `@/` path aliases, Oxlint, and Prettier.

## Getting Started

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run Oxlint checks across the codebase

## Folder Structure

```text
src/
├── assets/         # Static assets (images, icons, fonts)
├── components/
│   ├── common/     # Reusable UI primitives (buttons, inputs, modals)
│   └── layout/     # Shell, navbar, sidebar, and page layouts
├── constants/      # App-wide constants and environment config
├── context/        # React Context providers
├── hooks/          # Custom React hooks
├── pages/          # Route/page-level components
├── services/       # API clients and domain service modules
├── utils/          # Pure helper and formatting utilities
├── App.jsx         # Root application component
├── index.css       # Tailwind CSS v4 entry and @theme tokens
└── main.jsx        # React DOM entry point
```

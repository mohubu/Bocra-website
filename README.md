# BOCRA Website

Website portal for the **Botswana Communications Regulatory Authority (BOCRA)** — the independent regulator of telecommunications, broadcasting, postal and internet services in Botswana.

## Tech Stack

| Tool | Purpose |
|------|---------|
| [Vite 8](https://vitejs.dev/) | Build tool & dev server |
| [React 19](https://react.dev/) | UI components (JSX) |
| [IBM Carbon Design System](https://carbondesignsystem.com/) | Styles (`@carbon/styles`) and icons (`@carbon/icons-react`) |
| [Lightning CSS](https://lightningcss.dev/) | CSS transformation (configured in Vite) |
| [Bun](https://bun.sh/) | JavaScript runtime & package manager |

## Prerequisites

- **[Bun](https://bun.sh/)** (v1.0+) — install via `curl -fsSL https://bun.sh/install | bash` (macOS/Linux) or `powershell -c "irm bun.sh/install.ps1 | iex"` (Windows)

> **Note:** You can also use [Node.js](https://nodejs.org/) (v18+) with npm if you prefer. Replace `bun` with `npm` in the commands below.

## Getting Started

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd Bocra-website
   ```

2. **Install dependencies**

   ```bash
   bun install
   ```

3. **Start the development server**

   ```bash
   bun run dev
   ```

   The site will be available at `http://localhost:5173` (default Vite port).

4. **Build for production**

   ```bash
   bun run build
   ```

   Output goes to the `dist/` directory.

5. **Preview the production build**

   ```bash
   bun run preview
   ```

## Project Structure

```
Bocra-website/
├── index.html                      # Home page
├── ict-licensing-frameworks.html   # ICT licensing frameworks page
├── dashboard.html                  # Dashboard page
├── signin.html                     # Sign-in page
├── internet.html                   # Internet sector page
├── vite.config.js                  # Vite configuration (multi-page setup)
├── package.json
├── public/                         # Static assets (copied as-is to dist)
└── src/
    ├── shell.js                    # Global shell / header logic
    ├── mega-menu.js                # Mega-menu navigation
    ├── carbon-icons.jsx            # Carbon icon rendering (React)
    ├── leadspace-newsfeed.js       # News feed carousel
    ├── dashboard.js                # Dashboard page logic
    ├── licensing-page.js           # Licensing page logic
    ├── faq-licensing.js            # FAQ accordion for licensing
    ├── signin.js                   # Sign-in form logic
    ├── bocra-shell.css             # Global shell / header styles
    ├── leadspace-expanded.css      # Hero section styles
    ├── sector-strip.css            # Sector cards styles
    ├── self-service.css            # Self-service grid styles
    ├── dashboard.css               # Dashboard styles
    ├── ict-licensing.css           # Licensing page styles
    ├── internet-page.css           # Internet page styles
    └── signin.css                  # Sign-in page styles
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `bun run dev` | Start Vite dev server with hot reload |
| `bun run start` | Alias for `dev` |
| `bun run build` | Build optimised production bundle to `dist/` |
| `bun run preview` | Serve the production build locally |

## Multi-Page Setup

This project uses Vite's multi-page application mode. Each HTML file is a separate entry point configured in [vite.config.js](vite.config.js). To add a new page:

1. Create a new `.html` file in the project root.
2. Add it to the `build.rollupOptions.input` object in `vite.config.js`.
3. Link to it from other pages using relative paths (e.g. `/new-page.html`).

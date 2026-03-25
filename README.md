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

## Module Status

### Pages

| Status | Page | File | Description |
|--------|------|------|-------------|
| ✅ Done | Home | `index.html` | Landing page with hero, news feed, sector cards, self-service grid |
| ✅ Done | ICT Licensing Frameworks | `ict-licensing-frameworks.html` | Licensing document browser with keyword search & FAQ accordion |
| ✅ Done | Internet Sector | `internet.html` | Internet regulation overview with sector-specific content |
| ✅ Done | Sign In | `signin.html` | Authentication form with validation |
| ✅ Done | Sign Up | `signup.html` | New account registration |
| ✅ Done | Forgot Password | `forgot-password.html` | Password recovery request |
| ✅ Done | Reset Password | `reset-password.html` | Password reset form |
| ✅ Done | Dashboard | `dashboard.html` | Authenticated user portal (licence overview, applications) |
| ✅ Done | My Complaints | `my-complaints.html` | User's filed complaints list |
| ✅ Done | File a Complaint | `complaints.html` | Complaint submission form |
| ✅ Done | Track Complaint | `track-complaint.html` | Complaint status tracker |
| ✅ Done | Account | `account.html` | User account / profile management |

### Shared Components (JS)

| Status | Module | File | Description |
|--------|--------|------|-------------|
| ✅ Done | Global Shell | `src/shell.js` | Header, footer, mobile nav, mega-menu bootstrap |
| ✅ Done | Mega Menu | `src/mega-menu.js` | Full navigation with 5 sections (About, Licensing, Consumer, Digital, Media) |
| ✅ Done | Carbon Icons | `src/carbon-icons.jsx` | React-based icon rendering from `@carbon/icons-react` |
| ✅ Done | News Feed | `src/leadspace-newsfeed.js` | Paginated latest-news carousel on the home page |
| ✅ Done | Dashboard Logic | `src/dashboard.js` | Dashboard page interactions and sign-out |
| ✅ Done | Licensing Page | `src/licensing-page.js` | Document filtering, keyword search, tabs |
| ✅ Done | FAQ Accordion | `src/faq-licensing.js` | Expandable FAQ section for licensing |
| ✅ Done | Sign-in Logic | `src/signin.js` | Form validation and auth flow |

### Stylesheets (CSS)

| Status | Module | File |
|--------|--------|------|
| ✅ Done | Shell & Header | `src/bocra-shell.css` |
| ✅ Done | Hero / Leadspace | `src/leadspace-expanded.css` |
| ✅ Done | Sector Cards | `src/sector-strip.css` |
| ✅ Done | Self-Service Grid | `src/self-service.css` |
| ✅ Done | Dashboard | `src/dashboard.css` |
| ✅ Done | ICT Licensing | `src/ict-licensing.css` |
| ✅ Done | Internet Page | `src/internet-page.css` |
| ✅ Done | Sign-in | `src/signin.css` |

### Sector Pages (from navigation)

| Status | Section | Notes |
|--------|---------|-------|
| ✅ Done | Internet | Built — `internet.html` |
| 🚧 Pending | Postal | Links to external `bocra.org.bw` — local page not yet built |
| 🚧 Pending | Broadcasting | Links to external `bocra.org.bw` — local page not yet built |
| 🚧 Pending | Telecommunications | Links to external `bocra.org.bw` — local page not yet built |

### Mega-Menu Sections (content areas)

| Status | Section | Notes |
|--------|---------|-------|
| 🚧 Pending | About BOCRA | Profile, Leadership, Strategy, Careers — all link to external `bocra.org.bw` |
| ✅ Done | Licensing | Apply, Renew, Type Approval, Framework — portal pages built |
| 🚧 Pending | Consumer Protection | Rights, Complaints forms built; Tariffs & comparison tools pending |
| 🚧 Pending | Digital Services | Internet page built; Domain registry, Cybersecurity, Data dashboards pending |
| 🚧 Pending | Media | Media Centre, Events, Contact — all link to external `bocra.org.bw` |

## Project Structure

```
Bocra-website/
├── index.html                      # Home page
├── ict-licensing-frameworks.html   # ICT licensing frameworks
├── internet.html                   # Internet sector page
├── signin.html                     # Sign-in page
├── signup.html                     # Sign-up page
├── forgot-password.html            # Forgot password
├── reset-password.html             # Reset password
├── dashboard.html                  # User dashboard
├── my-complaints.html              # User complaints list
├── complaints.html                 # File a complaint
├── track-complaint.html            # Track complaint status
├── account.html                    # Account management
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

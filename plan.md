# Implementation Plan - NOVA Portfolio 2026

## Phase 1: Project Setup

### 1.1 Initialize Next.js Project
- [ ] Run `npx create-next-app@latest . --typescript --eslint --app --src-dir=false --import-alias="@/*" --no-tailwind`
- [ ] Install dependencies: `better-sqlite3`, `framer-motion`, `xlsx`, `zod`
- [ ] Configure TypeScript strict mode

### 1.2 Project Structure
- [ ] Create directory structure (app, lib, public)
- [ ] Set up CSS variables in globals.css
- [ ] Configure next.config.js

---

## Phase 2: Database Layer

### 2.1 SQLite Setup
- [ ] Create `lib/db.ts` with better-sqlite3 initialization
- [ ] Define database schema (contacts, projects tables)
- [ ] Create seed data for demo

### 2.2 Database Operations
- [ ] Implement CRUD functions in lib/db.ts
- [ ] Add query builders for contacts and projects

---

## Phase 3: API Endpoints

### 3.1 Contacts API
- [ ] `GET /api/contacts` - List all contacts
- [ ] `POST /api/contacts` - Create contact
- [ ] `PUT /api/contacts/[id]` - Update contact
- [ ] `DELETE /api/contacts/[id]` - Delete contact

### 3.2 Export API
- [ ] `GET /api/contacts/export` - Export to Excel

### 3.3 Projects API
- [ ] `GET /api/projects` - List all projects
- [ ] `POST /api/projects` - Create project

---

## Phase 4: Frontend Components

### 4.1 Layout & Header
- [ ] Create `app/layout.tsx` with fonts and metadata
- [ ] Build `Header.tsx` with navigation
- [ ] Add glassmorphism styles

### 4.2 Hero Section
- [ ] Create `Hero.tsx` component
- [ ] Implement text reveal animation
- [ ] Add floating geometric shapes
- [ ] Configure Framer Motion variants

### 4.3 Portfolio Section
- [ ] Create `Portfolio.tsx` grid
- [ ] Add project cards with hover effects
- [ ] Implement category filtering

### 4.4 Contact Form
- [ ] Create `ContactForm.tsx` with floating labels
- [ ] Add Zod validation
- [ ] Implement submit animation

---

## Phase 5: Dashboard

### 5.1 Dashboard Page
- [ ] Create `app/dashboard/page.tsx`
- [ ] Build data table component
- [ ] Add search and sort functionality

### 5.2 Contact Table
- [ ] Create `ContactTable.tsx`
- [ ] Implement pagination
- [ ] Add edit/delete actions
- [ ] Add export button

---

## Phase 6: Styling & Polish

### 6.1 Global Styles
- [ ] Define CSS custom properties
- [ ] Add typography (Playfair Display, DM Sans)
- [ ] Implement dark theme
- [ ] Add grain texture overlay

### 6.2 Animations
- [ ] Refine hero animations
- [ ] Add page transitions
- [ ] Optimize for 60fps

---

## Phase 7: Testing & Verification

### 7.1 Functional Tests
- [ ] Test contact form submission
- [ ] Test dashboard CRUD operations
- [ ] Test Excel export
- [ ] Test search and filter

### 7.2 Visual Verification
- [ ] Verify dark theme colors
- [ ] Check responsive layouts
- [ ] Confirm animations play smoothly

---

## Implementation Order

```
1. Initialize Next.js project
2. Set up database (lib/db.ts)
3. Create API routes
4. Build layout and header
5. Create hero section with animation
6. Build portfolio section
7. Create contact form
8. Build dashboard with table
9. Add export functionality
10. Polish styles and animations
```

---

## Dependencies

```json
{
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "better-sqlite3": "^9.4.0",
    "framer-motion": "^11.0.0",
    "xlsx": "^0.18.5",
    "zod": "^3.22.0"
  }
}
```

---

## Notes

- Use CSS Modules for component-scoped styles
- Keep API routes thin - business logic in lib/
- Use Zod for runtime validation at API boundaries
- Implement graceful error handling throughout
- Ensure mobile-first responsive design
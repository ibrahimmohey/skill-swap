# SkillSwap — Peer-to-Peer Skill Exchange Platform

> **Trade what you know for what you want to learn.**  
> A zero-fee, responsive Single-Page Application (SPA) designed to connect learners and mentors for direct skill bartering without financial barriers.

🔗 **Live Demo:** [https://ibrahimmohey.github.io/skill-swap/](https://ibrahimmohey.github.io/skill-swap/) *(Enable GitHub Pages in repo settings to activate)*

---

## Overview

**SkillSwap** eliminates the cost of learning by turning knowledge into currency. Users can list the skills they can teach, specify what they want to learn, set their availability, and get matched with compatible partners through a multi-criteria recommendation engine.

---

## Key Features

- **Landing & Value Proposition (`#home`):** Clean hero section highlighting the zero-fee model, quick-action CTAs, mutual-match preview card, and category highlights.
- **Guest Exploration (`#explore`):** Browse community profiles without creating an account. Supports real-time search (by skill, name, bio, or location), category and availability filtering, and detailed profile inspection modals.
- **Account & Skill Management (`#register`, `#profile`, `#login`):** Create an account, add multiple teachable skills (with category, proficiency level, and description), define learning goals, and manage availability slots. Includes one-click demo accounts on `#login` for instant testing.
- **Smart Partner Recommendations (`#matches`):** Ranks potential partners by calculating mutual skill alignment (what they teach vs. what you want, and vice versa) alongside overlapping availability schedules.
- **Swap Requests & Messaging (`#requests`, `#messages`):** Send, accept, decline, or cancel skill exchange proposals. Once connected, members can coordinate sessions in a dedicated chat interface (complete with simulated replies for demo accounts).
- **Responsive Design:** Fully tested across desktop (`1280×800`) and mobile (`375×812`) viewports with adaptive navigation and zero horizontal overflow.

---

## Tech Stack & Architecture

Built with zero external framework dependencies to keep the footprint lightweight, fast, and maintainable:

- **Markup & Styling:** Semantic HTML5, CSS3 (Custom Properties, Flexbox, CSS Grid, responsive media queries).
- **JavaScript:** Modular Vanilla ES6+ (`type="module"`) structured with clean separation of concerns:

```text
skill-swap/
├── index.html          # Main SPA entry point and layout shell
├── styles.css          # Design system tokens, layout, and responsive styles
└── js/
    ├── app.js          # Application initialization, hash routing, and event orchestration
    ├── store.js        # Centralized state management and localStorage persistence
    ├── data.js         # Seed profiles, categories, and initial demo datasets
    ├── matching.js     # Compatibility scoring and partner ranking algorithm
    ├── components.js   # Reusable UI builders (cards, modals, badges, nav)
    └── views.js        # Page-level view renderers (#home, #explore, #matches, etc.)

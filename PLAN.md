# Nexus Homes — Development Plan

## 1. Project Objective

Develop a premium, cinematic and visually distinctive real estate website with immersive storytelling, smooth interactions and simple, maintainable code.

Follow AGENTS.md for development rules and DESIGN.md for visual design decisions.

## 2. Sitemap

| Page       | Route       |
| ---------- | ----------- |
| Home       | /           |
| About Us   | /about      |
| Properties | /properties |
| Contact Us | /contact    |

## 3. Property Categories

- Land Plots
- Villas
- Apartments
- Farmhouses
- Commercial Plots
- Commercial Complexes
- Farmland

## 4. Global Layout

Planned shared elements:

- Navbar
- Animated navigation menu
- Footer
- Smooth scrolling
- Page transitions

Implement each element only after its design and functionality are approved.

## 5. Homepage Architecture

### 01 — Cinematic Hero

- Full-screen cinematic video.
- Scroll-controlled video playback.
- Forward playback when scrolling down.
- Reverse playback when scrolling up.
- Hold the current frame when scrolling stops.
- Premium typography and brand messaging.

### 02 — Brand Introduction

- Expressive typography.
- Introduction to Nexus Homes.
- Editorial layout.
- Purposeful text and image interactions.

### 03 — Property Categories

- Showcase all seven property categories.
- Immersive property imagery.
- Proposed horizontal scroll-driven exploration.
- Clear navigation to relevant properties.

### 04 — Featured Properties

- Showcase selected properties.
- Premium editorial layout.
- Property information and enquiry actions.

### 05 — Why Nexus Homes

- Communicate brand values and advantages.
- Proposed sticky visual storytelling layout.
- Use verified company information.

### 06 — Statistics

- Showcase verified company achievements.
- Optional section, subject to available client data.

### 07 — Testimonials

- Showcase genuine customer experiences.
- Optional section, subject to available client data.

### 08 — Call to Action

- Encourage property enquiries.
- Encourage site visit bookings.
- Strong visual composition.

### 09 — Footer

- Brand identity.
- Navigation links.
- Contact information.
- Social links.
- Copyright information.

## 6. Remaining Pages

The detailed section architecture for the following pages will be decided before their implementation:

- About Us
- Properties
- Contact Us

Do not independently create additional pages, routes or features.

## 7. Development Roadmap

### Phase 01 — Project Foundation

- [x] Initialize Next.js and Tailwind CSS.
- [x] Inspect existing project.
- [x] Establish AGENTS.md.
- [x] Install design skills.
- [x] Establish DESIGN.md.
- [x] Establish PLAN.md.

### Phase 02 — Design System

- [ ] Configure global colour tokens.
- [ ] Configure Space Grotesk and Manrope.
- [ ] Configure fluid typography.
- [ ] Configure layout and spacing tokens.
- [ ] Configure basic motion tokens.

### Phase 03 — Reusable UI

- [ ] Typography.
- [ ] Premium Button.
- [ ] TextLink.
- [ ] Container.
- [ ] Section.
- [ ] SectionHeading.
- [ ] Essential form elements.

Create these components only when their requirements are approved. Avoid premature abstractions.

### Phase 04 — Global Layout and Animation

- [ ] Approve required animation dependencies.
- [ ] Configure GSAP and ScrollTrigger.
- [ ] Configure Lenis.
- [ ] Develop Navbar.
- [ ] Develop navigation menu.
- [ ] Develop Footer.
- [ ] Develop page transitions.

### Phase 05 — Homepage

- [ ] Cinematic Hero.
- [ ] Brand Introduction.
- [ ] Property Categories.
- [ ] Featured Properties.
- [ ] Why Nexus Homes.
- [ ] Statistics, if approved.
- [ ] Testimonials, if approved.
- [ ] Call to Action.
- [ ] Responsive refinement.

### Phase 06 — Remaining Pages

- [ ] About Us.
- [ ] Properties.
- [ ] Contact Us.

### Phase 07 — Final Refinement

- [ ] Responsive testing.
- [ ] Accessibility review.
- [ ] Animation review.
- [ ] Performance optimization.
- [ ] SEO configuration.
- [ ] Production build verification.

## 8. Development Workflow

1. Discuss the task.
2. Approve the design and functionality.
3. Implement the approved task.
4. Preview and test.
5. Refine if necessary.
6. Approve the implementation.
7. Update development progress.

Never automatically implement the next task.

## 9. Pending Decisions

- Final button design.
- Hero video and storyboard.
- Property imagery and information.
- Detailed architecture of remaining pages.
- Property filtering and detail page requirements.
- Enquiry form functionality.
- Required animation dependencies.

Do not assume or fabricate client information, property details, statistics or testimonials.

## Core Principle

Sophisticated visual experiences with simple, maintainable code.

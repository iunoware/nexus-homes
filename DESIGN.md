# Nexus Homes — Design System

## 1. Brand Identity

- Brand: Nexus Homes
- Tagline: Building Better Tomorrows
- Industry: Real Estate
- Personality: Premium, trustworthy, contemporary and confident.

## 2. Design Direction

Create a high-end, cinematic and visually immersive real estate website.

The experience should feel custom-designed, architectural and editorial rather than template-based.

Design principles:

- Strong visual hierarchy.
- Bold, expressive typography.
- Generous and intentional whitespace.
- Immersive property photography.
- Asymmetric editorial layouts where appropriate.
- Purposeful animations.
- Minimal decorative elements.
- Consistent visual language.
- Responsive and accessible design.

## 3. Colour Palette

### Brand Colours

| Token      | Value   |
| ---------- | ------- |
| Navy       | #07152F |
| Blue       | #003B91 |
| Gold       | #D4A64A |
| Gold Hover | #B78A32 |

### Neutral Colours

| Token      | Value   |
| ---------- | ------- |
| Background | #F7F6F2 |
| White      | #FFFFFF |
| Foreground | #111318 |
| Muted      | #686D76 |
| Border     | #E1E3E7 |

### Colour Usage

- Use navy for dark sections, primary actions and strong brand presence.
- Use ivory as the primary light background.
- Use gold selectively for emphasis and premium accents.
- Use royal blue as a supporting brand colour.
- Use charcoal for primary text on light backgrounds.
- Maintain accessible text contrast.
- Avoid excessive gradients and metallic effects.
- Do not introduce new colours without approval.
- The website uses an intentional light and dark section system, not automatic system-based dark mode.

## 4. Typography

### Font Families

- Headings: Space Grotesk
- Body: Manrope

Load fonts using next/font/google.

### Typography Scale

| Variant    | Mobile | Desktop |
| ---------- | ------ | ------- |
| Display    | 48px   | 112px   |
| H1         | 40px   | 80px    |
| H2         | 32px   | 56px    |
| H3         | 24px   | 36px    |
| H4         | 20px   | 24px    |
| Body Large | 18px   | 20px    |
| Body       | 16px   | 16px    |
| Small      | 14px   | 14px    |
| Eyebrow    | 12px   | 12px    |

Use fluid typography with CSS clamp where appropriate.

### Typography Principles

- Use expressive, large headings.
- Maintain comfortable body text line height.
- Use tighter heading line heights.
- Avoid unnecessary font weights.
- Maintain semantic heading hierarchy.
- Do not introduce additional font families.

## 5. Layout and Spacing

- Maximum content width: 1440px.
- Desktop horizontal padding: 64px.
- Tablet horizontal padding: 32px.
- Mobile horizontal padding: 20px.
- Desktop section spacing: 120px.
- Mobile section spacing: 64px.
- Use a flexible 12-column layout where appropriate.
- Allow cinematic sections to extend across the full viewport.
- Use minimal border radii, generally between 0px and 8px.
- Avoid excessive cards, borders and shadows.

## 6. Buttons and Interactive Elements

Buttons must feel intentionally designed and premium.

Proposed variants:

- Signature primary button.
- Secondary editorial button.
- Outline button.
- Animated text link.

Interaction principles:

- Smooth and purposeful hover transitions.
- Coordinated text, background and icon movement.
- Subtle press feedback.
- Visible keyboard focus.
- Accessible touch targets.
- Reduced-motion support.
- No unnecessary animation libraries.

The final button appearance and interaction must be approved before implementation.

## 7. Motion Design

Motion should enhance storytelling, hierarchy and interaction feedback.

Planned experiences:

- Scroll-controlled cinematic hero video.
- Pinned scrolling sections.
- Horizontal property exploration.
- Image mask reveals.
- Text reveals.
- Subtle parallax.
- Animated navigation.
- Seamless page transitions.

Implementation principles:

- CSS transitions for simple interactions.
- CSS animations when sufficient.
- GSAP and ScrollTrigger for approved advanced animations.
- Lenis for approved smooth scrolling.
- No additional animation dependencies without approval.
- Avoid excessive animation.
- Respect prefers-reduced-motion.
- Maintain responsive and performant interactions.
- Ensure content remains accessible without animation.

## 8. Imagery

- Use high-quality architectural and property photography.
- Prefer cinematic compositions and natural lighting.
- Use intentional image cropping.
- Maintain consistent visual treatment.
- Avoid generic stock imagery where possible.
- Do not present conceptual imagery as actual Nexus Homes properties.
- Optimize images and videos for web delivery.

## 9. Design Skills

Use relevant installed skills selectively.

- design-taste-frontend: Creative direction and distinctive layouts.
- taste-copywriting: Website and interface copy.
- impeccable: Design consistency, accessibility and visual refinement.
- emil-design-eng: Component interaction quality.
- animate: Animation implementation.
- choreograph: Coordinated animation sequences.
- animation-performance: Animation optimization.
- review-animations: Motion quality review.

Skills must respect AGENTS.md and approved design decisions.

Do not install dependencies or change the design system based solely on skill recommendations.

## 10. Anti-Patterns

Avoid:

- Generic AI-generated website layouts.
- Excessive rounded cards.
- Unnecessary pill-shaped elements.
- Excessive glassmorphism.
- Decorative gradients without purpose.
- Repetitive fade-up animations.
- Unnecessary icons.
- Overly complicated interactions.
- Excessive visual decoration.
- Unapproved colours or fonts.
- Unnecessary code abstractions.

## Core Principle

Sophisticated visual experiences with simple, maintainable code.

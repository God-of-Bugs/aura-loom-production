# Design notes — tools used (2026-12-17)

AURA & LOOM is Mayank's personal showcase project. Tools picked by job, not all at once.

- **Hallmark** (MIT): editorial direction — warm ivory paper, charcoal ink, olive/terracotta accents, serif display, hero-first, no gradients/emoji icons/invented metrics. sloplint run on source; results in build report.
- **Unslop** (CC BY 4.0, credit: Damir Sokolovsky — method adapted): audit passes applied — spacing rhythm, restrained colour, text icons only, plain copy, type hierarchy, layout, details, visuals, minimal motion.
- **Hairline** (MIT, Lucas Marques): one pointer-reactive figure in the Our Craft section, labelled.
- **Astryx**: deliberately skipped. Verified 2026-12-17 proof: ~965 kB JS + 374 kB CSS for a small app. That bloats a showcase storefront whose point is speed; the admin is simple CRUD that needs no design system. Revisit if a data-heavy dashboard is added.
- **21st.dev MCP**: search-only via connector (find/check). No component code fetched without Mayank's pick (free limit 2 fetches/day). Options reported in build report.

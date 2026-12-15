## Pull Request Instructions

This branch **feature/giftloop-design-system** contains the GiftLoop design system implementation for Secret Santa:

### What's Included:
- ✅ **DESIGN.md**: Complete design system with color tokens (`--background`, `--primary`, `--green`, `--muted`, `--destructive`, `--border`), typography (Fraunces/Figtree), spacing (0.9rem radius, 4/8/16/24/48px rhythm), components, and voice guidelines
- ✅ **AGENTS.md**: Updated with rule to use design system for all pages and components
- ✅ **All app pages re-skinned** with deep green background, cream paper surfaces, and deep red primary accents
- ✅ **Consistent implementation**: All colors come from CSS tokens in `globals.css`, no hardcoded values in components
- ✅ **Responsive layout**: Uses Tailwind's grid system with mobile-first design
- ✅ **Empty states**: All lists show app-voice empty states (e.g., "No groups yet. Create your first one.")

### Design Description:
The app now follows the GiftLoop design system with:
- Deep green background (`#021945` equivalent) creating a forest-inspired feel
- Cream paper surfaces (`#f9f7f4`) for cards and content areas
- Deep red primary color (`#521925`) for primary buttons and links
- Soft 0.9rem radius on all interactive elements
- Consistent 4/8/16/24/48px rhythm throughout
- App-voice empty states with warm, welcoming copy

### To Review:
1. View the branch: https://github.com/shaun045/SecretSanta-Tutorial/pull/new/feature/giftloop-design-system
2. Check the design tokens in `src/app/globals.css`
3. Verify all components follow the design system (no hardcoded colors, radii, or spacing)
4. Confirm the design system is referenced in AGENTS.md

### Next Steps:
1. Review the changes in this PR
2. If approved, merge to main
3. If feedback needed, push additional commits to this branch

The branch is ready for review and contains all changes needed to implement the GiftLoop design system. The design has been applied to all pages and components as specified in DESIGN.md.
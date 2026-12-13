# FindIt — Removed Files & Dependencies

## Removed Files
| Path | Reason |
| :--- | :--- |
| `src/App.css` | Unused Vite template stylesheet (`src/index.css` is used) |
| `src/assets/hero.png` | Unused Vite template image asset |
| `src/assets/react.svg` | Unused Vite template SVG asset |
| `src/assets/vite.svg` | Unused Vite template SVG asset |
| `src/lib/supabase.ts` | Replaced by `src/lib/firebase.ts` |
| `src/services/supabaseService.ts` | Replaced by `src/services/firestoreService.ts` |

## Removed npm Dependencies
- `@supabase/supabase-js` (replaced by `firebase`)
- `@supabase/ssr` (no longer needed)

## Retained Archives
- `supabase/` SQL migration files were retained untouched on disk as a non-imported archive so no prior database migration scripts were lost.

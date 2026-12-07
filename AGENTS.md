<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Shop name and the two brand words live only in `src/lib/brand.ts`; never hard-code them elsewhere. Why: the name may change.
- Products live in the Lovable Cloud `products` table, read through `src/lib/products.*`; `kind` is `rent` or `unstitched`. Why: the owner manages her own catalogue.
- The home page opens with `src/components/Lookbook.tsx`; its cut-out poses are listed in `src/lib/lookbook.ts` and matched to products by handle, and are the one place photos have no arch. Why: a dress removed from the shop must leave the lookbook too.
- A rental's cart quantity is its number of days; price maths lives in `src/lib/rental.ts` (tested in `src/test/rental.test.ts`). Why: rentals are charged per day.
- Every photo uses the `arch` utility from `src/styles.css`. Why: it is the shop's signature shape.
- Orders never use Shopify checkout: the bag builds a pre-filled WhatsApp message via `src/lib/whatsapp.ts` (tested in `src/test/whatsapp.test.ts`); the number lives in `src/lib/brand.ts`. Why: the owner takes orders and payment on WhatsApp.
- A rental needs a chosen date (`rentalDate` on the cart item) before it can be added. Why: the owner must know which day the dress is needed.
- Animation building blocks (reveal, tilt, drift, float, ribbon, petals, stitch, tick) live in `src/components/motion/fx.tsx` on the `motion` package; pages compose them rather than hand-rolling effects. Why: one motion language across the shop.
- Page changes use the router's view transitions (`defaultViewTransition`) with the arch reveal in `src/styles.css`; a product photo carries `viewTransitionName: photo-<handle>` on both card and product page. Why: the photo travels between pages.
- An element that starts hidden inside an `overflow-hidden` parent must put `whileInView` on that parent, not itself. Why: a clipped element never counts as in view and stays invisible.
- Full-screen photo viewing and zoom go through `src/components/PhotoZoom.tsx`; the product page photo opens it. Why: arch frames crop photos, so the whole picture needs one shared viewer.

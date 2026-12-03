# Green Corner: Bug Fix Report (Phase 6)

Bugs found while building and testing the system, and how each was fixed.

| # | Bug found | Cause | Fix | Status |
|---|---|---|---|---|
| B-01 | Watering text like "Every 2–3 weeks" showed as "Every 2â€“3 weeks" on product pages. | `seed.sql` was loaded by the MySQL client using the latin1 character set, so the en dash (–) was stored as three wrong characters. | Added `SET NAMES utf8mb4;` to the top of the SQL scripts and set `charset: 'utf8mb4'` on the mysql2 connection pool. Reloaded the data. | Fixed |
| B-02 | On first run every API call returned "Something went wrong on the server." | The server tried to log in to MySQL as root with no password; the log showed `Access denied for user 'root'`. | Database settings now come from a `.env` file (`DB_USER`, `DB_PASSWORD`, …). Added `.env.example` and setup steps to the README; `.env` is in `.gitignore`. | Fixed |
| B-03 | When a cart had an item with too little stock, the "Go to checkout" link still worked. | The link was given two `style` attributes, so the browser ignored the "disabled" one. | The cart now shows a real disabled button instead of the link when any item has a stock problem. The API also rejects the order (FR-21). | Fixed |
| B-04 | On a 375 px phone, the header logo and search box touched the screen edges. | A phone-size CSS rule set `padding: 10px 0` on the header, removing the side padding. | Changed it to `padding: 10px 16px`. | Fixed |
| B-05 | On a phone, "Add to cart" wrapped onto three lines inside product cards. | The price and button shared one row that was too narrow. | On small screens the button now sits under the price at full width. | Fixed |
| B-06 | On a phone, the filter sidebar filled the whole first screen, so shoppers had to scroll past it to see any products. | The two-column layout stacks on small screens, putting the filters first. | Added a **Filters** button that shows or hides the sidebar on small screens. | Fixed |

**Lesson:** most of these bugs showed up only with the full sample data loaded or on a phone-sized screen. Test with real data and on a small screen early, not just at the end.

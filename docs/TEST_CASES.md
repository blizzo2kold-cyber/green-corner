# Green Corner: Test Cases (Phase 6)

Automated with `npm test` (`tests/api-tests.js`), run against a freshly reset database.
Last run: December 3, 2026 · **14 of 14 passed**. The customer and admin flows were also clicked through in a browser at desktop and phone (375 px) widths.

| ID | Feature | Scenario | Expected result | Result |
|---|---|---|---|---|
| TC-01 | Registration (FR-01) | Register a new customer, then register again with the same email | First succeeds (201) and returns a token; second is rejected (409) | Pass |
| TC-02 | Login (FR-03) | Log in with a wrong password | Rejected (401) with one generic message that doesn't say which field was wrong | Pass |
| TC-03 | Filters (FR-08, FR-10) | Filter $10–$30 with Low sunlight | Only products in that price range with Low sunlight | Pass |
| TC-04 | Hidden products (FR-14) | Search for the inactive Holiday Poinsettia | Not listed | Pass |
| TC-05 | Stock limits (FR-14, FR-16) | Add 99 Bird of Paradise (4 in stock); add an out-of-stock Parlor Palm | Both rejected (409); cart stays empty | Pass |
| TC-06 | Cart (FR-15, FR-18) | Add a Snake Plant and a pot, then add the pot again | Two lines; pot quantity 2; total $41.99 | Pass |
| TC-07 | Checkout (FR-19 to FR-22) | Add an address and check out by Card | Order, 2 items, Paid payment and a Pending status row saved; stock reduced by 1; cart empty | Pass |
| TC-08 | Checkout | Check out with an empty cart | Rejected (400) | Pass |
| TC-09 | Admin security (FR-26) | Call an admin route with a customer token, and with no token | 403 and 401 | Pass |
| TC-10 | Order status (FR-32) | Admin marks the new order Shipped | Status is Shipped; history has a second row with the admin | Pass |
| TC-11 | Business rule | Move a Shipped order back to Pending, or to Cancelled | Both rejected (409) | Pass |
| TC-12 | Admin products (FR-27, FR-28, FR-29) | Add a plant with care details, change its price, delete it | Created; new price shows in the shop; deleted (no past orders) | Pass |
| TC-13 | Admin delete (FR-29) | Delete Snake Plant, which is in past orders | Deactivated instead of deleted; hidden from the shop; still shown in past orders | Pass |
| TC-14 | Security (NFR-01) | Search for `' OR 1=1 --` | Treated as plain text; no results; no error | Pass |

Also checked by hand:

- Cancelling a Pending order puts its items back in stock and changes a Paid payment to Refunded.
- Marking a Cash on Delivery order Delivered changes its payment to Paid.
- The Filters button, cart and checkout work on a 375 px phone screen (NFR-05).

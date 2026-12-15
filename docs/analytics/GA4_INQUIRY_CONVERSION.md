# GA4 B2B inquiry conversion

## Behavior

- `generate_lead` is sent through the existing Google tag only after `/api/inquiries` returns HTTP success and JSON `success: true`. Existing `inquiry_form_*` data-layer objects remain; a data-layer object by itself is not a GA4 event unless an independently configured GTM trigger forwards it. This code does not install such a trigger or convert those legacy events to GA4 events.
- `inquiry_type` is `start-project`, `samples`, or `customize`. `source_page` is a fixed route category (`/`, `/products`, `/skincare-products`, `/packaging-systems`, `/components`, `/solutions`, or `/start-a-project`); query strings, fragments and arbitrary path segments are excluded. `product_id` is the server-resolved catalog slug (a site identifier, not an SKU). `product_code` is included only when the server-resolved catalog product has a code; an editable code or query parameter is not trusted. Many B2B products have no catalog code, so this parameter is omitted. Editing a prefilled product name clears its catalog association. No monetary value is invented.
- On the conversion event, `page_location` is the clean form URL and `page_referrer` is the clean source category. No name, email, phone, message, company or free-text product code is included by this code. Existing automatic GA page views and other tags may independently collect URLs containing query strings; audit and configure GA data redaction and other tags separately before release. This change does not alter page views or consent behavior.
- The existing synchronous submit lock prevents double-clicks within a mounted form; conversion is emitted in the successful response branch, not an effect or render. It does not provide cross-tab, refresh, network-retry or server-side exactly-once guarantees. Tracking is best effort: blocking the tag, absent initialization, browser/network failures, or navigation before delivery can lose an event. Analytics failure cannot turn a successful inquiry into an error.
- If the local honeypot field contains a value, the UI still shows the normal success message but does not emit a lead event. The server's honeypot response intentionally resembles success; other spam and provider delivery failures can still make analytics diverge from received and qualified inquiries.

## Local test

Start `next dev` on port 3210 with `NEXT_PUBLIC_ENABLE_ANALYTICS=true` and `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-C12E3KZ0LD`. Run `python tests/test_ga4_inquiry.py`; Python Playwright and a Chrome executable are required (`TEST_CHROME` may override the default Windows path). Tests intercept every `/api/inquiries` request and GA `/g/collect` or `/j/collect` request before network transmission. They use synthetic data, load the actual Google tag script, and check the collection request it constructs; they do not verify GA receipt or inbox delivery.

## Before release

1. Review any GA4 event creation rules, GTM containers and integrations that could already create `generate_lead` from `inquiry_form_success`, and remove duplicate paths only after confirming ownership. The repository alone cannot establish external configuration.
2. Validate on an isolated Preview with a separate test data stream/property or equivalent controlled debug setup, a mocked inquiry endpoint or authorized isolated test inbox, and no real customer data. Use GA4 DebugView/Realtime to confirm one `generate_lead` with the three type values, sanitized parameters and no PII. Avoid polluting production reporting.
3. Verify consent requirements and GA URL/data redaction independently. Confirm the intended GA property marks `generate_lead` as a key event, and register event-scoped custom dimensions for `inquiry_type`, `source_page` and (if useful) `product_code`; these property changes are not performed by this code.
4. Re-run build and tests on the reviewed final commit; use normal review and release procedures. No production branch push or deployment is part of this work.

References: [Google recommended events](https://developers.google.com/analytics/devguides/collection/ga4/reference/events), [Google tag event commands](https://developers.google.com/tag-platform/gtagjs/configure), [GA4 key events](https://support.google.com/analytics/answer/13128484?hl=en).

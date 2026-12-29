# CBE Nexus Global Monetization Plan

**Objective:** Build toward KSh 1,000,000 in monthly gross revenue from global education customers.
**Scope:** Learners, parents, teachers, schools and education partners across international markets.
**Safety rule:** Preserve all existing authentication, content access, marketplace, M-Pesa, IntaSend, CV Builder and seller-payment behavior. No production payment or database changes without a separate tested implementation and explicit approval.

## 1. Revenue model and target mix

These are planning targets, not forecasts or guaranteed income. Gross revenue is before payment fees, refunds, taxes, seller shares, operating costs and acquisition costs.

| Stream | Monthly target | Example activity |
|---|---:|---|
| Learner memberships | KSh 300,000 | 1,000 active members averaging KSh 300/month |
| Digital learning resources | KSh 200,000 | 1,000 orders averaging KSh 200 |
| Paid courses / AI Academy | KSh 150,000 | 100 course sales averaging KSh 1,500 |
| Tutoring / teacher marketplace | KSh 150,000 | Platform fees/commissions from completed, paid sessions |
| School / institutional packages | KSh 150,000 | 15 packages averaging KSh 10,000/month |
| Sponsored placements / advertising | KSh 50,000 | Clearly labelled sponsored placements and, when eligible, AdSense |
| **Total** | **KSh 1,000,000** | **Illustrative gross monthly target** |

Avoid double-counting: membership revenue must exclude purchases already included as standalone resource sales. Define reporting events for each stream.

## 2. Existing platform assets to build on

- Existing learner membership price points recorded in the project: KSh 300 monthly, KSh 700 for six months and KSh 1,200 annually. Confirm current production prices and entitlements before changing or advertising them.
- Existing CV Builder packages recorded as KSh 200 / 400 / 800. Confirm current package descriptions and successful-payment access rules.
- Existing teacher marketplace and seller tables, including `global_teachers`, listing plans, moderation status and payment reference fields.
- Existing digital book/resource sales tables and seller revenue-share model: 70% seller / 30% CBE Nexus, subject to reconciliation and the actual applicable fee/refund rules.
- Existing M-Pesa and IntaSend payment integrations. Keep provider verification/webhooks as the source of truth; never unlock paid content from a browser redirect alone.

## 3. Implementation phases

### Phase 0 — Baseline and safety (first)
1. Inventory every paid product, price, checkout endpoint, webhook, database table, entitlement check, refund path and seller payout path.
2. Record baseline conversion and payment success rates from actual data, not estimates.
3. Verify all payment callbacks are authenticated, idempotent and reconciled against provider status.
4. Test existing M-Pesa, IntaSend, downloads, CV Builder, memberships and seller checkout in staging.
5. Do not rotate keys, alter live pricing, run migrations or change production payment routes as part of this plan.

### Phase 1 — Package and present products (low risk)
1. Create a single monetization/pricing hub with transparent KES and USD display only where the corresponding checkout is enabled.
2. Explain what is free, what is paid, exact access duration, file format, refund/support contact and any limitations before checkout.
3. Add product landing pages for learner membership, premium resources, AI Academy courses, CV Builder, tutoring and school packages.
4. Add clear free previews and sample resources; avoid thin pages, fake scarcity, misleading claims or paywalls that hide what the buyer receives.
5. Add clear seller terms, moderation rules, refund/dispute process and the 70/30 marketplace explanation.

### Phase 2 — Increase conversion and repeat purchases
1. Add related-resource recommendations and bundles based on curriculum, country, level and subject.
2. Offer optional annual membership savings only after existing entitlements and renewals are confirmed.
3. Add abandoned-checkout recovery only with appropriate consent and privacy controls.
4. Build teacher onboarding and quality review before promoting tutor listings.
5. Pilot school packages with a small number of institutions; invoice manually first, then automate after demand is proven.

### Phase 3 — Global payments and marketplace operations
1. Retain Kenya M-Pesa as an available route.
2. Verify the exact IntaSend account configuration, currencies, checkout methods, settlement wallets, fees, refunds, dispute handling and eligible payout destinations with IntaSend before enabling each country.
3. Offer USD/EUR/GBP display or checkout only when the active provider/account supports collection and settlement for the business; never imply worldwide local payment coverage.
4. Keep seller earnings ledgered separately from platform revenue; reconcile gross amount, gateway fees, refunds, taxes, seller share and platform share.
5. Do not use a same-wallet split rule as a substitute for seller payouts without confirming the supported account structure and payout permissions.

### Phase 4 — Traffic and advertising
1. Resolve the AdSense low-value-content and navigation issues, complete the useful-content and link audit, and only then request review.
2. Keep ads away from checkout, login, payment confirmation, admin and other sensitive flows.
3. Build organic discovery through genuinely useful country, curriculum, subject and examination resources.
4. Develop partnerships and clearly labelled sponsorship inventory with published audience, placement, duration and pricing terms.
5. Track source-to-purchase attribution while respecting consent and privacy requirements.

## 4. Core dashboard metrics

Track weekly and monthly:
- Gross sales and net revenue by stream, currency, country and product.
- Paid conversion rate = completed paid orders / eligible checkout starts.
- Average order value and revenue per active member.
- Membership renewal, cancellation and failed-payment recovery rates.
- Resource download completion and refund/dispute rates.
- Tutor enquiry-to-booking and completed-session rates.
- Seller activation, approval time, sales, payable balance and payout reconciliation.
- Acquisition cost and contribution margin by channel.
- AdSense impressions, clicks and estimated revenue only after approval.

## 5. Release gates / acceptance tests

- No payment success is inferred from a client-side success URL.
- Duplicate webhook delivery does not create duplicate orders, entitlements or seller credits.
- Failed, pending, cancelled and refunded payments do not grant or retain paid access incorrectly.
- KES/M-Pesa checkout continues to work end-to-end.
- Existing IntaSend checkout continues to work end-to-end.
- Membership expiry and renewal entitlement logic is correct.
- Resource download permissions are checked server-side.
- Seller commission calculations reconcile to the configured policy and refund state.
- Admin moderation and audit trail remain available.
- Mobile checkout and customer support links work.
- No production deployment until staging tests pass and the user approves the release.

## 6. First 30-day execution sequence

- **Week 1:** Payment/product inventory, analytics baseline, product and price verification, checkout regression tests.
- **Week 2:** Pricing hub and product descriptions, free previews, terms/refund/seller information.
- **Week 3:** Resource bundles, teacher onboarding pilot, school package offer and enquiry workflow.
- **Week 4:** Conversion review, first partner outreach, AdSense content/navigation recheck and staged release decision.

## 7. Decisions requiring confirmation before implementation

- Confirm the current production prices and benefits for memberships, CV Builder and all paid resources.
- Confirm the current marketplace seller commission and the exact basis on which fees/refunds are calculated.
- Confirm which international payment methods and currencies are enabled on the actual IntaSend account.
- Confirm tax, invoicing, refund and consumer terms with qualified local advisers for the markets served.
- Confirm whether the KSh 1,000,000 goal means gross sales or net revenue. This plan currently models gross revenue.

**Status:** Planning document only. No production code, payment settings, database schema or customer pricing changed by this document.

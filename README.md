This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

### Zellm Safepay Sandbox

Cash on Delivery is the default. Sandbox card checkout uses the Firestore emulator project `demo-zellm` for the catalog, orders and payments. The Firebase CLI requires Java to start the emulator (tested with Java 21).

1. Add the settings from [the sandbox example](.env.safepay.example) to your existing `.env.local`. Replace the placeholders with the public merchant API key, API secret and webhook shared secret from the **Sandbox** dashboard. Set `SAFEPAY_STORE_ORIGIN` to the exact origin where you open the store, without a trailing slash.
2. Start Firestore with `npx --yes firebase-tools emulators:start --only firestore --project demo-zellm`. Leave it running. In a second terminal, run `npm run dev`. Restart Next.js after changing environment variables. A production-mode test build needs the public emulator setting at build time.
3. Forward a public HTTPS tunnel to the **Next.js port**. In the Sandbox dashboard under **Developers → Endpoints**, create `https://<your-tunnel-host>/api/safepay/webhook`. Subscribe to version **2.0.0** of **payment.succeeded** and **payment.failed**. The tunnel is for webhook delivery. The shopper begins and returns at `SAFEPAY_STORE_ORIGIN`. [Safepay webhook setup](https://safepay-docs.netlify.app/developers/webhooks/overview/)
4. Add a jewelry product through Zellm admin, or create `products/sandbox-shirt` in the Emulator UI with a string `title`, numeric `price` of `1000`, and an empty `collectionIds` array. Open `/products/sandbox-shirt` (or your product's ID), add one to the bag, enter delivery details, choose **Pay by debit or credit card**, and continue to Safepay. For the example product the hosted amount should be PKR 1,000 with free prepaid delivery. [Express Checkout](https://safepay-docs.netlify.app/build-your-integration/express-checkout/)
5. Use the sandbox card `5200 0000 0000 1096`, expiry `03/28`, CVC `111`, and complete the test authentication. Check for **Payment received** on return, a successful webhook delivery in the Sandbox dashboard, and the matching paid order, amount and options in `/admin/orders`. [Safepay test cards](https://safepay-docs.netlify.app/developers/safepay/test-cards/) · [Test card details](https://safepay.helpscoutdocs.com/article/41-dummy-card-information)

To repeat the isolated tests, run the following in PowerShell with the emulator running. The suite generates fixture keys, simulates the Safepay transport and verifies real Firestore transactions and rules.

```powershell
$env:FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080'
npm run test:safepay
```

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

### Testing a COD order locally

Start the Firestore emulator for `demo-zellm` as described above. In the terminal running Next.js, set both `FIRESTORE_EMULATOR_HOST` and `NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST` to `127.0.0.1:8080`, then start `npm run dev`. For a production build, set both variables before building as well. Create a jewelry product in the emulator (see the Safepay instructions above), add it to the bag, and place a cash-on-delivery order. The confirmation includes the PKR 300 delivery charge and a private order link; save that link and reopen it to check the receipt. Sign in with an authorized admin account, open `/admin/orders`, save a fulfillment status and optional courier, tracking number and HTTPS tracking link, then refresh the private link. Use **Mark COD collected** only after collection is confirmed. The payment label remains independent of delivery status.

The private link is a bearer secret: anyone with it can view the limited order summary. New Safepay Sandbox checkouts keep their receipt link in the same browser session used to start checkout; bookmark the order page after verified payment. Orders created before private receipt tokens were introduced remain available in admin but do not have a guest link.

## Migrating product collections

Run these commands from the app directory containing package.json. They use the
existing Firebase Admin service account in .env.local. For a production run,
ensure FIRESTORE_EMULATOR_HOST is absent from both your shell and .env.local.
For an emulator rehearsal, set FIRESTORE_EMULATOR_HOST to 127.0.0.1:8080 and use
demo-zellm in place of ecommerce-site-436e6.

1. Run the inventory and review the legacy slugs, proposed targets, sub-collections,
   product counts and any conflicts. Dry-run is the default and makes zero writes.

   ```powershell
   node --env-file=.env.local --import tsx scripts/migrate-collections.ts --project ecommerce-site-436e6 --dry-run
   ```

2. When ready to make the backfill writes, run the same command with --apply.
   The script creates missing collections and writes relationships only to
   products that lack a collectionIds array. It retains legacy fields, preserves
   existing assignments, and can be resumed with the same command.

   ```powershell
   node --env-file=.env.local --import tsx scripts/migrate-collections.ts --project ecommerce-site-436e6 --apply
   ```

3. Re-run the dry run and check that productsToMigrate is zero. Verify the
   storefront links and check representative products in All products and Collections.

During the transition, products without a collectionIds array are resolved
using their legacy category and subcategory fields. Existing category routes
redirect permanently to the corresponding collection routes. Legacy jewellery
collections default to Active. Other legacy collections start
as Draft to preserve the previous jewellery-only storefront. Their products
remain in admin and become public when assigned to an active collection.
Existing collection statuses take precedence. Current and former slugs stay
reserved after renames and deletions to keep old links from pointing to
unrelated collections. A product's sub-collections are scoped to their
parent collection by collectionId.

The included Firestore rules move raw product and collection document reads
behind the server so draft membership fields remain private. Apply the rules
after the updated application is live because older application pages read
products directly from Firestore. Product reviews keep their existing rules.
No composite indexes are needed. Retain the default single-field array index
for products.collectionIds and the single-field index for collections.slug.

With the emulator running, set FIRESTORE_EMULATOR_HOST to 127.0.0.1:8080
and run npm run test:collections to exercise catalog writes and client rules
with isolated fixtures.
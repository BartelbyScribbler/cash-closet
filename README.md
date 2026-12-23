# Cash Closet

Prepare and track clothing listings on your device without a cross-listing subscription. One photo represents one item. You can download index.html and open it in a modern browser for the manual workflow. For direct eBay posting use the hosted app or run `node server.mjs` with Node.js 22+ and open http://127.0.0.1:8787 on the same computer. No package installation is required.

## Start with a pile of clothes

1. Choose the marketplaces you want. Press **Import photos**, then select one photo per garment. Each becomes its own draft. Supported photos include JPG, PNG and WebP up to 20 MB each.
2. In **Closet**, filter or search drafts. **Fill blanks** applies shared details to the matching drafts and generates missing titles when the category is known. Review the count before confirming. Existing field values are preserved.
3. Open a draft. Check the estimated color, title, brand, size, condition, price and department. Add wear, flaws and measurements. **Draft from photo** uses the browser's on-device image model when available. On other devices, enter a category first. The app uses a center-color estimate and typed details.
4. Choose **Review listing**. Copy the title and description, download or share the photo, open a marketplace, finish its form and publish there. Mark the listing only after confirming it went live. Some destinations require their mobile apps.
5. After a sale, use **Closet → Manage → Mark sold** and remove outstanding listings. Marking sold only updates local records. There is no automatic sale detection or cross-site delisting.

Keep original photos. Drafts and listing status live in IndexedDB on this browser and origin. Changing devices, using private browsing or clearing browser data can lose access. **Inventory CSV** exports the filtered records and hosted photo links. It does not back up local photo files. There is no monthly app quota. Device storage, marketplace limits, selling fees and any hosting charges still apply.

## Optional photo hosting and Poshmark bulk drafts

1. Tap **Set up Cloudinary** on the home page. [Create a free account](https://cloudinary.com/users/register_free) or [sign in](https://console.cloudinary.com/).
2. On the dashboard, copy **Cloud name** under **Product Environment**. Return to Cash Closet and paste it into **Cloud name**. On a phone, press and hold inside the box and tap **Paste**.
3. In Cloudinary Settings, open **Upload Presets** and tap **Add Upload Preset**. Set signing mode to **Unsigned**, restrict allowed formats to JPG and JPEG, and save. Copy the preset name into the second box in Cash Closet. Never paste a password, API secret, key or connection URL. Anyone with both names can use an unsigned preset, so use a [dedicated restricted preset](https://cloudinary.com/documentation/upload_presets).
4. Tap **Test connection & save**. It sends a generated JPEG to Cloudinary and saves the two names in this browser on success. Delete the test image from the Media Library when finished.
5. In **Closet**, filter items, tap **Host photos** and confirm. This creates public photo URLs for matching unsold items without hosted photos. Manage hosted images separately in Cloudinary.

[Poshmark Bulk Upload](https://support.poshmark.com/s/article/Bulk-Upload?language=en_US) is restricted to Posh Ambassadors and Brand Partners. Download the blank online cloud template and save the relevant sheet as CSV. In Closet choose **Poshmark bulk** and select that CSV. This maps recognized headers and sets availability to Draft. Check the resulting file against the original template, fill remaining required cells, check image extensions and submit it yourself. You can attach missing photos later. Unrecognized columns remain empty. Spreadsheet formatting and dropdowns do not survive CSV conversion.

## Optional direct eBay US listing

Use a trusted server. The [eBay Inventory API](https://developer.ebay.com/api-docs/sell/static/inventory/publishing-offers.html) requires an authorized seller, a configured inventory location, compatible fulfillment, payment and return policies and a [user access token](https://developer.ebay.com/my/auth) with sell.inventory scope. The token is kept in tab memory and passed to the server only for eBay requests. Re-enter it after reload or expiration. Settings stores the non-secret IDs locally.

Start in Sandbox with a test seller. Open a completed draft with eBay selected, then **Review listing → Direct eBay**. Choose the leaf category ID and apparel condition, and adapt the JSON specifics to the category. Use policies that do not require package dimensions or weight. A sandbox test still uploads a real photo to Cloudinary. Live mode can create a real, single-unit, fixed-price Good 'Til Cancelled listing. Check the seller dashboard after any timeout. An existing published SKU is left unchanged. Local edits are not synchronized. Use **Manage → End on eBay** for a live offer created by this app.

Run `node test.mjs` for CSV, tracking and simulated API checks. No seller logins, live submissions, real template acceptance or third-party uploads are covered by those checks.

## Shop & Studio demo

Open [the storefront](https://bartelbyscribbler.github.io/cash-closet/studio/) or choose Creator studio on the listing page. For local use run the Node server above. The standalone listing file still handles manual listings, but the Studio links need the studio folder.

1. Save an unsold item with a title, photo and positive price in Cash Closet. Choose Creator studio → Inventory → From this device in the same browser. Select pieces and import. This makes smaller, private browser copies without sending your images anywhere. Each SKU imports once. Later edits, deletions and sales don't sync. For a different browser use Import CSV with Cloudinary URLs.
2. Choose Style, pick up to three items, draft and approve a look. Open Outbox for the simulated social queue. Shop the look, try checkout, and review Orders. Run `node studio/check.cjs` for offline checks.
3. Mara Vale is fictional. Images and inventory are samples. Templates work offline. The optional concept JSON exchange needs a separate MachInfluencer installation. No personal model, payments, affiliate tracking, supplier orders or automatic posting in Studio. The original listing tools are separate and can still perform real actions.

The demo uses browser storage, with no authentication or shared catalog. Use sample data. Reset demo clears this browser’s Studio data only. Clearing site data can also erase your saved Cash Closet listings.

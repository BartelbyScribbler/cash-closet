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

Enter a Cloudinary cloud name and [restricted unsigned upload preset](https://cloudinary.com/documentation/upload_presets) under Settings. Limit the preset to JPG uploads, set file size limits and use a dedicated folder. Never enter an API secret. Host photos uploads matching unsold items without hosted URLs. The resulting images are public. Manage or delete them in Cloudinary separately.

[Poshmark Bulk Upload](https://support.poshmark.com/s/article/Bulk-Upload?language=en_US) is restricted to Posh Ambassadors and Brand Partners. Download the blank online cloud template and save the relevant sheet as CSV. In Closet choose **Poshmark bulk** and select that CSV. This maps recognized headers and sets availability to Draft. Check the resulting file against the original template, fill remaining required cells, check image extensions and submit it yourself. You can attach missing photos later. Unrecognized columns remain empty. Spreadsheet formatting and dropdowns do not survive CSV conversion.

## Optional direct eBay US listing

Use a trusted server. The [eBay Inventory API](https://developer.ebay.com/api-docs/sell/static/inventory/publishing-offers.html) requires an authorized seller, a configured inventory location, compatible fulfillment, payment and return policies and a [user access token](https://developer.ebay.com/my/auth) with sell.inventory scope. The token is kept in tab memory and passed to the server only for eBay requests. Re-enter it after reload or expiration. Settings stores the non-secret IDs locally.

Start in Sandbox with a test seller. Open a completed draft with eBay selected, then **Review listing → Direct eBay**. Choose the leaf category ID and apparel condition, and adapt the JSON specifics to the category. Use policies that do not require package dimensions or weight. A sandbox test still uploads a real photo to Cloudinary. Live mode can create a real, single-unit, fixed-price Good 'Til Cancelled listing. Check the seller dashboard after any timeout. An existing published SKU is left unchanged. Local edits are not synchronized. Use **Manage → End on eBay** for a live offer created by this app.

Run `node test.mjs` for CSV, tracking and simulated API checks. No seller logins, live submissions, real template acceptance or third-party uploads are covered by those checks.

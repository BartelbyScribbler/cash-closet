# Cash Closet

Create a clothing listing from one photo. Review the item and price, choose marketplaces, then submit one cross-post request. The seller makes the final posting decision. No listings are sent just by selecting a photo.

## Run

Download and extract this repository. Open index.html for manual drafting. For the full API workflow use Node.js 22 or later and run `node server.mjs` in this folder. Open http://127.0.0.1:8787 on that computer. No package installation is needed. Static hosting alone does not provide the API routes. Direct file mode depends on Crossly allowing browser requests.

Choose a JPEG, PNG or WebP (20 MB maximum). The app resizes it to at most 1800 pixels per side and re-encodes it as JPEG. Save draft stores the image and fields in this browser's IndexedDB. Clearing browser data removes local drafts. Review listing also lets you copy text and save the photo for manual posting.

## Optional AI and cross-posting

1. Read the [Crossly quickstart](https://crossly.net/docs/api-quickstart). Link seller accounts in Crossly and configure shipping, returns and marketplace defaults. Some connections use a desktop extension. Check the fees, privacy practices and marketplace rules first. [Poshmark](https://poshmark.com/community_guidelines) prohibits unauthorized automation. Use manual posting wherever authorization is unclear.
2. In Connect accounts, enter a Crossly personal token with listings:read and listings:write. Start with a sandbox token. Credentials live in tab memory and pass through the server to Crossly. Never put credentials in Git. Use a trusted server only.
3. Fill from photo sends the picture to [Crossly AI](https://crossly.net/docs/api-ai). Turn on automatic photo drafting in settings to do this on selection. AI usage may cost credits. Verify all details yourself, including size, price, authenticity, measurements and flaws.
4. For posting, create a [Cloudinary unsigned upload preset](https://cloudinary.com/documentation/upload_presets) limited to JPEGs, file size and a dedicated folder. Enter the cloud name and preset. Even sandbox submissions upload a publicly accessible photo to Cloudinary. Manage or remove it there separately.
5. Review the listing and submit only to linked, authorized channels. The app requests [Crossly publication](https://crossly.net/docs/api-listings) and lets you check status. Submitted does not mean live. Marketplace requirements can vary. Resolve missing fields, failed jobs, sales and delisting in Crossly or on the marketplace. Check there before retrying a timeout. Local edits and deletes do not change remote items.

Run `node test.mjs` for simulated API checks. No live seller accounts were used for testing.

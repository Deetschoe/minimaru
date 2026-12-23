# Minimaru Clothing website

<https://www.minimaru.shop>. The home page previews the Etsy collection and takes email sign-ups for the drop discount. The creator program page lets creators pick up to 4 pieces they'd wear on camera, choose a size for each, answer a few questions, share a link to their work and agree to post at least 3 videos (about 25 to 30 seconds each) wearing the pieces. The support page takes swap and return requests. All three land in one Google Sheet with three tabs: **Sign-ups**, **Creator forms** and **Returns**.

Plain HTML, CSS and JavaScript. No build step, nothing to install.

| File | What it's for |
| --- | --- |
| `creators.html` | The creator application page and all its wording |
| `index.html` | The home page shop preview (see the last section) |
| `support/index.html` | The support page at `/support`: order help, quick answers, returns and size swaps |
| `products.js` | The designs, their sizes, and which sizes are sold out |
| `catalog.js`, `shop.js` | The home page products, the sticker designs, and how they are drawn |
| `config.js` | The Google Sheet connection, the pick limits, the drop date |
| `styles.css`, `app.js`, `nav.js` | Look and behaviour (`nav.js` is the "Collections" menu in the header) |
| `404.html`, `robots.txt`, `sitemap.xml` | The "page not found" page and two small files search engines read |
| `assets/` | Logo and product photos |
| `google-apps-script/Code.gs` | The script that writes sign-ups, applications and swap/return requests into your sheet |
| `tools/sync-etsy.sh` | Checks Etsy and updates prices and stock here (section 2) |
| `tools/make-thumbs.sh` | Makes the small photo copies phones load |

`tools/`, `google-apps-script/` and this README are listed in `.vercelignore`, so they are not served on the live site.

## 1. Connect the Google Sheet (about 5 minutes, one time)

Until this is done the sign-up forms say "Sign-ups open soon", the creator form says it isn't switched on yet, and the swap/return form opens an email instead. Nothing is saved.

One Google Sheet, three tabs. The script makes the tabs by itself.

| Tab | What lands there | Columns |
| --- | --- | --- |
| **Sign-ups** | Home page sign-ups (the pop-up and the "Get 15% off" block). One row per email; signing up twice does not add a second row. This is the list that gets the drop code. | Email, Signed up |
| **Creator forms** | Creator program applications. Every application is a new row. | Received, Status, Name, Email, Based in, the two answers, Link, Will post 3 videos, Pick 1 to 4 with sizes, Notes |
| **Returns** | Swap and return requests from the support page. Every request is a new row. | Received, Status, Email, Order number, Purchase date, What they need, What went wrong, Send replacement to, Can drop it off once they have the label?, Notes |

Someone who only applied or asked for a swap is never added to **Sign-ups**: they did not ask for marketing emails.

1. Open the Google Sheet you want to use (a new blank one is fine).
2. **Extensions → Apps Script**. Delete whatever is in the editor and paste in all of `google-apps-script/Code.gs`. Save.
3. In the toolbar, choose the `testWrite` function and press **Run**. Google asks you to authorize the script: pick your account, and if it says "Google hasn't verified this app", click **Advanced → Go to (your project name)** and then **Allow**. That warning shows for every script you write yourself. Three tabs appear with one test row each: **Sign-ups** (`test@example.com`), **Creator forms** (Test Person) and **Returns** (order 1234567890). That means it works. Delete the three test rows.
4. **Deploy → New deployment → Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the **Web app URL** (it ends in `/exec`).
6. Paste it into `config.js`:
   ```js
   SHEET_ENDPOINT: "https://script.google.com/macros/s/XXXX/exec",
   ```
7. Commit and push. Then, in a **private window** on the live site, send one of each and check the sheet: an email sign-up (lands in Sign-ups), a creator application (Creator forms) and a swap request from `/support` (Returns).

Good to know:

- Use a private window for testing: after a sign-up, or after closing the pop-up, that browser remembers it and stops showing the pop-up and the form.
- If you edit `Code.gs` later (or paste in a newer copy), use **Deploy → Manage deployments → Edit → Version: New version** so the URL stays the same. Until you do that, the old code keeps running.
- Older tabs in the sheet (**Crew**, **Applications**) are left alone; new rows go to **Sign-ups**, **Creator forms** and **Returns**.
- Every swap/return request and every creator application also sends a short note to `NOTIFY_EMAIL` (top of `Code.gs`, set to the support address). Hitting reply on a note answers the customer. Set it to `''` to turn notes off. Sign-ups never send one.
- Do not rename the three tabs or move, insert or delete their columns: the script finds tabs by name and writes by column position. Add your own columns to the right of the last one.
- The sign-up pop-up stays off until `SHEET_ENDPOINT` is filled in (it would offer a code and then turn the email away). To look at it before that, open `https://www.minimaru.shop/?popup`.
- The sign-up says "Unsubscribe any time", so every email you send to the **Sign-ups** list needs an unsubscribe link (any email tool adds one), and anyone who asks gets their row deleted.
- **Creator forms** and **Returns** each have a **Status** column (starts as `New`) and a **Notes** column for your own tracking.
- The web app URL is visible to anyone who views the site's source. It can only add rows, never read them. The script caps answer lengths and throws away anything that fills the hidden spam-trap field, but a determined person could still post junk rows, so skim before you act on one.

## 2. Keep stock up to date

**The quick way:** let Claude read Etsy and update the files.

```sh
sh tools/sync-etsy.sh            # look at Etsy, update the files, show the changes, ask before going live
sh tools/sync-etsy.sh --check    # look only, change nothing
```

It opens Claude Code with Chrome control (needs the `claude` command and the Claude in Chrome extension, with Chrome open). Claude reads every listing, updates prices, sale prices and stock in `catalog.js`, sold-out sizes in `products.js`, sold-out sticker designs and the sticker deal line, then shows the changes and asks before it commits and pushes. It only reads Etsy and never changes anything there. If Etsy shows a sign-in or bot check, it stops and tells you. The instructions it follows are in `tools/sync-etsy-prompt.md`.

**By hand, creator page:** everything is in `products.js`. No stock numbers are published there, only which sizes are out.

- **A size sells out:** add it to that product's `soldOut` list, e.g. `soldOut: ["M", "3XL"]`. It shows crossed out with "Out of M and 3XL" and can't be chosen. Sizes that are running low (fewer than 10 units) are listed here too, so they show as out.
- **A size is back:** remove it from the list.
- **Hide a design:** add `hidden: true`.
- **Add a design:** copy an entry, give it a new `id`, and add photos named `assets/products/<id>-1.webp` and `<id>-2.webp` (800×1000, 4:5). Set `images: 1` if there is only one photo. Then run `sh tools/make-thumbs.sh` (see "Photos and loading speed" below).

To change the pick limits, edit `MIN_PICKS` and `MAX_PICKS` in `config.js`, and the matching two numbers at the top of `Code.gs`.

## 3. Preview on your computer

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## 4. Hosting

The site lives at **<https://www.minimaru.shop>**, hosted on Vercel. Vercel watches the `main` branch of the GitHub repo: every push goes live within a minute or so. The domain is registered at Namecheap and pointed at Vercel.

- `vercel.json` also forwards an address with a slash on the end (`/creators/`) to the one without.
- `vercel.json` tells browsers to keep photos for a day, so repeat visits load quickly. If you replace a photo and want everyone to see it right away, give the file a new name.
- GitHub Pages is not used. If a second copy of the site ever shows up at another address, check the repo's **Settings → Pages** and unpublish it there.

## Photos and loading speed

Every product photo has a small copy in `assets/shop/sm/` and `assets/products/sm/` (600px wide, about 45 KB). The grids, the home hero photos and the pop-up thumbnails use the small copies; the product pop-up shows the full-size photo. If a small copy is missing, the page falls back to the full-size photo, so nothing breaks, it is just slower.

After adding or replacing a photo, run:

```sh
sh tools/make-thumbs.sh
```

It needs `cwebp` (`brew install webp`) and only redoes photos that changed.

## Home page shop preview

`index.html` is the storefront preview. It shows the current Etsy collection with prices and stock, and every "Buy on our Etsy" button opens that product's Etsy listing. Nothing is sold or paid for on this site: buyers choose a size and pay on Etsy. The one picker is for the sticker slaps (below).

- `catalog.js`: the 25 products (name, price, sale price, stock, description, Etsy link) and the four photos in the home hero (`MINIMARU_FEATURED`). Update instructions are at the top of the file. Prices and stock were copied from the Etsy shop on Dec 9, 2026 and do not update themselves.
- `shop.js`: draws the grid, filters, search, product pop-up, sign-up forms and the sign-up pop-up.
- **Collections:** each product in `catalog.js` has a `series` line (`One Piece`, `JoJo's Bizarre Adventure`, `Demon Slayer`, `Japan` or `Pineabur`); the sticker slap listing is in three of them. The buttons above the grid come from the `MINIMARU_SERIES` list at the bottom of that file; a collection with no products is left out. The same five names are written out in the header "Collections" menu of `index.html`, `creators.html` and `support/index.html`, so a new collection needs a line in each. A link like `/#c=demon-slayer` opens the home page on that collection.
- **Order:** Pineabur products always come last (`MINIMARU_LAST`), except the green hoodie, which has `top: true` and stays where it is written. The green hoodie is one of the four hero photos.
- **Search:** the box next to the heading (and the magnifier in the header) searches product names, collections, types and sticker design names. The menu beside it filters by product type, and also narrows a search.
- `assets/shop/`: product photos, taken from the shop's own Etsy listings.
- **Home hero** (`index.html`): just the intro (the logo mark in silver, "Minimal anime apparel.", one button). The silver is pure CSS: `assets/logo.png` is a mask over a metal gradient, with a slow glint and a light that follows the cursor (`initSilver` in `shop.js`); it stays still for people who turn motion off. Under the four photos, "View all collections" scrolls to the product grid. The header is slim and full width, with the logo and name at the far top left. Then and four real product photos in two staggered columns, each with its price tag and the crossed-out price when on sale (`MINIMARU_FEATURED` in `catalog.js`).
- **Drop v1 section** (`#drop`, right under the hero, full width): "Sign up for Drop v1.", "N days to go. Get 15% off the drop." (the day count comes from `DROP_AT` in `config.js`, counted in calendar days; no ticking clock on the home page), the email box for the code, and the six blurred teasers. The background is a dark gradient that cuts hard into a Pineabur-yellow strip (`--pineabur` in `styles.css`) with the free-shipping and 2-week pre-order lines. The drop name and date also sit in the bar at the very top; tapping that bar offers a Google Calendar reminder (event name: the bar's `data-name`). Next drop: change the name in both places and `DROP_AT`.
- **Pineabur hover:** the Pineabur on the drop card wiggles and blinks on hover, and the one on the creator button turns to look at the cursor; each plays once, then rests 10 seconds (`initBuddies` in `shop.js`). The blink frame `assets/brand/pineabur-peek-blink.webp` is the original drawing with the eyes painted closed by hand: no AI art.
- `assets/drop/`: six blurred teasers (`teaser-1.webp` to `teaser-6.webp`, 640px square: Jotaro, Josuke, Gomu Gomu jacket, Johnny, Law, Ace) in two rows of three on the home page drop card and on the `drop/` page. The blur is saved into the files, so the sharp design is never on the site. **Exception to the no-AI rule, the owner's decision on Dec 12, 2026:** these are made from the design renders in `Drops/Dec 2026/Final AI Generations/<design>/Product Photos/<name> - front.png`, heavily blurred, until real sample photos arrive; then replace them with blurred real photos. No other AI image goes on the site. To make one: `magick front.png -resize 640x640^ -gravity center -extent 640x640 -gaussian-blur 0x12 out.png && cwebp -q 70 out.png -o assets/drop/teaser-1.webp` (needs ImageMagick and cwebp).
- `assets/brand/`: the personal bits. `pineabur-peek.webp` looks over the top of the dark drop block, `pineabur-camera.webp` sits on the creator program button (both from the `Pineabur` folder), `footer-art.webp` is `Branding/Header.jpg` made twice as big and faded in at the bottom of the home and support pages, and `mini-maru-tag.svg` is the clothing-tag wordmark in the footer. To drop the footer art, delete the `footer-art` block in `index.html` and `support/index.html`.
- `creators.html`: the creator program application (it used to be the home page). Old `/#apply` links redirect to it.
- **Sticker picker** (the `slaps` section, right under the grid): every sticker design as a small picture. Tapping one shows it large and points the "Buy on our Etsy" button at that exact design on Etsy (the listing link plus `?variation0=<id>`). On a computer, hovering previews a design. The list is `MINIMARU_SLAPS` in `catalog.js`: `variation` is Etsy's id for that design, and `soldOut: true` marks one as gone. Each design needs two pictures cut from a real photo in `assets/shop/stickers/`: `<id>.webp` (272×104) and `<id>-lg.webp` (720×300). The sticker card in the grid jumps down to this section. The dark tag under the heading is the `deal` line in `MINIMARU_SLAPS`: it describes a discount that really exists on Etsy right now, so empty it (`deal: ""`) when that offer ends.
- **Sign-up block** (the `crew` section, after the stickers): "Get 15% off our upcoming drop", an email field and a photo. The email goes to the **Sign-ups** tab (section 1). The code itself has to exist on Etsy and the email with the code has to be sent by you: the site only collects the address.
- **Sign-up pop-up** (the `pop` dialog at the bottom of `index.html`): the same offer, shown once, about 2.5 seconds after a visitor reaches the product grid. Closing it or signing up is remembered in that browser, so it does not come back. It only runs once the sheet is connected (see section 1). To see it again while testing, use a private window.
- **Creator program block** (the `creators` section, after the sign-up block): a photo and an "Apply now" button to `creators.html`. The creator program is not in the header.
- **Reviews** (the `reviews` section, near the bottom, kept small on purpose): three real Etsy reviews, copied word for word, with first names only. The heading ("5.0 from 137 reviews on Etsy") was read off the Etsy shop page on Dec 10, 2026 and does not update itself. Only use numbers Etsy actually shows. The line under the reviews about the previous Shopify store (1,000+ five-star reviews, 30,000+ orders) is the owner's own figure.
- **Photos of people** (`assets/brand/crew-photo.webp`, `popup-photo.webp`) and the sign-up block photo (`signup-beanie.webp`, the orange beanie shot, from `Random/Media/vintagephotos/DSC02067.JPG`, shown wide at 16:10 on purpose; the older `signup-photo.webp` air-freshener shot is no longer used): real photos from the brand's own shoots. Nothing a visitor sees on this site may be AI-generated. Use existing real photos.

## Creator program page and its share link

`creators.html` is served at <https://www.minimaru.shop/creators> (the `"cleanUrls": true` line in `vercel.json` drops the `.html`; the old `/creators.html` address still works and forwards there). That short address is the one to send people.

- The "Copy link to send a friend" button under the intro copies that address. It is the `data-url` on the `copy-link` button in `creators.html`; the code is the "share link" part of `app.js`.
- Links inside the site still point at `creators.html` so the local preview (section 3) keeps working.
- **Monthly batches:** applications stay open and replies go out once a month. For the next batch, change the date in `creators.html` (three places, each marked `batch-dated`) and `CREATOR_BATCH_AT` in `config.js`. After that date the page drops the date by itself and says "once a month".
- The page ends with a shorter strip of the footer art (`footer-art is-small`).

`vercel.json` also sends three standard safety headers on every page (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`). They need no upkeep.

## Support page

`support/index.html` is the page at <https://www.minimaru.shop/support>. All of its wording is in that one file.

The header on every page has "Shop", a "Collections" menu and a search icon. People reach support from the line at the bottom of the home page (the `support-cta` section in `index.html`).

- **Swap or return form:** the "Start a swap or return" button opens a short form (email, order number, purchase date, what they need, what went wrong, same address or a new one for the replacement, whether they can drop the parcel off once they have the return label). It goes to the **Returns** tab of the sheet. If the sheet is not connected, or the send fails, it opens an email to the support address with the same details filled in, so no request is lost.
- **Return and swap rules:** size swaps and returns within 14 days of delivery, damaged or wrong items within 7 days. The team emails a return label within 24 hours of the request, the customer sends the item back, and the replacement ships to the address on the order. If you change these, change your Etsy shop policy to match, since orders are placed on Etsy.
- **Support email:** appears four times in the file: two buttons, the line under them, and `MAIL` in the script at the bottom (used when the form falls back to email). Change all four together.
- The Instagram button follows `INSTAGRAM_URL` in `config.js`.

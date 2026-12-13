/*
  Minimaru shop catalog: what the home page shows.

  Source: the live Etsy shop (etsy.com/shop/minimalanimeclothes), checked Dec 9, 2026.
  Nothing is sold on this site. Every "Buy on our Etsy" button opens that product's
  Etsy listing, where the buyer picks size/design and pays.

  HOW TO UPDATE
  - Price change:        edit `price` (what the buyer pays now). If it is on sale,
                         `was` is the crossed-out original price; delete `was` when the sale ends.
  - Stock:               edit `stock` (units left on Etsy). 25 or fewer shows "Only N left";
                         0 shows "Sold out".
  - Series filter:       `series` is the collection the product shows under on the home page
                         ("One Piece", "JoJo's Bizarre Adventure", "Demon Slayer", "Japan" or
                         "Pineabur"). A product in more than one writes a list:
                         series: ["One Piece", "Demon Slayer"].
                         The filter buttons follow MINIMARU_SERIES at the bottom. The same names are
                         in the "Collections" menu at the top of index.html, creators.html and
                         support/index.html: a new collection needs a line there too.
  - Order:               products show in the order they are written here, except that
                         MINIMARU_LAST collections (Pineabur) drop to the end of the list.
                         top: true keeps one of them at its written place.
  - Hide a product:      add hidden: true
  - Home hero photos:    the four photos at the top of the home page are MINIMARU_FEATURED at the
                         bottom ([id, photo number]).
  - Sticker designs:     the list is MINIMARU_SLAPS, below the products.
  - Add a product:       copy a block, give it a new unique `id`, set `etsy` to the listing
                         link, and add photos as assets/shop/<id>-1.webp, -2.webp ... (set `images`).
                         Then run  sh tools/make-thumbs.sh  to make the small copies phones load.
*/

window.MINIMARU_SHOP = [
  {
    id: "ramen-hoodie",
    name: "Ramen Hoodie Japanese Multicolor Brand",
    category: "Hoodies & Crewnecks",
    series: "Japan",
    price: 37.5,
    stock: 224,
    images: 4,
    etsy: "https://www.etsy.com/listing/1866146711/ramen-hoodie-japanese-multicolor-brand",
    description: [
      "Regular Fit Made with 80% Cotton and 20% Polyester, Feel Relaxed, and Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "Every Order Comes with FREE Anime Clothing Stickers",
      "International orders may incur an import fee"
    ],
    was: 50.0
  },
  {
    id: "taiyaki-hoodie",
    name: "Taiyaki Japanese Multicolor Hoodie",
    category: "Hoodies & Crewnecks",
    series: "Japan",
    price: 37.5,
    stock: 215,
    images: 3,
    etsy: "https://www.etsy.com/listing/1851950608/taiyaki-japanese-multicolor-hoodie",
    description: [
      "Regular Fit Made with 80% Cotton and 20% Polyester, Feel Relaxed, and Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "Every Order Comes with FREE Anime Clothing Stickers",
      "International orders may incur an import fee"
    ],
    was: 50.0
  },
  {
    id: "pineabur-green-hoodie",
    name: "Pineabur Japan Brand Green Hoodie",
    category: "Hoodies & Crewnecks",
    series: "Pineabur",
    top: true,
    price: 33.75,
    stock: 240,
    images: 3,
    etsy: "https://www.etsy.com/listing/1866140447/pineabur-japan-brand-green-hoodie",
    description: [
      "Regular Fit Made with 80% Cotton and 20% Polyester, Feel Relaxed, and Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "Every Order Comes with FREE Minimaru Clothing Stickers",
      "International orders may incur an import fee"
    ],
    was: 45.0
  },
  {
    id: "pineabur-brown-hoodie",
    name: "Brown Cotton Hoodie: Japanese Anime Style",
    category: "Hoodies & Crewnecks",
    series: "Pineabur",
    price: 29.25,
    stock: 114,
    images: 4,
    etsy: "https://www.etsy.com/listing/1851944290/pineabur-cute-japan-brown-hoodie",
    description: [
      "Regular Fit Made with 80% Cotton and 20% Polyester, Feel Relaxed, and Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "Every Order Comes with FREE Anime Clothing Stickers",
      "International orders may incur an import fee"
    ],
    was: 45.0
  },
  {
    id: "pineapple-brown-hoodie",
    name: "Pineapple Japanese Brown Hoodie",
    category: "Hoodies & Crewnecks",
    series: "Pineabur",
    price: 26.0,
    stock: 140,
    images: 2,
    etsy: "https://www.etsy.com/listing/1866144535/pineapple-japanese-brown-hoodie",
    description: [
      "Regular Fit Made with 80% Cotton and 20% Polyester, Feel Relaxed, and Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "Every Order Comes with FREE Anime Clothing Stickers",
      "International orders may incur an import fee"
    ],
    was: 40.0
  },
  {
    id: "pineabur-black-crewneck",
    name: "Pineabur Black Crewneck: Japan Style Cotton Blend Sweatshirt",
    category: "Hoodies & Crewnecks",
    series: "Pineabur",
    price: 26.0,
    stock: 129,
    images: 3,
    etsy: "https://www.etsy.com/listing/1851945792/pineabur-cute-japan-black-crewneck",
    description: [
      "Regular Fit Made with 80% Cotton and 20% Polyester, Feel Relaxed, and Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "Every Order Comes with FREE Anime Clothing Stickers",
      "International orders may incur an import fee"
    ],
    was: 40.0
  },
  {
    id: "kuja-pirate-hoodie",
    name: "Anime Pirate Hoodie Kuja",
    category: "Hoodies & Crewnecks",
    series: "One Piece",
    price: 29.25,
    stock: 147,
    images: 4,
    etsy: "https://www.etsy.com/listing/4594012199/anime-pirate-hoodie-kuja",
    description: [
      "Regular Fit Made with 80% Cotton and 20% Polyester, Feel Relaxed, and Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "Every Order Comes with FREE Minimaru Clothing Stickers",
      "International orders may incur an import fee"
    ],
    was: 45.0
  },
  {
    id: "jolyne-cream-hoodie",
    name: "Anime Jolyne, Embroidered Cream Hoodie",
    category: "Hoodies & Crewnecks",
    series: "JoJo's Bizarre Adventure",
    price: 45.0,
    stock: 17,
    images: 2,
    etsy: "https://www.etsy.com/listing/4594027882/anime-embroidered-black-hoodie",
    description: [
      "Regular Fit Made with 80% Cotton and 20% Polyester, Feel Relaxed, and Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "Every Order Comes with FREE Minimaru Clothing Stickers",
      "International orders may incur an import fee"
    ]
  },
  {
    id: "tusk-black-hoodie",
    name: "Anime Tusk, Embroidered Black Hoodie",
    category: "Hoodies & Crewnecks",
    series: "JoJo's Bizarre Adventure",
    price: 45.0,
    stock: 24,
    images: 2,
    etsy: "https://www.etsy.com/listing/4594028572/anime-tusk-embroidered-black-hoodie",
    description: [
      "Regular Fit Made with 80% Cotton and 20% Polyester, Feel Relaxed, and Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "Every Order Comes with FREE Minimaru Clothing Stickers",
      "International orders may incur an import fee"
    ]
  },
  {
    id: "slayer-black-hoodie",
    name: "Anime Slayer Embroidered Black Hoodie",
    category: "Hoodies & Crewnecks",
    series: "Demon Slayer",
    price: 45.0,
    stock: 11,
    images: 2,
    etsy: "https://www.etsy.com/listing/1851893494/uzui-slayer-anime-hoodie",
    description: [
      "Regular Fit Made with 80% Cotton and 20% Polyester, Feel Relaxed, and Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "Every Order Comes with FREE Minimaru Clothing Stickers",
      "International orders may incur an import fee"
    ]
  },
  {
    id: "sp-varsity-jacket",
    name: "Anime SP Varsity, Embroidered Jacket",
    category: "Jackets",
    series: "JoJo's Bizarre Adventure",
    price: 48.75,
    stock: 39,
    images: 4,
    etsy: "https://www.etsy.com/listing/4594005163/anime-sp-varsity-embroidered-jacket",
    description: [
      "Smaller Fit, Recommend to size up. Multi material varsity jacket",
      "Wool Body with Cotton Ribs, Polyester Lining, Cut and Sew Sleeves, Deep Inner Pockets for premium comfort and style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "Every Order Comes with FREE Anime Stickers",
      "International orders may incur an import fee"
    ],
    was: 75.0
  },
  {
    id: "red-hair-pirate-jacket",
    name: "Red Hair Pirate Nylon Zip Up Jacket",
    category: "Jackets",
    series: "One Piece",
    price: 32.5,
    stock: 113,
    images: 4,
    etsy: "https://www.etsy.com/listing/1866082665/one-piece-pirate-red-jacket",
    description: [
      "Regular Fit Made with 100% Nylon, Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "Every Order Comes with FREE Anime Stickers",
      "International orders may incur an import fee"
    ],
    was: 50.0
  },
  {
    id: "wano-kimono-jacket",
    name: "Kimono Design Wano, Zip Up Jacket",
    category: "Jackets",
    series: "One Piece",
    price: 29.25,
    stock: 88,
    images: 3,
    etsy: "https://www.etsy.com/listing/1851888098/one-piece-pirate-custom-jacket",
    description: [
      "Regular Fit Made with 80% Cotton and 20% Polyester, Feel Relaxed, and Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "Every Order Comes with FREE Anime Stickers",
      "International orders may incur an import fee"
    ],
    was: 45.0
  },
  {
    id: "doctor-blue-jacket",
    name: "Anime Doctor Zip Up Blue Jacket",
    category: "Jackets",
    series: "One Piece",
    price: 37.5,
    stock: 11,
    images: 2,
    etsy: "https://www.etsy.com/listing/1854690282/tony-chopper-blue-jacket",
    description: [
      "Regular Fit Made with 100% Nylon, Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "Every Order Comes with FREE Anime Stickers",
      "International orders may incur an import fee"
    ],
    was: 50.0
  },
  {
    id: "blue-button-up",
    name: "Minimal Anime Blue Button Up Design",
    category: "Shirts",
    series: "JoJo's Bizarre Adventure",
    price: 18.75,
    stock: 138,
    images: 2,
    etsy: "https://www.etsy.com/listing/1851890008/jojos-anime-minimal-blue-button-up",
    description: [
      "Regular Fit Made with 80% Cotton and 20% Polyester, Feel Relaxed, and Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "International orders may incur an import fee"
    ],
    was: 25.0
  },
  {
    id: "grey-button-up",
    name: "Minimal Anime Grey Button Up Design",
    category: "Shirts",
    series: "JoJo's Bizarre Adventure",
    price: 15.0,
    stock: 177,
    images: 3,
    etsy: "https://www.etsy.com/listing/4594007105/minimal-anime-grey-button-up-design",
    description: [
      "Regular Fit Made with 80% Cotton and 20% Polyester, Feel Relaxed, and Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "International orders may incur an import fee"
    ],
    was: 20.0
  },
  {
    id: "white-button-up",
    name: "Minimal Anime White Button Up Design",
    category: "Shirts",
    series: "JoJo's Bizarre Adventure",
    price: 15.0,
    stock: 28,
    images: 3,
    etsy: "https://www.etsy.com/listing/1865945711/jojos-anime-minimal-white-button-up",
    description: [
      "Regular Fit Made with 80% Cotton and 20% Polyester, Feel Relaxed, and Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: [
      "International orders may incur an import fee"
    ],
    was: 20.0
  },
  {
    id: "scared-boy-shirt",
    name: "Anime Scared Boy Design, Blue Shirt",
    category: "Shirts",
    series: "Demon Slayer",
    price: 25.0,
    stock: 3,
    images: 2,
    etsy: "https://www.etsy.com/listing/1851739708/anime-scared-boy-design-blue-shirt",
    description: [
      "High quality embroidered t-shirt. Feel Relaxed, and Loose Fit to keep you comfortable in the best casual style!",
      "The model in the photo is 5'7\" wearing a size large"
    ],
    notes: []
  },
  {
    id: "pineabur-bear-beanie",
    name: "Yellow Bear Beanie – Pineabur Acrylic Knit Hat",
    category: "Headwear",
    series: "Pineabur",
    price: 13.0,
    stock: 89,
    images: 2,
    etsy: "https://www.etsy.com/listing/1866073343/cute-bear-beanie-pineabur",
    description: [
      "100% Thick Acrylic, Very Soft and Warm, One size fits all for ultimate comfort!"
    ],
    notes: [
      "Every Order Comes with FREE Anime Stickers",
      "International orders may incur an import fee"
    ],
    was: 20.0
  },
  {
    id: "red-hair-pirates-beanie",
    name: "Anime Red Hair Pirates Red Beanie",
    category: "Headwear",
    series: "One Piece",
    price: 13.0,
    stock: 57,
    images: 3,
    etsy: "https://www.etsy.com/listing/1866137981/anime-red-hair-pirates-red-beanie",
    description: [
      "100% Thick Acrylic, Very Soft and Warm, One size fits all for ultimate comfort!"
    ],
    notes: [
      "Every Order Comes with FREE Anime Stickers",
      "International orders may incur an import fee"
    ],
    was: 20.0
  },
  {
    id: "pineabur-bucket-hat",
    name: "Pineabur Bucket Hat",
    category: "Headwear",
    series: "Pineabur",
    price: 9.75,
    stock: 71,
    images: 3,
    etsy: "https://www.etsy.com/listing/1866077351/pineabur-bucket-hat",
    description: [
      "100% Thick Acrylic, Very Soft and Warm, One size fits all for ultimate comfort!"
    ],
    notes: [
      "Every Order Comes with FREE Anime Stickers",
      "International orders may incur an import fee"
    ],
    was: 15.0
  },
  {
    id: "pineabur-plushie",
    name: "Pineabur Plushie: Super Soft Cuddly Comfort",
    category: "Goods",
    series: "Pineabur",
    price: 5.84,
    stock: 485,
    images: 4,
    etsy: "https://www.etsy.com/listing/1866078707/pineabur-plushie-super-soft-cuddly",
    description: [
      "Super Soft Premium Plush Material, Perfect Cuddly Size, High-Quality Stitching for lasting comfort",
      "14 inches tall by 5 inches wide"
    ],
    notes: [],
    was: 8.99
  },
  {
    id: "pineabur-key-chain",
    name: "Pineabur Key Chain",
    category: "Goods",
    series: "Pineabur",
    price: 6.5,
    stock: 50,
    images: 4,
    etsy: "https://www.etsy.com/listing/4594031126/pineabur-key-chain",
    description: [
      "Premium Keychain"
    ],
    notes: [],
    was: 10.0
  },
  {
    id: "pineabur-air-freshener",
    name: "Pineabur Air freshener",
    category: "Goods",
    series: "Pineabur",
    price: 5.84,
    stock: 50,
    images: 3,
    etsy: "https://www.etsy.com/listing/4594026278/pineabur-air-freshener",
    description: [
      "Premium air freshener, New Car Smell. Lasts for many months up to a year."
    ],
    notes: [],
    was: 8.99
  },
  {
    id: "anime-sticker-slap",
    name: "Anime Sticker Slap - Waterproof Highquality",
    category: "Goods",
    series: ["One Piece", "JoJo's Bizarre Adventure", "Demon Slayer"],
    price: 7.5,
    stock: 575,
    images: 3,
    etsy: "https://www.etsy.com/listing/4615154482/anime-sticker-slap-waterproof",
    description: [
      "3 x 6 inch sticker slaps - waterproof high quality material"
    ],
    notes: [],
    was: 10.0,
    picker: "slaps"
  }
];

/*
  Sticker slap picker (the "Sticker Slaps" section on the home page).
  One entry per design on the Etsy listing. `variation` is Etsy's own number for that
  design: the Buy button adds it to the listing link (?variation0=NUMBER) so Etsy opens
  with that design already chosen. Read from the listing on Dec 10, 2026.

  - A design sells out:   add  soldOut: true  to its line
  - New design on Etsy:   add a line (the number is in the listing's "Design" menu; the
                          sync script in tools/ reads it for you) and add two pictures:
                          assets/shop/stickers/<id>.webp     small cut-out (272 x 104)
                          assets/shop/stickers/<id>-lg.webp  bigger photo  (720 x 300)
  Price and sale price come from the "anime-sticker-slap" product above.
  `deal` is one short line about a real, running Etsy offer (read from Shop Manager >
  Marketing > Sales and discounts on Dec 10, 2026). Set it to "" when that offer ends.
*/
window.MINIMARU_SLAPS = {
  product: "anime-sticker-slap",
  deal: "Etsy bundle: 30% off with the Red Hair Pirates beanie + jacket.",
  items: [
    { id: "luffy",      name: "Luffy",      variation: "7411421502" },
    { id: "chopper",    name: "Chopper",    variation: "7352073949" },
    { id: "zoro",       name: "Zoro",       variation: "7352073947" },
    { id: "shanks",     name: "Shanks",     variation: "7411421500" },
    { id: "nami",       name: "Nami",       variation: "7352073945" },
    { id: "franky",     name: "Franky",     variation: "7411421498" },
    { id: "usopp",      name: "Usopp",      variation: "7352073943" },
    { id: "brook",      name: "Brook",      variation: "7352073941" },
    { id: "sanji",      name: "Sanji",      variation: "7411421496" },
    { id: "jinbe",      name: "Jinbe",      variation: "7352073939" },
    { id: "doflamingo", name: "Doflamingo", variation: "7352073937" },
    { id: "jotaro",     name: "Jotaro",     variation: "7352073935" },
    { id: "ae86",       name: "AE86",       variation: "7411421494" },
    { id: "kokushibo",  name: "Kokushibo",  variation: "7352073933" }
  ]
};

// The four photos in the home hero: [product id, photo number]. They sit in two staggered columns:
// 1st and 4th are tall (best: full-body shots), 2nd and 3rd are square (best: close-ups). Mix the angles.
window.MINIMARU_FEATURED = [
  ["red-hair-pirate-jacket", 4],
  ["pineabur-green-hoodie", 1],
  ["ramen-hoodie", 1],
  ["taiyaki-hoodie", 1],
];

// Order of the collection filter buttons on the home page.
window.MINIMARU_SERIES = ["One Piece", "JoJo's Bizarre Adventure", "Demon Slayer", "Japan", "Pineabur"];

// Collections that go to the end of the product list (see "Order" at the top).
window.MINIMARU_LAST = ["Pineabur"];

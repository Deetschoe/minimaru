/*
  Minimaru product catalog for the creator application page.

  HOW TO UPDATE STOCK
  - A size sells out:      add it to that product's `soldOut` list, e.g. soldOut: ["3XL", "S"]
  - A size is back:        remove it from `soldOut`
  - Pull a whole product:  set hidden: true
  - Add a product:         copy a block, give it a new unique `id`, and put its
                           photos in assets/products/ as <id>-1.webp (and -2.webp)

  `name` is what applicants see AND what lands in the Google Sheet.
  Stock snapshot used for this file: Inventory sheet dated Oct 19, 2026.
  Rule used: products with roughly 25+ total units are listed; a size is
  listed in `soldOut` when it has fewer than 10 units (so sizes that are
  running low show as out, the same as sizes with none left).
*/

const SIZES_FULL = ["S", "M", "L", "XL", "2XL", "3XL"];
const ONE_SIZE = ["One size"];

window.MINIMARU_PRODUCTS = [
  // ---------- Hoodies & crewnecks ----------
  {
    id: "ramen-hoodie",
    name: "Ramen Hoodie",
    category: "Hoodies & Crewnecks",
    sizes: SIZES_FULL,
    soldOut: [],
    images: 2,
  },
  {
    id: "taiyaki-hoodie",
    name: "Taiyaki Hoodie",
    category: "Hoodies & Crewnecks",
    sizes: SIZES_FULL,
    soldOut: [],
    images: 2,
  },
  {
    id: "pineabur-green-hoodie",
    name: "Pineabur Green Hoodie",
    category: "Hoodies & Crewnecks",
    sizes: SIZES_FULL,
    soldOut: ["3XL"],
    images: 2,
  },
  {
    id: "pineabur-brown-hoodie",
    name: "Pineabur Brown Hoodie",
    category: "Hoodies & Crewnecks",
    sizes: SIZES_FULL,
    soldOut: ["3XL"],
    images: 2,
  },
  {
    id: "pineapple-brown-hoodie",
    name: "Pineapple Brown Hoodie",
    category: "Hoodies & Crewnecks",
    sizes: SIZES_FULL,
    soldOut: [],
    images: 2,
  },
  {
    id: "kuja-pirate-hoodie",
    name: "Kuja Pirate Hoodie",
    category: "Hoodies & Crewnecks",
    sizes: SIZES_FULL,
    soldOut: ["3XL"],
    images: 2,
  },
  {
    id: "pineabur-black-crewneck",
    name: "Pineabur Black Crewneck",
    category: "Hoodies & Crewnecks",
    sizes: SIZES_FULL,
    soldOut: ["S"],
    images: 2,
  },
  {
    id: "tusk-black-hoodie",
    name: "Tusk Embroidered Black Hoodie",
    category: "Hoodies & Crewnecks",
    sizes: SIZES_FULL,
    soldOut: ["S", "M", "XL", "2XL", "3XL"],
    images: 1,
  },
  {
    id: "jolyne-cream-hoodie",
    name: "Jolyne Embroidered Cream Hoodie",
    category: "Hoodies & Crewnecks",
    sizes: SIZES_FULL,
    soldOut: ["S", "M", "XL", "2XL", "3XL"],
    images: 2,
  },

  // ---------- Jackets ----------
  {
    id: "red-hair-pirate-jacket",
    name: "Red Hair Pirate Nylon Jacket",
    category: "Jackets",
    sizes: SIZES_FULL,
    soldOut: [],
    images: 2,
  },
  {
    id: "wano-kimono-jacket",
    name: "Wano Kimono Zip Up Jacket",
    category: "Jackets",
    sizes: SIZES_FULL,
    soldOut: ["2XL", "3XL"],
    images: 2,
  },
  {
    id: "sp-varsity-jacket",
    name: "SP Varsity Embroidered Jacket",
    category: "Jackets",
    sizes: SIZES_FULL,
    soldOut: ["M", "L", "2XL", "3XL"],
    images: 2,
  },

  // ---------- Button ups ----------
  {
    id: "blue-button-up",
    name: "Minimal Blue Button Up",
    category: "Button Ups",
    sizes: SIZES_FULL,
    soldOut: ["S", "3XL"],
    images: 2,
  },
  {
    id: "grey-button-up",
    name: "Minimal Grey Button Up",
    category: "Button Ups",
    sizes: SIZES_FULL,
    soldOut: ["S", "3XL"],
    images: 2,
  },
  {
    id: "white-button-up",
    name: "Minimal White Button Up",
    category: "Button Ups",
    sizes: SIZES_FULL,
    soldOut: ["S", "M", "L", "3XL"],
    images: 2,
  },

  // ---------- Headwear ----------
  {
    id: "pineabur-bear-beanie",
    name: "Pineabur Yellow Bear Beanie",
    category: "Headwear",
    sizes: ONE_SIZE,
    soldOut: [],
    images: 2,
  },
  {
    id: "red-hair-pirates-beanie",
    name: "Red Hair Pirates Red Beanie",
    category: "Headwear",
    sizes: ONE_SIZE,
    soldOut: [],
    images: 2,
  },
  {
    id: "pineabur-bucket-hat",
    name: "Pineabur Bucket Hat",
    category: "Headwear",
    sizes: ONE_SIZE,
    soldOut: [],
    images: 2,
  },
];

// The drop page. Reads window.MINIMARU_DROP (drop-data.js) and shows one of four states:
//   teaser  - the pieces are not set up yet: date, countdown, sign-up
//   before  - set up, not open yet: countdown (and the pieces, if showProductsBeforeOpen is on)
//   open    - pieces with sizes, a bag, and one checkout link for everything in the bag
//   closed  - pre-orders are over
// The clock here only changes what the page shows. Sales really stop when the products are
// closed in the store (node drop.mjs close).
(function () {
  "use strict";
  var D = window.MINIMARU_DROP || {};
  var C = window.MINIMARU_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  if (C.INSTAGRAM_URL && $("ig-link-footer")) $("ig-link-footer").href = C.INSTAGRAM_URL;
  $("year").textContent = String(new Date().getFullYear());

  var opens = Date.parse(D.opensAt || C.DROP_AT || "");
  var closes = Date.parse(D.closesAt || "");
  var products = D.products || [];
  var title = D.title || "JJBA + OP drop";

  // ?preview=before|open|closed shows a state early, to check the page. It cannot make a sale
  // happen: checkout only works once the products are live in the store.
  var preview = (/[?&]preview=(teaser|before|open|closed)\b/.exec(location.search) || [])[1];

  function stateNow() {
    if (preview) return preview === "teaser" || preview === "closed" || products.length ? preview : "teaser";
    var now = Date.now();
    if (D.status === "closed") return "closed";
    if (!isNaN(closes) && now >= closes) return "closed";
    if (D.status !== "ready" || !products.length) return "teaser";
    if (!isNaN(opens) && now < opens) return "before";
    return "open";
  }

  // ---------- dates and money ----------
  function fmt(ms, opts) {
    opts.timeZone = "America/New_York";
    try { return new Intl.DateTimeFormat("en-US", opts).format(new Date(ms)); } catch (e) { return ""; }
  }
  function day(ms) { return fmt(ms, { month: "long", day: "numeric" }); }
  function time(ms) {
    var hasMin = fmt(ms, { minute: "numeric" }) !== "0";
    return fmt(ms, hasMin ? { hour: "numeric", minute: "2-digit", timeZoneName: "short" } : { hour: "numeric", timeZoneName: "short" });
  }
  function money(n) { return "$" + (Math.round(n * 100) % 100 === 0 ? String(Math.round(n)) : n.toFixed(2)); }

  // ---------- countdown ----------
  var cdBox = $("drop-countdown"), cdParts = null, cdTarget = NaN;
  function two(n) { return n < 10 ? "0" + n : String(n); }
  function setCountdown(target) {
    cdTarget = target;
    if (isNaN(target)) { cdBox.hidden = true; return; }
    if (!cdParts) {
      cdParts = ["days", "hrs", "min", "sec"].map(function (label) {
        var s = el("span", "cd-unit"), b = el("b", null, "0"), t = document.createTextNode(" " + label);
        s.appendChild(b); s.appendChild(t); cdBox.appendChild(s);
        return { b: b, t: t };
      });
    }
    tickCountdown();
  }
  function tickCountdown() {
    if (isNaN(cdTarget) || !cdParts) return;
    var ms = cdTarget - Date.now();
    if (ms <= 0) { cdBox.hidden = true; return; }
    var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
    cdParts[0].b.textContent = String(d); cdParts[0].t.nodeValue = d === 1 ? " day" : " days";
    cdParts[1].b.textContent = two(h); cdParts[2].b.textContent = two(m); cdParts[3].b.textContent = two(s);
    cdBox.hidden = false;
  }

  // ---------- bag ----------
  // One entry per piece and size: { p: product id, s: size label, q: quantity }
  var BAG_KEY = "minimaru-drop-bag";
  var bag = [];
  try { bag = JSON.parse(sessionStorage.getItem(BAG_KEY) || "[]") || []; } catch (e) { bag = []; }
  function findSize(pid, label) {
    for (var i = 0; i < products.length; i++) {
      if (products[i].id !== pid) continue;
      for (var j = 0; j < products[i].sizes.length; j++) {
        if (products[i].sizes[j].label === label) return { product: products[i], size: products[i].sizes[j] };
      }
    }
    return null;
  }
  // Drop anything that no longer exists (an old tab, a changed drop).
  bag = bag.filter(function (it) { var f = it && findSize(it.p, it.s); return f && f.size.v && it.q > 0; });
  function saveBag() { try { sessionStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch (e) {} }

  function checkoutUrl() {
    var parts = bag.map(function (it) { return findSize(it.p, it.s).size.v + ":" + it.q; });
    var url = (D.checkoutBase || "") + parts.join(",");
    if (D.discountCode) url += "?discount=" + encodeURIComponent(D.discountCode);
    return url;
  }

  function renderBag() {
    var bar = $("drop-bar");
    var show = stateNow() === "open" && bag.length > 0 && !!D.checkoutBase;
    bar.hidden = !show;
    document.body.classList.toggle("has-dropbar", show);
    if (!show) return;
    var count = 0, total = 0;
    var list = $("drop-bag-list");
    list.textContent = "";
    bag.forEach(function (it, i) {
      var f = findSize(it.p, it.s);
      count += it.q; total += it.q * (f.product.price || 0);
      var li = el("li");
      li.appendChild(el("span", null, f.product.name + " · " + it.s + (it.q > 1 ? " × " + it.q : "")));
      var rm = el("button", null, "Remove");
      rm.type = "button";
      rm.setAttribute("aria-label", "Remove " + f.product.name + " size " + it.s);
      rm.addEventListener("click", function () { bag.splice(i, 1); saveBag(); renderBag(); });
      li.appendChild(rm);
      list.appendChild(li);
    });
    $("drop-bag-summary").textContent = "Bag · " + count + (count === 1 ? " piece" : " pieces") + " · " + money(total);
    $("drop-checkout").href = checkoutUrl();
  }

  function addToBag(pid, label) {
    for (var i = 0; i < bag.length; i++) {
      if (bag[i].p === pid && bag[i].s === label) { bag[i].q = Math.min(bag[i].q + 1, 10); saveBag(); renderBag(); return; }
    }
    bag.push({ p: pid, s: label, q: 1 });
    saveBag(); renderBag();
  }

  // ---------- cards ----------
  function isLight(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return true;
    var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (r * 299 + g * 587 + b * 114) / 1000 > 150;
  }

  function card(p, canBuy) {
    var c = el("article", "card drop-card");
    var media = el("div", "card-media");
    if (p.photos && p.photos.length) {
      p.photos.slice(0, 2).forEach(function (src, i) {
        var img = el("img", i === 1 ? "alt" : null);
        img.src = "../" + src; img.alt = i === 0 ? p.name : ""; img.loading = "lazy"; img.decoding = "async";
        media.appendChild(img);
      });
    } else {
      var tile = el("div", "drop-tile" + (isLight(p.swatch) ? " is-light" : ""), "Photos soon");
      if (p.swatch) tile.style.background = p.swatch;
      media.appendChild(tile);
    }
    c.appendChild(media);

    var body = el("div", "card-body");
    body.appendChild(el("h2", "card-title", p.name));
    if (p.series) body.appendChild(el("p", "card-meta", p.series));
    if (p.price != null) {
      var price = el("p", "price");
      price.appendChild(el("span", "price-now", money(p.price)));
      body.appendChild(price);
    }
    if (p.note) body.appendChild(el("p", "drop-note", p.note));

    if (canBuy) {
      var field = el("fieldset", "drop-sizes");
      field.appendChild(el("legend", null, "Size"));
      var chips = el("div", "size-chips");
      p.sizes.forEach(function (s) {
        var lab = el("label", "size-chip");
        var input = el("input");
        input.type = "radio"; input.name = "size-" + p.id; input.value = s.label;
        if (!s.v && !s.url) input.disabled = true;
        lab.appendChild(input);
        lab.appendChild(el("span", null, s.label));
        chips.appendChild(lab);
      });
      field.appendChild(chips);
      body.appendChild(field);

      var direct = p.sizes.every(function (s) { return !s.v; });   // paid by a direct link per size
      var btn = el("button", "btn btn-primary", direct ? "Pre-order" : "Add to bag");
      btn.type = "button";
      var msg = el("p", "card-hint");
      msg.setAttribute("role", "status");
      btn.addEventListener("click", function () {
        var picked = field.querySelector("input:checked");
        if (!picked) { msg.className = "card-hint"; msg.textContent = "Choose a size"; return; }
        var f = findSize(p.id, picked.value);
        if (f.size.v && D.checkoutBase) {
          addToBag(p.id, picked.value);
          msg.className = "drop-added"; msg.textContent = "Added: size " + picked.value;
        } else if (f.size.url) {
          location.href = f.size.url;
        }
      });
      field.addEventListener("change", function () { msg.textContent = ""; });
      body.appendChild(btn);
      body.appendChild(msg);
    }
    c.appendChild(body);
    return c;
  }

  // ---------- the page ----------
  var shown = null;
  function render() {
    var st = stateNow();
    if (st === shown) return;
    shown = st;

    var eyebrow = $("drop-eyebrow"), h1 = $("drop-title"), lede = $("drop-lede");
    var actions = $("drop-actions"), teasers = $("drop-teasers"), shop = $("drop-shop");
    var grid = $("drop-grid"), terms = $("drop-terms"), announce = $("drop-announce");
    var hasOpen = !isNaN(opens), hasClose = !isNaN(closes);
    var shipText = D.shipsBy ? "Orders ship by " + D.shipsBy + "." : "Orders typically ship 2–3 weeks after the drop opens.";
    var NOTE = " · Limited run, no restock planned";

    h1.textContent = title + ".";
    if (shipText) $("drop-ship-line").textContent = shipText;
    grid.textContent = "";
    terms.textContent = "";

    if (st === "teaser" || st === "before") {
      var late = hasOpen && Date.now() >= opens;   // the date has passed but the pieces are not up
      eyebrow.textContent = "Next drop";
      lede.textContent = late || !hasOpen
        ? "Opening soon. Pre-orders stay open for a short time, then close so production can begin."
        : "Pre-orders open " + day(opens) + " at " + time(opens) + "." +
          (hasClose ? " They stay open for 2 weeks and close " + day(closes) + " so production can begin." : " They stay open for 2 weeks.");
      if (hasOpen && !late) announce.textContent = title.replace(/ drop$/i, "") + " · " + day(opens) + ", " + time(opens) + NOTE;
      setCountdown(late ? NaN : opens);
      actions.hidden = false;
      var showPieces = st === "before" && D.showProductsBeforeOpen;
      teasers.hidden = showPieces;
      shop.hidden = !showPieces;
      if (showPieces) {
        terms.hidden = true;
        products.forEach(function (p) { grid.appendChild(card(p, false)); });
      }
    } else if (st === "open") {
      eyebrow.textContent = "Pre-order open";
      lede.textContent = (hasClose ? "Pre-orders close " + day(closes) + " at " + time(closes) + ". " : "") + "After that, these pieces go into production.";
      announce.textContent = "Pre-orders open" + (hasClose ? " · closes " + day(closes) + ", " + time(closes) : "") + NOTE;
      setCountdown(hasClose ? closes : NaN);
      actions.hidden = true;
      teasers.hidden = true;
      shop.hidden = false;
      terms.hidden = false;
      terms.appendChild(el("strong", null, "This is a pre-order. "));
      terms.appendChild(document.createTextNode(
        "Your piece is made after pre-orders close" + (hasClose ? " on " + day(closes) : "") + ". " + shipText +
        " You pay in full today."));
      products.forEach(function (p) { grid.appendChild(card(p, true)); });
    } else {
      eyebrow.textContent = "Pre-orders closed";
      lede.textContent = "This drop is closed and in production. " + shipText;
      announce.textContent = title + " · pre-orders closed";
      setCountdown(NaN);
      actions.hidden = false;
      actions.firstElementChild.textContent = "Hear about the next drop";
      teasers.hidden = true;
      shop.hidden = true;
    }
    renderBag();
  }

  render();
  setInterval(function () { tickCountdown(); render(); }, 1000);
})();

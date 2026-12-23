(function () {
  "use strict";

  var CONFIG = window.MINIMARU_CONFIG || {};
  var MIN = CONFIG.MIN_PICKS || 2;
  var MAX = CONFIG.MAX_PICKS || 4;
  // This round's deadline. After it, nothing can be picked or sent.
  var CLOSE_AT = CONFIG.CREATOR_CLOSE_AT ? new Date(CONFIG.CREATOR_CLOSE_AT).getTime() : NaN;
  function isClosed() { return !isNaN(CLOSE_AT) && Date.now() >= CLOSE_AT; }
  var PRODUCTS = (window.MINIMARU_PRODUCTS || []).filter(function (p) { return !p.hidden; });
  var BY_ID = {};
  PRODUCTS.forEach(function (p) { BY_ID[p.id] = p; });

  // The designs picked so far: { id, size }. Size is "" until chosen on the size screen.
  var picks = [];

  var activeFilter = "All";
  // Grid cards currently on screen, by product id.
  var cards = {};

  // ---------- helpers ----------

  function $(sel, root) { return (root || document).querySelector(sel); }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === false || v == null) return;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k.slice(0, 2) === "on") node.addEventListener(k.slice(2), v);
      else if (v === true) node.setAttribute(k, "");
      else node.setAttribute(k, v);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  function available(p) {
    return p.sizes.filter(function (s) { return p.soldOut.indexOf(s) === -1; });
  }
  function isOneSize(p) { return p.sizes.length === 1; }
  // Every photo on this page is shown small, so it uses the 600px copy in assets/products/sm/.
  function imgSrc(p, n) { return "assets/products/sm/" + p.id + "-" + n + ".webp"; }
  // If a small copy is missing, fall back to the full-size photo.
  document.addEventListener("error", function (e) {
    var t = e.target;
    if (t && t.tagName === "IMG" && t.src.indexOf("/products/sm/") !== -1) t.src = t.src.replace("/products/sm/", "/products/");
  }, true);
  var CAN_HOVER = !!(window.matchMedia && window.matchMedia("(hover: hover)").matches);

  function completePicks() {
    return picks.filter(function (k) { return k.id && k.size; });
  }
  function pickIndex(id) {
    for (var i = 0; i < picks.length; i++) if (picks[i].id === id) return i;
    return -1;
  }

  // ---------- picks state ----------

  function togglePick(p) {
    if (isClosed()) return;
    var i = pickIndex(p.id);
    if (i !== -1) picks.splice(i, 1);
    else if (picks.length < MAX) picks.push({ id: p.id, size: isOneSize(p) ? p.sizes[0] : "" });
  }

  function removePick(id) {
    var i = pickIndex(id);
    if (i !== -1) picks.splice(i, 1);
  }

  function render() {
    syncGrid();
    renderSizes();
    renderRows();
    renderCounts();
  }

  // ---------- screen 1: tap designs ----------

  function categories() {
    var seen = [];
    PRODUCTS.forEach(function (p) { if (seen.indexOf(p.category) === -1) seen.push(p.category); });
    return seen;
  }

  function renderFilters() {
    var box = $("#filters");
    box.textContent = "";
    ["All"].concat(categories()).forEach(function (c) {
      box.appendChild(el("button", {
        type: "button",
        class: "chip" + (c === activeFilter ? " is-active" : ""),
        "aria-pressed": c === activeFilter ? "true" : "false",
        text: c,
        onclick: function () { activeFilter = c; renderFilters(); renderGrid(); }
      }));
    });
  }

  function renderGrid() {
    var grid = $("#product-grid");
    grid.textContent = "";
    cards = {};

    PRODUCTS.forEach(function (p) {
      if (activeFilter !== "All" && p.category !== activeFilter) return;
      var gone = available(p).length === 0;
      var badge = el("span", { class: "badge badge-picked", text: "✓ Added", hidden: true });

      var card = el("button", {
        type: "button",
        class: "card card-tap" + (gone ? " is-gone" : ""),
        onclick: function () { togglePick(p); render(); }
      }, [
        el("span", { class: "card-media" }, [
          el("img", { src: imgSrc(p, 1), alt: "", loading: "lazy", decoding: "async", width: "600", height: "750" }),
          gone ? el("span", { class: "badge", text: "Sold out" }) : null,
          badge
        ]),
        el("span", { class: "card-body" }, [
          el("span", { class: "card-title", text: p.name }),
          el("span", { class: "card-meta", text: sizeSummary(p) })
        ])
      ]);

      // Second photo shows on mouse hover, so it is only fetched on devices that can hover.
      if (p.images > 1 && CAN_HOVER) {
        card.addEventListener("pointerenter", function () {
          var media = $(".card-media", card);
          if ($("img.alt", media)) return;
          media.insertBefore(el("img", { class: "alt", src: imgSrc(p, 2), alt: "", decoding: "async" }), media.children[1]);
        });
      }
      cards[p.id] = { card: card, badge: badge, gone: gone };
      grid.appendChild(card);
    });
    syncGrid();
  }

  // Update which cards look picked / can be tapped, without redrawing the photos.
  function syncGrid() {
    var full = picks.length >= MAX;
    Object.keys(cards).forEach(function (id) {
      var c = cards[id];
      var picked = pickIndex(id) !== -1;
      c.card.classList.toggle("is-picked", picked);
      c.card.setAttribute("aria-pressed", picked ? "true" : "false");
      c.card.disabled = c.gone || (!picked && full);
      c.badge.hidden = !picked;
    });
  }

  function sizeSummary(p) {
    if (isOneSize(p)) return available(p).length ? "One size" : "Sold out";
    var avail = available(p);
    if (avail.length === p.sizes.length) return p.sizes[0] + "–" + p.sizes[p.sizes.length - 1];
    if (avail.length === 0) return "Sold out";
    return "Sizes: " + avail.join(", ");
  }

  // ---------- screen 2: a size for each picked design ----------

  function listWords(items) {
    if (items.length < 2) return items.join("");
    return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
  }

  function renderSizes() {
    var box = $("#size-rows");
    box.textContent = "";

    picks.forEach(function (pick) {
      var p = BY_ID[pick.id];
      var main = [el("strong", { text: p.name })];

      if (isOneSize(p)) {
        main.push(el("p", { class: "size-note", text: "One size, nothing to choose." }));
      } else {
        var chips = el("div", { class: "size-chips", role: "radiogroup", "aria-label": "Size for " + p.name });
        p.sizes.forEach(function (s) {
          var out = p.soldOut.indexOf(s) !== -1;
          var input = el("input", {
            type: "radio", name: "size-" + p.id, value: s, disabled: out,
            "aria-label": out ? s + ", out of this size" : s,
            onchange: function () {
              pick.size = s; setError($("#sizes-error"), "");
              var row = this.closest(".size-row"); if (row) row.classList.remove("is-missing");
              renderRows(); renderCounts();
            }
          });
          if (!out && pick.size === s) input.checked = true;
          chips.appendChild(el("label", { class: "size-chip", title: out ? "Out of this size" : null }, [input, el("span", { text: s })]));
        });
        main.push(chips);
        var outs = p.sizes.filter(function (s) { return p.soldOut.indexOf(s) !== -1; });
        if (outs.length) main.push(el("p", { class: "size-note", text: "Out of " + listWords(outs) + "." }));
      }

      box.appendChild(el("div", { class: "size-row", "data-id": p.id }, [
        el("div", { class: "size-thumb" }, [el("img", { src: imgSrc(p, 1), alt: "", width: "64", height: "80" })]),
        el("div", { class: "size-row-main" }, main)
      ]));
    });
  }

  function sizesNext() {
    var missing = picks.filter(function (k) { return !k.size; })[0];
    if (missing) {
      setError($("#sizes-error"), "Choose a size for " + BY_ID[missing.id].name + ".");
      var row = $('.size-row[data-id="' + missing.id + '"]');
      [].forEach.call(document.querySelectorAll(".size-row.is-missing"), function (r) { r.classList.remove("is-missing"); });
      if (row) {
        row.classList.add("is-missing");
        var first = row.querySelector("input:not(:disabled)");
        if (first) first.focus({ preventScroll: true });
        row.scrollIntoView({ block: "center" });
      }
      return;
    }
    location.hash = "apply";
  }

  // ---------- screen 3: picks summary ----------

  function renderRows() {
    var box = $("#pick-rows");
    box.textContent = "";
    completePicks().forEach(function (pick) {
      var p = BY_ID[pick.id];
      box.appendChild(el("div", { class: "pick-summary" }, [
        el("div", { class: "pick-thumb" }, [el("img", { src: imgSrc(p, 1), alt: "", width: "56", height: "70" })]),
        el("div", { class: "pick-summary-text" }, [
          el("strong", { text: p.name }),
          el("span", { class: "muted", text: isOneSize(p) ? "One size" : "Size " + pick.size })
        ]),
        el("button", {
          type: "button", class: "icon-btn", "aria-label": "Remove " + p.name, title: "Remove", text: "×",
          onclick: function () { removePick(p.id); render(); applyStep(); }
        })
      ]));
    });
  }

  function renderCounts() {
    var n = picks.length;
    $("#picks-count").textContent = "(" + completePicks().length + ")";
    $("#design-count").textContent = PRODUCTS.length + " designs";

    var text;
    if (n === 0) text = "Tap up to " + MAX + " designs";
    else if (n < MIN) text = n + " added · choose at least " + MIN;
    else text = n + " of " + MAX + " added";
    $("#pickbar-text").textContent = text;
    $("#pickbar-cta").disabled = n < MIN;
    if (completePicks().length >= MIN) setError($("#picks-error"), "");
  }

  // ---------- three screens: 1 = designs, 2 = sizes, 3 = application ----------

  function currentStep() {
    if (!$("#success").hidden) return 3;
    if (isClosed()) return 1;
    var h = location.hash;
    if (picks.length < MIN || (h !== "#sizes" && h !== "#apply")) return 1;
    var sized = picks.every(function (k) { return k.size; });
    return h === "#apply" && sized ? 3 : 2;
  }
  function applyStep(moved) {
    var step = currentStep();
    var want = step === 3 ? "#apply" : step === 2 ? "#sizes" : "";
    if (location.hash !== want && (want || location.hash === "#sizes" || location.hash === "#apply")) {
      history.replaceState(null, "", location.pathname + location.search + want);
    }
    $("#screen-pick").hidden = step !== 1;
    $("#sizes").hidden = step !== 2;
    $("#apply").hidden = step !== 3;
    $("#pickbar").hidden = step !== 1 || isClosed();
    document.body.classList.toggle("has-pickbar", step === 1 && !isClosed());
    if (moved) {
      window.scrollTo(0, 0);
      if (step === 2) $("#sizes-title").focus({ preventScroll: true });
      if (step === 3) $("#apply-title").focus({ preventScroll: true });
    }
  }
  function updatePickbar() { applyStep(); }

  // ---------- validation + submit ----------

  function setError(node, msg) {
    if (!node) return;
    node.textContent = msg || "";
    node.hidden = !msg;
  }

  function fieldError(name, msg) {
    setError($('.error[data-for="' + name + '"]'), msg);
    var input = $('[name="' + name + '"]');
    if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
  }

  function normalizeLink(raw) {
    var v = (raw || "").trim();
    if (!v) return "";
    if (v.charAt(0) === "@") return ""; // a bare handle is not a link
    if (/\s/.test(v)) return "";       // a sentence is not a link
    if (!/^https?:\/\//i.test(v)) v = "https://" + v;
    try {
      var u = new URL(v);
      if (u.username || u.password) return ""; // an email address is not a link
      if (u.hostname.indexOf(".") === -1) return "";
      return u.href;
    } catch (e) { return ""; }
  }

  function validate(form) {
    var data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      location: form.location.value.trim(),
      about: form.about.value.trim(),
      make: form.make.value.trim(),
      link: normalizeLink(form.link.value),
      website: form.website.value,
      videos: form.videos && form.videos.checked ? "Yes" : ""
    };
    var firstBad = null;
    function bad(name, msg) { fieldError(name, msg); if (!firstBad) firstBad = $('[name="' + name + '"]'); }

    ["name", "email", "location", "about", "make", "link", "videos"].forEach(function (n) { fieldError(n, ""); });

    // Picks
    var picksError = "";
    var n = completePicks().length;
    if (n < MIN) picksError = "Choose at least " + MIN + (MIN === 1 ? " design" : " designs") + " (you have " + n + ").";
    else if (n > MAX) picksError = "Choose no more than " + MAX + " designs.";
    setError($("#picks-error"), picksError);
    if (picksError) firstBad = $("#change-picks");

    if (!data.name) bad("name", "Add your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) bad("email", "Enter a valid email so we can reply.");
    if (!data.location) bad("location", "Tell us roughly where you're based.");
    if (data.about.length < 3) bad("about", "Tell us a little about what you're into.");
    if (data.make.length < 3) bad("make", "Tell us what kind of videos you'd make.");
    if (!data.link) bad("link", "Paste a full link, like https://instagram.com/yourname.");
    if (!data.videos) bad("videos", "Tick this box to apply: the program is 3 videos wearing the pieces.");

    if (firstBad) { firstBad.focus(); return null; }

    data.picks = completePicks().map(function (k) {
      return { id: k.id, name: BY_ID[k.id].name, size: k.size };
    });
    return data;
  }

  function submit(e) {
    e.preventDefault();
    var form = e.target;
    var formError = $("#form-error");
    setError(formError, "");

    var data = validate(form);
    if (!data) return;

    if (isClosed()) {
      setError(formError, "Applications for this round are closed. Apply again for the next drop.");
      return;
    }

    if (!CONFIG.SHEET_ENDPOINT) {
      setError(formError, "Applications aren't switched on yet. Check back soon, or message us on Instagram.");
      return;
    }

    var btn = $("#submit-btn");
    btn.disabled = true;
    btn.textContent = "Sending…";

    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 25000);

    // text/plain keeps this a "simple" request, which Google Apps Script accepts
    // from any site without a preflight.
    fetch(CONFIG.SHEET_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data),
      redirect: "follow",
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (out) {
        if (!out || !out.ok) throw new Error((out && out.error) || "Not saved");
        showSuccess(data);
      })
      .catch(function () {
        setError(formError, "That didn't go through. Check your connection and try again. If it keeps failing, message us on Instagram.");
        btn.disabled = false;
        btn.textContent = "Submit";
      })
      .then(function () { clearTimeout(timer); });
  }

  function showSuccess(data) {
    $("#apply-form").hidden = true;
    // Nothing left to go back to: hide the back button and the "Step 3" heading.
    $("#change-picks").hidden = true;
    var head = document.querySelector("#apply .section-head"); if (head) head.hidden = true;
    $("#success-name").textContent = data.name.split(" ")[0];
    $("#success-email").textContent = data.email;
    var list = $("#success-picks");
    list.textContent = "";
    data.picks.forEach(function (k) {
      list.appendChild(el("li", { text: k.name + " · " + k.size }));
    });
    var box = $("#success");
    box.hidden = false;
    updatePickbar();
    box.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  // ---------- share link ----------

  var copyTimer = null;

  function legacyCopy(text) {
    var box = document.createElement("textarea");
    box.value = text;
    box.setAttribute("readonly", "");
    box.style.position = "fixed";
    box.style.opacity = "0";
    document.body.appendChild(box);
    box.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(box);
    return ok;
  }

  function copyShareLink() {
    var btn = $("#copy-link");
    var label = $("#copy-link-text");
    var url = btn.getAttribute("data-url");
    var idle = btn.getAttribute("data-idle") || label.textContent;
    btn.setAttribute("data-idle", idle);

    function done(ok) {
      // If the browser won't copy, show the address so it can be copied by hand.
      label.textContent = ok ? "Link copied" : url.replace("https://www.", "");
      btn.classList.toggle("is-done", ok);
      clearTimeout(copyTimer);
      if (ok) copyTimer = setTimeout(function () {
        label.textContent = idle;
        btn.classList.remove("is-done");
      }, 2200);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(legacyCopy(url)); });
    } else {
      done(legacyCopy(url));
    }
  }

  // ---------- this round: countdown, then freeze ----------
  // Counts down to CREATOR_CLOSE_AT. When it reaches zero the page switches to "closed": no picking, no sending.

  function two(n) { return n < 10 ? "0" + n : String(n); }
  function initRound() {
    var box = $("#round-countdown");
    if (isNaN(CLOSE_AT) || !box) return;
    var parts = ["days", "hrs", "min", "sec"].map(function (label) {
      var b = el("b", { text: "0" }), t = document.createTextNode(" " + label);
      box.appendChild(el("span", { class: "cd-unit" }, [b, t]));
      return { b: b, t: t };
    });
    var timer = null;
    function tick() {
      var ms = CLOSE_AT - Date.now();
      if (ms <= 0) { closeRound(); if (timer) clearInterval(timer); return; }
      var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
      parts[0].b.textContent = String(d); parts[0].t.nodeValue = d === 1 ? " day" : " days";
      parts[1].b.textContent = two(h); parts[2].b.textContent = two(m); parts[3].b.textContent = two(s);
      box.hidden = false;
    }
    tick();
    if (!isClosed()) timer = setInterval(tick, 1000);
  }
  function closeRound() {
    document.body.classList.add("is-closed");
    $("#round-countdown").hidden = true;
    $("#round-eyebrow").textContent = "Applications are closed";
    $("#round-eyebrow").hidden = false;
    $("#round-text").textContent = "Applications are closed for now. We'll open more spots soon.";
    $("#creator-announce").textContent = "Creator program · this round is closed";
    var lede = document.querySelector("#screen-pick .lede");
    if (lede) lede.textContent = "Applications for this round are closed. Have a look at the designs, and apply again for the next drop.";
    picks = [];
    render();
    applyStep();
  }

  // ---------- monthly batches ----------
  // The date of the next replies is written in creators.html. Once CREATOR_BATCH_AT has passed, hide the wording
  // that names it and show the wording that doesn't, so the page never points at a date that's gone.
  function initBatch() {
    var at = CONFIG.CREATOR_BATCH_AT ? new Date(CONFIG.CREATOR_BATCH_AT).getTime() : NaN;
    var past = isNaN(at) || Date.now() >= at;
    Array.prototype.forEach.call(document.querySelectorAll(".batch-dated"), function (n) { n.hidden = past; });
    Array.prototype.forEach.call(document.querySelectorAll(".batch-undated"), function (n) { n.hidden = !past; });
  }

  // ---------- init ----------

  function init() {
    if (CONFIG.INSTAGRAM_URL) $("#ig-link-footer").href = CONFIG.INSTAGRAM_URL;
    $("#year").textContent = String(new Date().getFullYear());

    renderFilters();
    renderGrid();
    render();
    applyStep();

    $("#pickbar-cta").addEventListener("click", function () {
      if (picks.length >= MIN) location.hash = "sizes";
    });
    $("#back-to-designs").addEventListener("click", function () { location.hash = "designs"; });
    $("#sizes-next").addEventListener("click", sizesNext);
    $("#change-picks").addEventListener("click", function () { location.hash = "sizes"; });
    window.addEventListener("hashchange", function () { applyStep(true); });

    $("#apply-form").addEventListener("submit", submit);
    $("#copy-link").addEventListener("click", copyShareLink);
    initBatch();
    initRound();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

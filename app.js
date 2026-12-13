(() => {
  const { SITE, CATEGORIES, GALLERY, DAD_QUOTES } = window;
  const $ = (id) => document.getElementById(id);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ---------- static wiring ---------- */
  ["brandPfp", "heroPfp", "dockPfp"].forEach((id) => ($(id).src = SITE.pfp));
  $("caCode").textContent = SITE.ca;
  ["linkX", "footX"].forEach((id) => ($(id).href = SITE.x));
  ["linkTiktok", "footTiktok"].forEach((id) => ($(id).href = SITE.tiktok));
  $("linkBuy").href = "https://pump.fun/coin/" + SITE.ca;
  $("linkChart").href = "https://dexscreener.com/solana/" + SITE.ca;
  $("submitLink").href =
    "https://x.com/intent/post?text=" + encodeURIComponent("@thumbsupdotfun here's my thumbs up 👍");

  const words = ["dad approved", "👍", "lock in", "👍", "ok", "👍", "sounds good", "👍", "your dad's favorite coin", "👍", "mood.", "👍"];
  const marquee = $("marquee");
  for (let i = 0; i < 2; i++) {
    words.forEach((w) => {
      const s = document.createElement("span");
      s.textContent = w;
      marquee.appendChild(s);
    });
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-on"), 2200);
  }

  /* ---------- copy CA ---------- */
  $("caCopy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(SITE.ca);
    } catch {
      const r = document.createRange();
      r.selectNodeContents($("caCode"));
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
      document.execCommand("copy");
      sel.removeAllRanges();
    }
    toast("CA copied 👍");
  });

  /* ---------- likes ---------- */
  let likes = Number(localStorage.getItem("thumbs") || 0);
  const renderLikes = () => ($("likeCount").textContent = likes.toLocaleString("en-US"));
  renderLikes();

  function giveThumb(x, y) {
    likes++;
    localStorage.setItem("thumbs", likes);
    renderLikes();
    for (let i = 0; i < 5; i++) {
      const f = document.createElement("span");
      f.className = "fly";
      f.textContent = "👍";
      f.style.left = x - 15 + "px";
      f.style.top = y - 20 + "px";
      f.style.setProperty("--dx", Math.round(Math.random() * 160 - 80) + "px");
      f.style.setProperty("--rot", Math.round(Math.random() * 80 - 40) + "deg");
      f.style.animationDelay = i * 60 + "ms";
      document.body.appendChild(f);
      f.addEventListener("animationend", () => f.remove());
    }
    newQuote();
  }
  const thumbFrom = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    giveThumb(e.clientX || r.left + r.width / 2, e.clientY || r.top);
  };
  $("likeBtn").addEventListener("click", thumbFrom);
  document.querySelectorAll("[data-vote]").forEach((b) => b.addEventListener("click", thumbFrom));

  /* ---------- dad quotes + clock ---------- */
  function newQuote() {
    const q = pick(DAD_QUOTES);
    $("dockQuote").textContent = q;
    $("heroQuote").textContent = q;
  }
  setInterval(newQuote, 6000);

  function tick() {
    const d = new Date();
    $("clock").textContent = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    $("date").textContent = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  }
  tick();
  setInterval(tick, 10000);

  /* ---------- gallery ---------- */
  const state = { tab: "pfps", cat: "all", q: "" };
  let visible = [];

  function filtered(cat = state.cat) {
    const q = state.q.trim().toLowerCase();
    return GALLERY.filter(
      (g) =>
        g.tab === state.tab &&
        (cat === "all" || g.cat === cat) &&
        (!q || g.title.toLowerCase().includes(q) || g.cat.includes(q))
    );
  }

  function renderChips() {
    const chips = $("chips");
    chips.replaceChildren();
    CATEGORIES.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (c.id === state.cat ? " is-on" : "");
      const n = document.createElement("small");
      n.textContent = filtered(c.id).length;
      b.append(c.emoji + " " + c.label, n);
      b.addEventListener("click", () => {
        state.cat = c.id;
        renderGallery();
      });
      chips.appendChild(b);
    });
  }

  function renderGallery() {
    renderChips();
    visible = filtered();
    const grid = $("grid");
    grid.replaceChildren();
    visible.forEach((g, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tile";
      const img = document.createElement("img");
      img.loading = "lazy";
      img.src = g.src;
      img.alt = g.title;
      const cap = document.createElement("span");
      cap.className = "tile-cap";
      cap.textContent = g.title;
      b.append(img, cap);
      b.addEventListener("click", () => openLightbox(i));
      grid.appendChild(b);
    });
    $("empty").hidden = visible.length > 0;
    $("gridCount").textContent = visible.length + (visible.length === 1 ? " picture" : " pictures");
    $("panelTitle").textContent = state.tab === "pfps" ? "PFP channel" : "Meme channel";
  }

  document.querySelectorAll(".tab").forEach((t) =>
    t.addEventListener("click", () => setTab(t.dataset.tab))
  );
  function setTab(tab) {
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("is-on", t.dataset.tab === tab));
    const isMaker = tab === "maker";
    $("makerPanel").hidden = !isMaker;
    $("galleryPanel").hidden = isMaker;
    if (isMaker) {
      initMaker();
    } else {
      state.tab = tab;
      state.cat = "all";
      renderGallery();
    }
  }

  $("search").addEventListener("input", (e) => {
    state.q = e.target.value;
    renderGallery();
  });

  $("randomBtn").addEventListener("click", () => {
    if (!visible.length) return;
    const tile = $("grid").children[Math.floor(Math.random() * visible.length)];
    tile.scrollIntoView({ block: "center", behavior: "smooth" });
    tile.classList.remove("flash");
    void tile.offsetWidth;
    tile.classList.add("flash");
  });

  /* ---------- lightbox ---------- */
  let lbIndex = 0;
  function openLightbox(i) {
    lbIndex = (i + visible.length) % visible.length;
    const g = visible[lbIndex];
    $("lbImg").src = g.src;
    $("lbImg").alt = g.title;
    $("lbTitle").textContent = g.title;
    $("lightbox").hidden = false;
  }
  const closeLightbox = () => ($("lightbox").hidden = true);
  $("lbClose").addEventListener("click", closeLightbox);
  $("lightbox").addEventListener("click", (e) => e.target === e.currentTarget && closeLightbox());
  $("lbPrev").addEventListener("click", () => openLightbox(lbIndex - 1));
  $("lbNext").addEventListener("click", () => openLightbox(lbIndex + 1));
  document.addEventListener("keydown", (e) => {
    if ($("lightbox").hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightbox(lbIndex - 1);
    if (e.key === "ArrowRight") openLightbox(lbIndex + 1);
  });

  function saveBlob(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  $("lbDownload").addEventListener("click", async () => {
    const g = visible[lbIndex];
    try {
      const res = await fetch(g.src);
      if (!res.ok) throw new Error(res.status);
      saveBlob(await res.blob(), "thumbsup-" + (lbIndex + 1) + ".jpg");
      toast("Saved 👍");
    } catch {
      window.open(g.src, "_blank", "noopener");
    }
  });

  $("lbMaker").addEventListener("click", () => {
    const src = visible[lbIndex].src;
    closeLightbox();
    setTab("maker");
    loadBg(src);
    $("channels").scrollIntoView({ behavior: "smooth" });
  });

  /* ---------- PFP maker ---------- */
  const canvas = $("canvas");
  const ctx = canvas.getContext("2d");
  const SIZE = canvas.width;
  const maker = { bg: null, zoom: 1, ox: 0, oy: 0, stickers: [], sel: -1, ready: false };

  const STICKERS = [
    { kind: "emoji", text: "👍" }, { kind: "emoji", text: "⭐" },
    { kind: "emoji", text: "🕶️" }, { kind: "emoji", text: "🧢" },
    { kind: "emoji", text: "👑" }, { kind: "emoji", text: "🔥" },
    { kind: "emoji", text: "💙" }, { kind: "emoji", text: "🔒" },
    { kind: "stamp", text: "DAD APPROVED" }, { kind: "stamp", text: "LOCK IN" },
    { kind: "stamp", text: "OK 👍" }, { kind: "stamp", text: "MOOD." },
  ];

  function initMaker() {
    if (maker.ready) return;
    maker.ready = true;
    const box = $("stickers");
    STICKERS.forEach((s) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sticker" + (s.kind === "stamp" ? " is-stamp" : "");
      b.textContent = s.text;
      b.addEventListener("click", () => addSticker(s));
      box.appendChild(b);
    });
    loadBg(SITE.pfp, () => {
      if (!maker.stickers.length) addSticker(STICKERS[8], SIZE * 0.7, SIZE * 0.82);
    });
    draw();
  }

  function loadBg(src, done) {
    const img = new Image();
    if (!src.startsWith("blob:")) img.crossOrigin = "anonymous";
    img.onload = () => {
      maker.bg = img;
      maker.zoom = 1;
      maker.ox = maker.oy = 0;
      $("zoom").value = 1;
      draw();
      done && done();
    };
    img.onerror = () => toast("Couldn't load that picture");
    img.src = src;
  }

  function addSticker(s, x = SIZE / 2, y = SIZE / 2) {
    maker.stickers.push({
      ...s, x, y,
      size: s.kind === "stamp" ? 300 : 260,
      rot: s.kind === "stamp" ? -12 : 0,
    });
    select(maker.stickers.length - 1);
  }

  function select(i) {
    maker.sel = i;
    const s = maker.stickers[i];
    if (s) {
      $("stSize").value = s.size;
      $("stRot").value = s.rot;
    }
    draw();
  }

  // half-width / half-height of a sticker's box, in canvas px
  function extent(s) {
    if (s.kind === "emoji") return [s.size * 0.55, s.size * 0.55];
    const fs = s.size * 0.24;
    ctx.font = `800 ${fs}px "Bricolage Grotesque", sans-serif`;
    return [ctx.measureText(s.text).width / 2 + fs * 0.6, fs * 0.95];
  }

  function clampBg() {
    if (!maker.bg) return;
    const base = Math.max(SIZE / maker.bg.width, SIZE / maker.bg.height) * maker.zoom;
    const mx = (maker.bg.width * base - SIZE) / 2;
    const my = (maker.bg.height * base - SIZE) / 2;
    maker.ox = Math.max(-mx, Math.min(mx, maker.ox));
    maker.oy = Math.max(-my, Math.min(my, maker.oy));
  }

  function draw(forExport = false) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#ffe9bd";
    ctx.fillRect(0, 0, SIZE, SIZE);
    if (maker.bg) {
      clampBg();
      const k = Math.max(SIZE / maker.bg.width, SIZE / maker.bg.height) * maker.zoom;
      const w = maker.bg.width * k, h = maker.bg.height * k;
      ctx.drawImage(maker.bg, (SIZE - w) / 2 + maker.ox, (SIZE - h) / 2 + maker.oy, w, h);
    }
    maker.stickers.forEach((s, i) => {
      const [hw, hh] = extent(s);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate((s.rot * Math.PI) / 180);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (s.kind === "emoji") {
        ctx.font = `${s.size}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
        ctx.fillText(s.text, 0, s.size * 0.06);
      } else {
        const fs = s.size * 0.24;
        const lw = Math.max(3, fs * 0.09);
        ctx.fillStyle = "rgba(255,253,247,.86)";
        roundRect(-hw, -hh, hw * 2, hh * 2, fs * 0.3);
        ctx.fill();
        ctx.strokeStyle = "#e5484d";
        ctx.lineWidth = lw;
        ctx.stroke();
        roundRect(-hw + lw * 2, -hh + lw * 2, hw * 2 - lw * 4, hh * 2 - lw * 4, fs * 0.18);
        ctx.lineWidth = lw * 0.5;
        ctx.stroke();
        ctx.fillStyle = "#e5484d";
        ctx.font = `800 ${fs}px "Bricolage Grotesque", sans-serif`;
        ctx.fillText(s.text, 0, fs * 0.05);
      }
      if (!forExport && i === maker.sel) {
        ctx.setLineDash([14, 10]);
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#2f6bff";
        ctx.strokeRect(-hw - 8, -hh - 8, hw * 2 + 16, hh * 2 + 16);
      }
      ctx.restore();
    });
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function hit(px, py) {
    for (let i = maker.stickers.length - 1; i >= 0; i--) {
      const s = maker.stickers[i];
      const a = (-s.rot * Math.PI) / 180;
      const dx = px - s.x, dy = py - s.y;
      const lx = dx * Math.cos(a) - dy * Math.sin(a);
      const ly = dx * Math.sin(a) + dy * Math.cos(a);
      const [hw, hh] = extent(s);
      if (Math.abs(lx) <= hw && Math.abs(ly) <= hh) return i;
    }
    return -1;
  }

  let drag = null;
  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    const k = SIZE / r.width;
    return [(e.clientX - r.left) * k, (e.clientY - r.top) * k];
  };
  canvas.addEventListener("pointerdown", (e) => {
    const [x, y] = toCanvas(e);
    const i = hit(x, y);
    select(i);
    drag = { i, x, y };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const [x, y] = toCanvas(e);
    const dx = x - drag.x, dy = y - drag.y;
    drag.x = x;
    drag.y = y;
    if (drag.i >= 0) {
      const s = maker.stickers[drag.i];
      s.x = Math.max(0, Math.min(SIZE, s.x + dx));
      s.y = Math.max(0, Math.min(SIZE, s.y + dy));
    } else {
      maker.ox += dx;
      maker.oy += dy;
    }
    draw();
  });
  ["pointerup", "pointercancel"].forEach((ev) => canvas.addEventListener(ev, () => (drag = null)));

  $("zoom").addEventListener("input", (e) => {
    maker.zoom = Number(e.target.value);
    draw();
  });
  $("stSize").addEventListener("input", (e) => {
    const s = maker.stickers[maker.sel];
    if (s) { s.size = Number(e.target.value); draw(); }
  });
  $("stRot").addEventListener("input", (e) => {
    const s = maker.stickers[maker.sel];
    if (s) { s.rot = Number(e.target.value); draw(); }
  });
  $("stDelete").addEventListener("click", () => {
    if (maker.sel < 0) return toast("Tap a sticker first");
    maker.stickers.splice(maker.sel, 1);
    select(-1);
  });
  $("stClear").addEventListener("click", () => {
    maker.stickers = [];
    select(-1);
  });
  $("useCat").addEventListener("click", () => loadBg(SITE.pfp));
  $("file").addEventListener("change", (e) => {
    const f = e.target.files[0];
    if (f) loadBg(URL.createObjectURL(f));
    e.target.value = "";
  });
  $("download").addEventListener("click", () => {
    draw(true);
    try {
      canvas.toBlob((blob) => {
        draw();
        if (!blob) return toast("Couldn't export — try another picture");
        saveBlob(blob, "thumbsup-pfp.png");
        toast("PFP saved 👍");
      }, "image/png");
    } catch {
      draw();
      toast("Couldn't export — upload the picture instead");
    }
  });
  document.fonts && document.fonts.ready.then(() => maker.ready && draw());

  renderGallery();
})();

(() => {
  const { SITE, CATEGORIES, GALLERY, DAD_QUOTES } = window;
  const $ = (id) => document.getElementById(id);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- static wiring ---------- */
  $("brandPfp").src = $("dockPfp").src = SITE.pfp;
  $("caCode").textContent = SITE.ca;
  $("linkX").href = SITE.x;
  $("linkTiktok").href = SITE.tiktok;
  $("linkBuy").href = "https://pump.fun/coin/" + SITE.ca;
  $("linkChart").href = "https://dexscreener.com/solana/" + SITE.ca;

  let toastTimer;
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-on"), 2000);
  }

  $("caCopy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(SITE.ca);
      toast("Copied 👍");
    } catch {
      toast("Couldn't copy — select it by hand");
    }
  });

  /* ---------- dock: greeting, clock, likes ---------- */
  const hour = new Date().getHours();
  const greeting = (hour < 5 ? "up late" : hour < 12 ? "good morning" : hour < 18 ? "good afternoon" : "good evening") + " 👍";
  $("dockQuote").textContent = greeting;
  setInterval(() => ($("dockQuote").textContent = pick(DAD_QUOTES)), 7000);

  function tick() {
    const d = new Date();
    $("clock").textContent = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    $("date").textContent = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  }
  tick();
  setInterval(tick, 10000);

  let likes = Number(localStorage.getItem("thumbs") || 0);
  $("likeCount").textContent = likes;
  $("likeBtn").addEventListener("click", (e) => {
    $("likeCount").textContent = ++likes;
    localStorage.setItem("thumbs", likes);
    $("dockQuote").textContent = pick(DAD_QUOTES);
    if (calm) return;
    const r = e.currentTarget.getBoundingClientRect();
    for (let i = 0; i < 4; i++) {
      const f = document.createElement("span");
      f.className = "fly";
      f.textContent = "👍";
      f.style.left = r.left + 8 + "px";
      f.style.top = r.top - 6 + "px";
      f.style.setProperty("--dx", Math.round(Math.random() * 120 - 80) + "px");
      f.style.setProperty("--rot", Math.round(Math.random() * 70 - 35) + "deg");
      f.style.animationDelay = i * 70 + "ms";
      document.body.appendChild(f);
      f.addEventListener("animationend", () => f.remove());
    }
  });

  /* ---------- channels + grid ---------- */
  const state = { tab: "pfps", cat: "all", q: "" };
  let visible = [];
  const tabName = () => (state.tab === "pfps" ? "PFPs" : "Memes");
  const inTab = () => GALLERY.filter((g) => g.tab === state.tab);
  const count = (n) => n + (n === 1 ? " picture" : " pictures");

  function renderChannels() {
    const all = inTab();
    const list = [{ id: "all", label: "All " + tabName(), items: all }].concat(
      CATEGORIES.map((c) => ({ ...c, items: all.filter((g) => g.cat === c.id) })).filter((c) => c.items.length)
    );
    const box = $("channels");
    box.replaceChildren();
    list.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "channel" + (c.id === state.cat ? " is-on" : "");
      const img = document.createElement("img");
      img.src = c.items[0] ? c.items[0].src : SITE.pfp;
      img.alt = "";
      const text = document.createElement("span");
      const name = document.createElement("b");
      name.textContent = c.label;
      const sub = document.createElement("small");
      sub.textContent = count(c.items.length);
      text.append(name, sub);
      b.append(img, text);
      b.addEventListener("click", () => {
        state.cat = c.id;
        render();
      });
      box.appendChild(b);
    });
  }

  function render() {
    renderChannels();
    const q = state.q.trim().toLowerCase();
    visible = inTab().filter(
      (g) => (state.cat === "all" || g.cat === state.cat) && (!q || g.title.toLowerCase().includes(q) || g.cat.includes(q))
    );
    const grid = $("grid");
    grid.replaceChildren();
    visible.forEach((g, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tile";
      b.style.animationDelay = i * 40 + "ms";
      const img = document.createElement("img");
      img.loading = "lazy";
      img.src = g.src;
      img.alt = g.title;
      b.appendChild(img);
      b.addEventListener("click", () => openLightbox(i));
      grid.appendChild(b);
    });
    const cat = CATEGORIES.find((c) => c.id === state.cat);
    $("gridTitle").textContent = cat ? cat.label : "All " + tabName();
    $("gridCount").textContent = count(visible.length);
    $("empty").hidden = visible.length > 0;
  }

  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => setTab(t.dataset.tab)));
  function setTab(tab) {
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("is-on", t.dataset.tab === tab));
    const isMaker = tab === "maker";
    $("makerView").hidden = !isMaker;
    $("galleryView").hidden = isMaker;
    if (isMaker) return draw();
    state.tab = tab;
    state.cat = "all";
    render();
  }

  $("search").addEventListener("input", (e) => {
    state.q = e.target.value;
    render();
  });
  $("randomBtn").addEventListener("click", () => {
    if (!visible.length) return;
    const tile = pick([...$("grid").children]);
    tile.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    tile.classList.add("flash");
    setTimeout(() => tile.classList.remove("flash"), 1100);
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
      saveBlob(await res.blob(), g.src.split("/").pop());
      toast("Saved 👍");
    } catch {
      window.open(g.src, "_blank", "noopener");
    }
  });
  $("lbMaker").addEventListener("click", () => {
    loadBg(visible[lbIndex].src);
    closeLightbox();
    setTab("maker");
  });

  /* ---------- pfp maker ---------- */
  const canvas = $("canvas");
  const ctx = canvas.getContext("2d");
  const SIZE = canvas.width;
  const maker = { bg: null, zoom: 1, ox: 0, oy: 0, stickers: [], sel: -1 };
  const STICKERS = [
    { kind: "emoji", text: "👍" }, { kind: "emoji", text: "⭐" },
    { kind: "emoji", text: "🕶️" }, { kind: "emoji", text: "🧢" },
    { kind: "stamp", text: "DAD APPROVED" }, { kind: "stamp", text: "LOCK IN" },
  ];
  STICKERS.forEach((s) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pill " + (s.kind === "stamp" ? "stamp" : "emoji");
    b.textContent = s.text;
    b.addEventListener("click", () => addSticker(s));
    $("stickers").appendChild(b);
  });

  function loadBg(src) {
    const img = new Image();
    img.onload = () => {
      maker.bg = img;
      maker.zoom = 1;
      maker.ox = maker.oy = 0;
      $("zoom").value = 1;
      draw();
    };
    img.src = src;
  }
  function addSticker(s, x = SIZE / 2, y = SIZE / 2) {
    maker.stickers.push({ ...s, x, y, size: s.kind === "stamp" ? 300 : 260, rot: s.kind === "stamp" ? -12 : 0 });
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
    ctx.font = `700 ${fs}px Onest, sans-serif`;
    return [ctx.measureText(s.text).width / 2 + fs * 0.7, fs * 0.95];
  }
  function rounded(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function draw(forExport = false) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#eef1f5";
    ctx.fillRect(0, 0, SIZE, SIZE);
    if (maker.bg) {
      const k = Math.max(SIZE / maker.bg.width, SIZE / maker.bg.height) * maker.zoom;
      const w = maker.bg.width * k, h = maker.bg.height * k;
      const mx = (w - SIZE) / 2, my = (h - SIZE) / 2;
      maker.ox = Math.max(-mx, Math.min(mx, maker.ox));
      maker.oy = Math.max(-my, Math.min(my, maker.oy));
      ctx.drawImage(maker.bg, -mx + maker.ox, -my + maker.oy, w, h);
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
        ctx.fillStyle = "#ffcf4a";
        rounded(-hw, -hh, hw * 2, hh * 2, hh);
        ctx.fill();
        ctx.lineWidth = fs * 0.12;
        ctx.strokeStyle = "#fff";
        ctx.stroke();
        ctx.fillStyle = "#2c3340";
        ctx.font = `700 ${fs}px Onest, sans-serif`;
        ctx.fillText(s.text, 0, fs * 0.05);
      }
      if (!forExport && i === maker.sel) {
        ctx.setLineDash([12, 10]);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#2f8cf0";
        ctx.strokeRect(-hw - 10, -hh - 10, hw * 2 + 20, hh * 2 + 20);
      }
      ctx.restore();
    });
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
  const onSel = (fn) => (e) => {
    const s = maker.stickers[maker.sel];
    if (s) {
      fn(s, Number(e.target.value));
      draw();
    }
  };
  $("stSize").addEventListener("input", onSel((s, v) => (s.size = v)));
  $("stRot").addEventListener("input", onSel((s, v) => (s.rot = v)));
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
    canvas.toBlob((blob) => {
      draw();
      if (!blob) return toast("Couldn't export that picture");
      saveBlob(blob, "thumbsup-pfp.png");
      toast("Saved 👍");
    }, "image/png");
  });

  loadBg(SITE.pfp);
  addSticker(STICKERS[4], SIZE * 0.66, SIZE * 0.86);
  maker.sel = -1;
  document.fonts && document.fonts.ready.then(() => draw());

  render();
})();

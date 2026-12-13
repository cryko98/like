(() => {
  const { SITE, GALLERY, DAD_QUOTES } = window;
  const $ = (id) => document.getElementById(id);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const now = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const BUY = "https://pump.fun/coin/" + SITE.ca;
  const CHART = "https://dexscreener.com/solana/" + SITE.ca;

  /* ---------- static wiring ---------- */
  $("barPfp").src = $("heroPfp").src = SITE.pfp;
  $("clock").textContent = now();
  $("caCopy").textContent = SITE.ca;
  ["linkX", "x2"].forEach((id) => ($(id).href = SITE.x));
  ["linkTiktok", "tiktok2"].forEach((id) => ($(id).href = SITE.tiktok));
  ["linkBuy", "buy2"].forEach((id) => ($(id).href = BUY));
  $("linkChart").href = CHART;

  async function copyCa(metaEl) {
    try {
      await navigator.clipboard.writeText(SITE.ca);
      metaEl.textContent = "copied 👍";
    } catch {
      metaEl.textContent = "couldn't copy — select it by hand";
    }
    setTimeout(() => (metaEl.textContent = "solana · tap to copy"), 2000);
  }
  $("caCopy").addEventListener("click", () => copyCa($("caMeta")));

  /* ---------- conversation reveal ---------- */
  async function answer(ex, delay = 1100) {
    ex.classList.add("in");
    if (!calm) {
      await wait(450);
      ex.classList.add("wait");
      $("status").textContent = "typing…";
      await wait(delay);
      ex.classList.remove("wait");
      $("status").textContent = "online";
    }
    ex.classList.add("done");
  }

  (async function hero() {
    const el = $("heroText");
    const spans = [..."thoughts on thumbs up coin?"].map((ch) => {
      const s = document.createElement("span");
      s.textContent = ch;
      s.setAttribute("aria-hidden", "true");
      el.appendChild(s);
      return s;
    });
    if (!calm) await wait(500);
    for (const s of spans) {
      s.classList.add("on");
      if (!calm) await wait(38 + Math.random() * 40);
    }
    $("hero").classList.add("in");
    $("receipt").textContent = "delivered";
    await answer($("hero"), 1500);
    $("receipt").textContent = "read " + now();
  })();

  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        answer(e.target);
      }),
    { rootMargin: "0px 0px -22% 0px" }
  );
  document.querySelectorAll("[data-ex]").forEach((ex) => io.observe(ex));

  /* ---------- pictures ---------- */
  let tab = "pfps";
  let visible = [];
  function renderGrid() {
    visible = GALLERY.filter((g) => g.tab === tab);
    const grid = $("grid");
    grid.replaceChildren();
    visible.forEach((g, i) => {
      const b = document.createElement("button");
      b.type = "button";
      const img = document.createElement("img");
      img.loading = "lazy";
      img.src = g.src;
      img.alt = g.title;
      b.appendChild(img);
      b.addEventListener("click", () => openLightbox(i));
      grid.appendChild(b);
    });
    $("gridMeta").textContent = visible.length + (visible.length === 1 ? " picture" : " pictures") + " · tap to open";
  }
  document.querySelectorAll("[data-tab]").forEach((b) =>
    b.addEventListener("click", () => {
      tab = b.dataset.tab;
      document.querySelectorAll("[data-tab]").forEach((x) => x.classList.toggle("is-on", x === b));
      renderGrid();
    })
  );
  $("randomBtn").addEventListener("click", () => {
    if (!visible.length) return;
    const tile = pick([...$("grid").children]);
    tile.classList.add("flash");
    setTimeout(() => tile.classList.remove("flash"), 900);
  });
  renderGrid();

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
    } catch {
      window.open(g.src, "_blank", "noopener");
    }
  });
  $("lbMaker").addEventListener("click", () => {
    loadBg(visible[lbIndex].src);
    closeLightbox();
    $("make").scrollIntoView({ behavior: calm ? "auto" : "smooth" });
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
    b.className = "t " + (s.kind === "stamp" ? "stamp-btn" : "emoji");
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
    ctx.font = `600 ${fs}px Onest, sans-serif`;
    return [ctx.measureText(s.text).width / 2 + fs * 0.6, fs * 0.95];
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
    ctx.fillStyle = "#1b1b1e";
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
        ctx.fillStyle = "#2a66ff";
        rounded(-hw, -hh, hw * 2, hh * 2, hh);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = `600 ${fs}px Onest, sans-serif`;
        ctx.fillText(s.text, 0, fs * 0.05);
      }
      if (!forExport && i === maker.sel) {
        ctx.setLineDash([12, 10]);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#fff";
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
    if (maker.sel < 0) return;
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
      if (blob) saveBlob(blob, "thumbsup-pfp.png");
    }, "image/png");
  });

  loadBg(SITE.pfp);
  addSticker(STICKERS[4], SIZE * 0.66, SIZE * 0.86);
  maker.sel = -1;
  document.fonts && document.fonts.ready.then(() => draw());

  /* ---------- text dad ---------- */
  const live = $("live");
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const toEnd = () => scrollTo({ top: document.documentElement.scrollHeight, behavior: calm ? "auto" : "smooth" });

  function dadSays(text) {
    const t = text.toLowerCase();
    if (/\b(ca|contract|address)\b/.test(t)) {
      const b = el("button", "bubble ca", SITE.ca);
      b.type = "button";
      const m = el("p", "meta", "solana · tap to copy");
      b.addEventListener("click", () => copyCa(m));
      return [b, m];
    }
    if (/\b(buy|where|how|get)\b/.test(t)) return [link("pump.fun 👍", BUY)];
    if (/\b(chart|price|mc|pump|moon)\b/.test(t)) return [link("chart 👍", CHART)];
    if (/\b(pic|pics|pfp|meme|memes|photo|cat)\b/.test(t)) {
      const img = el("img", "photo");
      img.src = pick(GALLERY).src;
      img.alt = "";
      img.addEventListener("load", toEnd);
      return [img, el("p", "bubble", "👍")];
    }
    return [el("p", "bubble", pick(DAD_QUOTES))];
  }
  function link(text, href) {
    const p = el("p", "bubble");
    const a = el("a", "", text);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    p.appendChild(a);
    return p;
  }

  $("composer").addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = $("msg").value.trim();
    if (!text) return;
    $("msg").value = "";
    live.appendChild(el("p", "me", text));
    toEnd();
    const dots = el("div", "typing");
    dots.append(el("i"), el("i"), el("i"));
    if (!calm) {
      await wait(500);
      live.appendChild(dots);
      $("status").textContent = "typing…";
      toEnd();
      await wait(900 + Math.random() * 700);
      dots.remove();
      $("status").textContent = "online";
    }
    live.append(...dadSays(text));
    toEnd();
  });
})();

(() => {
  const { SITE, DAD_QUOTES } = window;
  const GALLERY = window.GALLERY.slice(); // built-in pictures; community uploads get added below
  const $ = (id) => document.getElementById(id);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- static wiring ---------- */
  $("brandPfp").src = SITE.pfp;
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

  /* ---------- greeting, clock, likes ---------- */
  const hour = new Date().getHours();
  $("dockQuote").textContent =
    (hour < 5 ? "up late" : hour < 12 ? "good morning" : hour < 18 ? "good afternoon" : "good evening") + " 👍";
  const say = () => ($("dockQuote").textContent = pick(DAD_QUOTES));
  setInterval(say, 7000);

  function tick() {
    const d = new Date();
    $("clock").textContent = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
    $("date").textContent = d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" });
  }
  tick();
  setInterval(tick, 10000);

  let likes = Number(localStorage.getItem("thumbs") || 0);
  const showLikes = () => ($("likeCount").textContent = likes.toLocaleString("en-US"));
  showLikes();
  $("likeBtn").addEventListener("click", () => {
    likes++;
    localStorage.setItem("thumbs", likes);
    showLikes();
    say();
  });

  /* ---------- chosen PFP ---------- */
  let picked = { title: "the original", src: SITE.pfp };
  function choosePfp(g) {
    picked = g;
    $("brandPfp").src = g.src;
    document.querySelectorAll(".tile").forEach((t) => t.classList.toggle("is-picked", t.querySelector("img").getAttribute("src") === g.src));
    const card = $("brandPfp").getBoundingClientRect();
    if (card.top < 0 || card.bottom > innerHeight) $("brandPfp").scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
  }
  async function save(g) {
    try {
      const res = await fetch(g.src);
      if (!res.ok) throw new Error(res.status);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(await res.blob());
      a.download = "thumbsup-" + g.src.split("/").pop().split("--").pop();
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast("Saved 👍");
    } catch {
      window.open(g.src, "_blank", "noopener");
    }
  }
  $("savePfp").addEventListener("click", () => save(picked));

  /* ---------- gallery ---------- */
  const state = { tab: "pfps", q: "" };
  let visible = [];

  function render() {
    const q = state.q.trim().toLowerCase();
    visible = GALLERY.filter((g) => g.tab === state.tab && (!q || g.title.toLowerCase().includes(q)));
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
      cap.textContent = g.title;
      b.append(img, cap);
      // a PFP goes into the profile card, ready to save; memes keep their shape, so they open large
      if (g.src === picked.src) b.classList.add("is-picked");
      b.addEventListener("click", () => (g.tab === "pfps" ? choosePfp(g) : openLightbox(i)));
      grid.appendChild(b);
    });
    $("gridCount").textContent = visible.length + (visible.length === 1 ? " picture" : " pictures");
    $("empty").hidden = visible.length > 0;
  }

  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => setTab(t.dataset.tab)));
  function setTab(tab) {
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("is-on", t.dataset.tab === tab));
    const isUpload = tab === "upload";
    $("uploadView").hidden = !isUpload;
    $("galleryView").hidden = $("tools").hidden = isUpload;
    if (isUpload) return;
    state.tab = tab;
    render();
  }

  $("search").addEventListener("input", (e) => {
    state.q = e.target.value;
    render();
  });
  $("randomBtn").addEventListener("click", () => {
    if (!visible.length) return;
    const i = Math.floor(Math.random() * visible.length);
    const tile = $("grid").children[i];
    if (state.tab === "pfps") return choosePfp(visible[i]);
    tile.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    tile.classList.add("flash");
    setTimeout(() => tile.classList.remove("flash"), 1300);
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

  $("lbDownload").addEventListener("click", () => save(visible[lbIndex]));

  /* ---------- community uploads ---------- */
  const API = "/api/uploads";

  fetch(API)
    .then((r) => (r.ok ? r.json() : []))
    .then((items) => {
      if (!Array.isArray(items) || !items.length) return;
      GALLERY.unshift(...items); // newest uploads first, built-in pictures after
      render();
    })
    .catch(() => {}); // no backend (e.g. opened as a plain file): built-in pictures only

  const up = { file: null, dest: "pfps", blob: null, busy: false };

  // Resize in the browser: PFPs become a 1024px square, memes keep their shape (max 1600px).
  // Re-encoding also drops location and camera data from the photo.
  async function prepare() {
    if (!up.file) return;
    const img = await createImageBitmap(up.file);
    let sx = 0, sy = 0, sw = img.width, sh = img.height, w, h;
    if (up.dest === "pfps") {
      sw = sh = Math.min(img.width, img.height);
      sx = (img.width - sw) / 2;
      sy = (img.height - sh) / 2;
      w = h = Math.min(1024, sw);
    } else {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      w = Math.round(img.width * k);
      h = Math.round(img.height * k);
    }
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const cx = c.getContext("2d");
    cx.fillStyle = "#fff";
    cx.fillRect(0, 0, w, h);
    cx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    up.blob = await new Promise((res) => c.toBlob(res, "image/jpeg", 0.88));
    const preview = $("preview");
    if (preview.src) URL.revokeObjectURL(preview.src);
    preview.src = URL.createObjectURL(up.blob);
    preview.hidden = false;
    $("dropText").hidden = true;
    $("uploadBtn").disabled = false;
  }

  async function choose(file) {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return toast("Only JPG, PNG or WebP pictures");
    up.file = file;
    try {
      await prepare();
    } catch {
      up.file = up.blob = null;
      toast("Couldn't read that picture");
    }
  }

  $("file").addEventListener("change", (e) => {
    choose(e.target.files[0]);
    e.target.value = "";
  });
  const drop = $("drop");
  ["dragenter", "dragover"].forEach((ev) =>
    drop.addEventListener(ev, (e) => {
      e.preventDefault();
      drop.classList.add("is-over");
    })
  );
  ["dragleave", "drop"].forEach((ev) =>
    drop.addEventListener(ev, (e) => {
      e.preventDefault();
      drop.classList.remove("is-over");
    })
  );
  drop.addEventListener("drop", (e) => choose(e.dataTransfer.files[0]));

  document.querySelectorAll("[data-dest]").forEach((b) =>
    b.addEventListener("click", () => {
      up.dest = b.dataset.dest;
      document.querySelectorAll("[data-dest]").forEach((x) => x.classList.toggle("is-on", x === b));
      $("destNote").textContent = up.dest === "pfps" ? "PFPs are cropped to a square." : "Memes keep their shape.";
      prepare().catch(() => {});
    })
  );

  $("uploadBtn").addEventListener("click", async () => {
    if (!up.blob || up.busy) return;
    up.busy = true;
    const btn = $("uploadBtn");
    btn.disabled = true;
    btn.textContent = "Uploading…";
    try {
      const qs = new URLSearchParams({ tab: up.dest, title: $("title").value.trim() });
      const res = await fetch(API + "?" + qs, { method: "POST", headers: { "content-type": "image/jpeg" }, body: up.blob });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Upload failed. Try again.");
      GALLERY.unshift(data);
      up.file = up.blob = null;
      $("preview").hidden = true;
      $("dropText").hidden = false;
      $("title").value = "";
      $("search").value = state.q = "";
      setTab(data.tab);
      toast("It's up 👍");
    } catch (err) {
      toast(err.message);
      btn.disabled = false;
    } finally {
      up.busy = false;
      btn.textContent = "Upload";
    }
  });

  render();
})();

/* =========================================================
   LUPIARTESANÍA · motor de la web (v2)
   Pedido SIN carrito ni pasarela: pieza → datos → WhatsApp/email
   con nº de referencia → Lupe confirma → Bizum.
   Efectos reutilizados y adaptados de otras demos:
   intro (Jennifer Otayza), texto dividido, revelado, contadores,
   inclinación con brillo, pétalos en canvas, carriles con arrastre,
   lightbox, test, botones flotantes (Lumá), scroll suave (Lenis, Yoga).
   ========================================================= */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fino = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const img = (n) => `assets/img/p/${n}.webp`;
  const mini = (n) => `assets/img/t/${n}.webp`;
  const eur = (n) => n.toLocaleString("es-ES", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €";
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ico = (n, cls = "") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const catDe = (id) => CATEGORIAS.find((c) => c.id === id) || {};
  const prodDe = (id) => PRODUCTOS.find((p) => p.id === id);
  const store = { get: (k, s = localStorage) => { try { return s.getItem(k); } catch { return null; } }, set: (k, v, s = localStorage) => { try { s.setItem(k, v); } catch {} } };
  const normT = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const telaAgotada = (n) => (LUPI.telasAgotadas || []).some((t) => normT(t) === normT(n));
  // Precio según la opción elegida (p.variantes = { opcion: "piezas", precios: { "Solo conejita": 28, ... } }); si no, el precio base
  const precioDe = (p, o) => { const v = p.variantes, k = v && o && o[v.opcion]; return (v && v.precios[k]) || p.precio; };
  const waLink = (t) => `https://wa.me/${LUPI.whatsapp}?text=${encodeURIComponent(t)}`;
  root.classList.add("has-js");

  /* ---------------- paletas de color ---------------- */
  const TEMAS = [
    { id: "", nombre: "Peonía (original)", c: "linear-gradient(135deg,#D6456E 50%,#2F6B4F 50%)", meta: "#FBF6F1" },
    { id: "lavanda", nombre: "Lavanda y menta", c: "linear-gradient(135deg,#7B5CC4 50%,#2E6F6A 50%)", meta: "#F8F5FB" },
    { id: "terracota", nombre: "Terracota y oliva", c: "linear-gradient(135deg,#C4572F 50%,#5C6B2F 50%)", meta: "#FAF3E8" },
  ];
  const aplicarTema = (id) => {
    const t = TEMAS.find((x) => x.id === id) || TEMAS[0];
    if (t.id) root.dataset.tema = t.id; else delete root.dataset.tema;
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t.meta;
    document.querySelectorAll(".selector-tema button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === t.id)));
    store.set("lupi-tema", t.id);
  };
  const selTema = document.createElement("div");
  selTema.className = "selector-tema"; selTema.setAttribute("role", "group"); selTema.setAttribute("aria-label", "Paleta de color");
  TEMAS.forEach((t) => {
    const b = document.createElement("button");
    b.type = "button"; b.dataset.id = t.id; b.title = t.nombre; b.setAttribute("aria-label", t.nombre); b.style.background = t.c;
    b.addEventListener("click", () => aplicarTema(t.id));
    selTema.appendChild(b);
  });
  document.body.appendChild(selTema);
  aplicarTema(store.get("lupi-tema") || "");

  /* ---------------- scroll suave (Lenis) ---------------- */
  let lenis = null;
  if (!reduce && window.Lenis && fino) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    window.LUPI_lenis = lenis;
  }
  const bloquear = (si) => { document.body.classList.toggle("bloqueado", si); if (lenis) si ? lenis.stop() : lenis.start(); };
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const t = a.getAttribute("href"); if (t.length < 2 || t.startsWith("#p=")) return;
    const el = $(t); if (!el) return; e.preventDefault();
    lenis ? lenis.scrollTo(el, { offset: -90 }) : el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }));

  /* ---------------- toast ---------------- */
  function toast(t) {
    let el = $(".toast"); if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.append(el); }
    el.textContent = t; el.classList.add("ver"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("ver"), 2600);
  }

  /* ---------------- INTRO ---------------- */
  const introOn = root.classList.contains("intro-on");
  if (introOn) {
    const intro = $(".intro"), cont = $(".intro-contador b");
    let n = 0; const meta = 2480, t0 = performance.now();
    const cuenta = (t) => { const k = Math.min(1, (t - t0) / 2600); n = Math.round(meta * (1 - Math.pow(1 - k, 3))); if (cont) cont.textContent = n.toLocaleString("es-ES"); if (k < 1) requestAnimationFrame(cuenta); };
    requestAnimationFrame(cuenta);
    let fin = false;
    const terminar = () => {
      if (fin) return; fin = true;
      intro.classList.add("intro-corte");
      store.set("lupi-intro", "1", sessionStorage);
      setTimeout(() => { root.classList.remove("intro-on"); intro.remove(); document.dispatchEvent(new Event("lupi:intro-fin")); }, 650);
    };
    setTimeout(terminar, 1900);
    $(".intro-saltar", intro)?.addEventListener("click", terminar);
    intro.addEventListener("click", terminar);
    addEventListener("keydown", (e) => { if (e.key === "Escape" || e.key === "Enter") terminar(); }, { once: true });
  }

  /* ---------------- cabecera ---------------- */
  const cab = $(".cab");
  const hilo = $(".hilo");
  let ultimoY = 0;
  let tic = false;
  const alScroll = () => {
    tic = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    cab?.classList.toggle("scroll", y > 30);
    if (cab && !cab.classList.contains("mega-abierto") && !root.classList.contains("menu-abierto")) cab.classList.toggle("oculta", y > 700 && y > ultimoY + 4);
    if (y < ultimoY - 4) cab?.classList.remove("oculta");
    ultimoY = y;
    hilo?.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
    $$(".fr-dock a").forEach((a) => a.classList.toggle("on", y > 140 || !$(".hero")));
  };
  addEventListener("scroll", () => { if (!tic) { tic = true; requestAnimationFrame(alScroll); } }, { passive: true });
  alScroll();

  // mega menú
  const megaBtn = $(".mega-btn");
  if (megaBtn && cab) {
    let t;
    const abrir = (si) => { cab.classList.toggle("mega-abierto", si); megaBtn.setAttribute("aria-expanded", si); };
    megaBtn.addEventListener("click", () => abrir(!cab.classList.contains("mega-abierto")));
    if (fino) {
      [megaBtn, $(".mega")].forEach((el) => {
        el.addEventListener("pointerenter", () => { clearTimeout(t); t = setTimeout(() => abrir(true), 80); });
        el.addEventListener("pointerleave", () => { clearTimeout(t); t = setTimeout(() => abrir(false), 260); });
      });
    }
    document.addEventListener("click", (e) => { if (!e.target.closest(".mega, .mega-btn")) abrir(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape") abrir(false); });
    $$(".mega-cat").forEach((a, i) => a.style.setProperty("--k", i));
  }
  // menú móvil
  const burger = $(".burger");
  burger?.addEventListener("click", () => {
    const si = !root.classList.contains("menu-abierto");
    root.classList.toggle("menu-abierto", si); burger.setAttribute("aria-expanded", si); bloquear(si);
  });
  $$(".menu-movil a").forEach((a, i) => { a.style.setProperty("--k", i); a.addEventListener("click", () => { root.classList.remove("menu-abierto"); bloquear(false); }); });

  /* ---------------- texto dividido + revelado ---------------- */
  let wi;
  const partir = (node) => [...node.childNodes].forEach((ch) => {
    if (ch.nodeType === 3) {
      const f = document.createDocumentFragment();
      ch.textContent.split(/(\s+)/).forEach((p) => {
        if (!p) return; if (/^\s+$/.test(p)) { f.append(document.createTextNode(" ")); return; }
        const w = document.createElement("span"); w.className = "w"; const s = document.createElement("span"); s.textContent = p; s.style.setProperty("--wi", wi++); w.append(s); f.append(w);
      });
      ch.replaceWith(f);
    } else if (ch.nodeType === 1 && ch.tagName !== "BR" && !ch.matches("svg")) partir(ch);
  });
  $$("[data-split]").forEach((el) => { const l = el.textContent.replace(/\s+/g, " ").trim(); wi = 0; partir(el); el.setAttribute("aria-label", l); $$(".w", el).forEach((w) => w.setAttribute("aria-hidden", "true")); });
  const revelar = (el) => el.classList.add("is-in");
  const io = "IntersectionObserver" in window && !reduce ? new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { revelar(en.target); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }) : null;
  const observar = (els) => els.forEach((el) => {
    if (!io) return revelar(el);
    if (introOn && el.closest(".hero")) { document.addEventListener("lupi:intro-fin", () => setTimeout(() => revelar(el), 150), { once: true }); return; }
    io.observe(el);
  });
  observar($$("[data-reveal], [data-split], .subrayado, .firma, .tabla-plazos"));
  $$("[data-reveal-grupo]").forEach((g) => [...g.children].forEach((c, i) => { c.setAttribute("data-reveal", ""); c.style.setProperty("--d", i * 90 + "ms"); observar([c]); }));

  /* contadores */
  const contar = (el) => {
    const fin = +el.dataset.count, dec = +(el.dataset.dec || 0), pre = el.dataset.pre || "", suf = el.dataset.suf || "";
    if (reduce) { el.textContent = pre + fin.toLocaleString("es-ES", { minimumFractionDigits: dec }) + suf; return; }
    const t0 = performance.now();
    const tic = (t) => { const k = Math.min(1, (t - t0) / 1800), v = fin * (1 - Math.pow(1 - k, 3)); el.textContent = pre + v.toLocaleString("es-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; if (k < 1) requestAnimationFrame(tic); };
    requestAnimationFrame(tic);
  };
  if ("IntersectionObserver" in window) { const cio = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { contar(en.target); cio.unobserve(en.target); } }), { threshold: 0.6 }); $$("[data-count]").forEach((c) => cio.observe(c)); }

  /* ---------------- pétalos de peonía (canvas) ---------------- */
  $$("canvas[data-petalos]").forEach((cv) => {
    if (reduce) return;
    const ctx = cv.getContext("2d"), N = +cv.dataset.petalos || 18, dpr = Math.min(devicePixelRatio || 1, 1.5);
    const tonos = ["#F3A9BC", "#F7C6D0", "#E8738F", "#F9DCCB", "#D6456E"], hojas = ["#8FB39B", "#5E9478"];
    let w, h, ps = [], on = false, last = 0, raf;
    const nuevo = (ini) => ({ x: Math.random() * w, y: ini ? Math.random() * h : -30 - Math.random() * 60, s: 6 + Math.random() * 10, vy: 18 + Math.random() * 30, vx: -8 + Math.random() * 16, a: Math.random() * 6.3, va: -1 + Math.random() * 2, sw: Math.random() * 6.3, sws: 0.5 + Math.random(), o: 0.45 + Math.random() * 0.45, hoja: Math.random() < 0.22, c: Math.random() });
    const petalo = (s) => { ctx.beginPath(); ctx.moveTo(0, s); ctx.bezierCurveTo(-s * 1.1, s * 0.3, -s * 0.9, -s * 0.9, -s * 0.25, -s * 0.95); ctx.quadraticCurveTo(0, -s * 0.6, s * 0.25, -s * 0.95); ctx.bezierCurveTo(s * 0.9, -s * 0.9, s * 1.1, s * 0.3, 0, s); ctx.closePath(); };
    const hoja = (s) => { ctx.beginPath(); ctx.moveTo(0, -s * 1.3); ctx.quadraticCurveTo(s * 0.8, 0, 0, s * 1.3); ctx.quadraticCurveTo(-s * 0.8, 0, 0, -s * 1.3); ctx.closePath(); };
    const tam = () => { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ps = Array.from({ length: w < 650 ? Math.round(N * 0.5) : N }, () => nuevo(true)); };
    const frame = (t) => {
      if (!on) return; const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; ctx.clearRect(0, 0, w, h);
      ps.forEach((p, i) => {
        p.y += p.vy * dt; p.sw += p.sws * dt; p.a += p.va * dt; p.x += (p.vx + Math.sin(p.sw) * 24) * dt;
        if (p.y > h + 30 || p.x < -40 || p.x > w + 40) ps[i] = nuevo(false);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(Math.cos(p.sw * 1.3) * 0.6 + 0.55, 1); ctx.globalAlpha = p.o;
        if (p.hoja) { ctx.fillStyle = hojas[p.c > 0.5 ? 0 : 1]; hoja(p.s * 0.8); } else { ctx.fillStyle = tonos[Math.floor(p.c * tonos.length)]; petalo(p.s); }
        ctx.fill(); ctx.restore();
      });
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (on) return; on = true; last = performance.now(); raf = requestAnimationFrame(frame); };
    const stop = () => { on = false; cancelAnimationFrame(raf); };
    tam(); new ResizeObserver(tam).observe(cv);
    new IntersectionObserver(([en]) => (en.isIntersecting && !document.hidden ? start() : stop())).observe(cv);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  });

  /* ---------------- cinta que se mueve con la velocidad del scroll ---------------- */
  $$(".cinta-track").forEach((tr) => {
    if (reduce) return;
    let x = 0, prevY = scrollY, vel = 0;
    const ancho = () => tr.scrollWidth / 2;
    const loop = () => { const y = scrollY; vel += ((y - prevY) * 0.6 - vel) * 0.1; prevY = y; x -= 1.1 + Math.abs(vel) * 0.5; if (-x > ancho()) x += ancho(); tr.style.setProperty("--cx", x.toFixed(1)); requestAnimationFrame(loop); };
    loop();
  });

  /* ---------------- lista de mundos: imagen que sigue al ratón ---------------- */
  const flot = $(".flotante-img");
  if (flot && fino) {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    $$(".mundo").forEach((m) => {
      m.addEventListener("pointerenter", () => { flot.classList.add("ver"); $$("img", flot).forEach((i) => i.classList.toggle("on", i.dataset.m === m.dataset.m)); });
      m.addEventListener("pointerleave", () => flot.classList.remove("ver"));
    });
    addEventListener("pointermove", (e) => { tx = e.clientX + 170; ty = e.clientY; }, { passive: true });
    const mover = () => { cx += (tx - cx) * 0.14; cy += (ty - cy) * 0.14; flot.style.left = cx + "px"; flot.style.top = cy + "px"; requestAnimationFrame(mover); };
    mover();
  }

  /* ---------------- carriles con arrastre ---------------- */
  const arrastre = (rail) => {
    let down = false, sx = 0, sl = 0, mov = 0;
    rail.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button) return; down = true; sx = e.clientX; sl = rail.scrollLeft; mov = 0; });
    addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - sx; mov = Math.max(mov, Math.abs(dx)); if (mov > 6) { rail.classList.add("arrastrando"); rail.scrollLeft = sl - dx; } });
    addEventListener("pointerup", () => { down = false; setTimeout(() => rail.classList.remove("arrastrando"), 0); });
    rail.addEventListener("click", (e) => { if (mov > 6) { e.preventDefault(); e.stopPropagation(); mov = 0; } }, true);
  };
  const prepararCarriles = () => $$(".carril, .galeria-carril").forEach((r) => { if (!r._a) { r._a = 1; arrastre(r); } });
  $$("[data-carril]").forEach((b) => b.addEventListener("click", () => { const r = $(b.dataset.target); r?.scrollBy({ left: (b.dataset.carril === "sig" ? 1 : -1) * r.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" }); }));

  /* lightbox */
  const lb = $(".lightbox");
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lightbox]"); if (!b || !lb) return;
    $("img", lb).src = b.dataset.lightbox; $("img", lb).alt = $("img", b)?.alt || ""; lb.showModal(); bloquear(true);
  });
  lb?.addEventListener("close", () => bloquear(false));
  lb?.addEventListener("click", (e) => { if (e.target === lb || e.target.closest("button")) lb.close(); });

  /* ---------------- HISTORIAS (visor tipo Instagram) ---------------- */
  const HIST = [...CATEGORIAS, ...HISTORIAS_EXTRA];
  const visor = $(".visor");
  if (visor) {
    let h, i = 0, tm;
    const DUR = 4200;
    const pintar = () => {
      const caja = $(".visor-caja", visor);
      $(".visor-barras", caja).innerHTML = h.historia.map((_, k) => `<span class="${k < i ? "hecha" : k === i ? "activa" : ""}" style="--dur:${DUR}ms"><i></i></span>`).join("");
      const old = $("img.foto", caja); const nu = document.createElement("img"); nu.className = "foto"; nu.src = img(h.historia[i]); nu.alt = h.nombre;
      old ? old.replaceWith(nu) : caja.prepend(nu);
      clearTimeout(tm); tm = setTimeout(sig, DUR);
    };
    const sig = () => { i++; if (i >= h.historia.length) { const k = HIST.indexOf(h) + 1; if (k < HIST.length) { abrirH(HIST[k]); } else cerrarH(); return; } pintar(); };
    const ant = () => { i = Math.max(0, i - 1); pintar(); };
    const abrirH = (hh) => {
      h = hh; i = 0; visor.classList.add("abierto"); bloquear(true);
      $(".visor-cab", visor).innerHTML = `<img src="assets/img/favicon.png" alt=""><div><b>lupi_artesania</b><br><small>${esc(h.nombre)}</small></div><button class="visor-cerrar" aria-label="Cerrar">×</button>`;
      $(".visor-pie", visor).innerHTML = `<a class="btn btn-primario" href="${h.pagina}">Ver ${esc(h.nombre.toLowerCase())} ${ico("flecha", "fl")}</a>`;
      $(".visor-cerrar", visor).onclick = cerrarH;
      $(`.historia-btn[data-h="${h.id}"]`)?.classList.add("vista");
      pintar();
    };
    const cerrarH = () => { clearTimeout(tm); visor.classList.remove("abierto"); bloquear(false); };
    $(".visor-zona.sig", visor).onclick = sig; $(".visor-zona.ant", visor).onclick = ant;
    visor.addEventListener("click", (e) => { if (e.target === visor) cerrarH(); });
    addEventListener("keydown", (e) => { if (!visor.classList.contains("abierto")) return; if (e.key === "Escape") cerrarH(); if (e.key === "ArrowRight") sig(); if (e.key === "ArrowLeft") ant(); });
    const cont = $(".historias");
    if (cont) {
      cont.innerHTML = HIST.map((x) => `<button class="historia-btn" data-h="${x.id}" aria-label="Ver historia: ${esc(x.nombre)}"><span class="aro"><span><img src="${img(x.img)}" alt="" loading="lazy"></span></span><em>${esc(x.corto || x.nombre)}</em></button>`).join("");
      cont.addEventListener("click", (e) => { const b = e.target.closest(".historia-btn"); if (b) abrirH(HIST.find((x) => x.id === b.dataset.h)); });
    }
  }

  /* ---------------- demo del chat de WhatsApp ---------------- */
  $$(".movil[data-chat]").forEach((m) => {
    const msgs = $$(".msj", m), esc2 = $(".escribiendo", m);
    let hecho = false;
    const correr = async () => {
      if (hecho) return; hecho = true;
      const espera = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
      for (const msj of msgs) {
        if (msj.classList.contains("ella")) { esc2.classList.add("ver"); await espera(1300); esc2.classList.remove("ver"); }
        msj.classList.add("ver"); await espera(900);
      }
    };
    new IntersectionObserver(([en], o) => { if (en.isIntersecting) { correr(); o.disconnect(); } }, { threshold: 0.4 }).observe(m);
  });

  /* ---------------- tarjeta de producto ---------------- */
  function tarjeta(p) {
    const c = catDe(p.cat), disp = p.estado === "disponible";
    return `<article class="prod">
      <button class="prod-img" data-abrir="${p.id}" aria-label="Ver ${esc(p.nombre)}">
        <span class="insignia ${disp ? "" : "pedido"}">${disp ? "Disponible ya" : "Bajo pedido"}</span>
        ${p.personalizable ? '<span class="insignia-perso">Personalizable</span>' : ""}
        <img src="${mini(p.imgs[0])}" alt="${esc(p.nombre)}" loading="lazy" decoding="async" width="520" height="650">
        ${p.imgs[1] && p.cat !== "navidad" ? `<img class="alt" src="${mini(p.imgs[1])}" alt="" loading="lazy" decoding="async">` : ""}
        <span class="ver-rapido">Ver detalles</span>
      </button>
      <div class="prod-cuerpo">
        <span class="prod-cat">${c.corto || ""}</span>
        <h3 data-abrir="${p.id}">${esc(p.nombre)}</h3>
        <p class="plazo">${ico(disp ? "caja" : "reloj")}${disp ? "Sale en 24-72 h" : `Se teje para ti · ${p.plazo || "a consultar"}`}</p>
        <div class="prod-pie">
          ${p.irA ? `<div class="precio precio-libre"><small>precio</small>según piezas</div>` : `<div class="precio"><small>desde</small>${eur(p.precio)}</div>`}
          <button class="btn btn-primario btn-sm btn-lo-quiero" data-pedir="${p.id}" aria-label="${p.irA ? "Armar" : "Lo quiero"}: ${esc(p.nombre)}">${p.irA ? "Arma la tuya" : "Lo quiero"}</button>
        </div>
      </div>
    </article>`;
  }
  window.LUPI_tarjeta = tarjeta;

  /* rejillas declarativas: data-productos="destacados|<cat>|todo" */
  $$("[data-productos]").forEach((g) => {
    const v = g.dataset.productos;
    let lista = v === "destacados" ? PRODUCTOS.filter((p) => p.destacado) : v === "todo" ? PRODUCTOS : PRODUCTOS.filter((p) => p.cat === v);
    if (g.dataset.excluir) lista = lista.filter((p) => p.id !== g.dataset.excluir);
    const pinta = (est) => { const l = est && est !== "todos" ? lista.filter((p) => p.estado === est) : lista; g.innerHTML = l.map(tarjeta).join("") || `<p class="vacio">Ahora mismo no hay piezas aquí. ¡Pídemela por encargo!</p>`; };
    pinta();
    const tog = $(`[data-toggle-para="${g.id}"]`);
    tog?.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; $$("button", tog).forEach((x) => x.classList.toggle("on", x === b)); pinta(b.dataset.e); });
  });
  prepararCarriles();

  /* ---------------- catálogo completo ---------------- */
  const cat = $("#catalogo");
  if (cat) {
    const params = new URLSearchParams(location.search);
    let filtro = params.get("cat") || "todo", est = "todos", q = "";
    const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const chips = $("#chips");
    chips.innerHTML = [{ id: "todo", corto: "Todo" }, ...CATEGORIAS].map((c) => `<button class="chip ${c.id === filtro ? "on" : ""}" data-c="${c.id}">${c.img ? `<img src="${mini(c.img)}" alt="">` : ""}${c.corto} <span class="n">${c.id === "todo" ? PRODUCTOS.length : PRODUCTOS.filter((p) => p.cat === c.id).length}</span></button>`).join("");
    const pintar = () => {
      const ok = (p) => (est === "todos" || p.estado === est) && (!q || norm([p.nombre, p.desc, ...Object.values(p.opciones || {}).flat()].join(" ")).includes(norm(q)));
      const cats = filtro === "todo" ? CATEGORIAS : CATEGORIAS.filter((c) => c.id === filtro);
      let total = 0;
      cat.innerHTML = cats.map((c) => {
        const l = PRODUCTOS.filter((p) => p.cat === c.id && ok(p)).sort((a, b) => (a.estado === "disponible" ? 0 : 1) - (b.estado === "disponible" ? 0 : 1));
        total += l.length; if (!l.length) return "";
        return `<section class="grupo-cat"><div class="grupo-cab"><div><span class="etiqueta">${l.length} piezas</span><h2>${c.nombre}</h2><p class="lead" style="margin:0">${c.lema}</p></div><a href="${c.pagina}">Ver la colección ${ico("flecha")}</a></div><div class="grid-productos">${l.map(tarjeta).join("")}</div></section>`;
      }).join("");
      $("#vacio").hidden = total > 0;
    };
    chips.onclick = (e) => { const b = e.target.closest(".chip"); if (!b) return; filtro = b.dataset.c; $$(".chip", chips).forEach((x) => x.classList.toggle("on", x === b)); history.replaceState(null, "", filtro === "todo" ? location.pathname : `?cat=${filtro}`); pintar(); };
    $("#toggle").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; est = b.dataset.e; $$("#toggle button").forEach((x) => x.classList.toggle("on", x === b)); pintar(); };
    $("#q").oninput = (e) => { q = e.target.value.trim(); pintar(); };
    pintar();
  }

  /* ---------------- TEST: ¿qué regalo hecho a mano? ---------------- */
  $$("[data-quiz]").forEach((qz) => {
    const etapa = $(".quiz-etapa", qz), barras = $$(".quiz-barras i", qz);
    const PREG = [
      { q: "¿Para quién es?", o: [["bebe", "👶", "Un bebé", "Nacimiento, bautizo, baby shower"], ["ella", "💐", "Para ella", "Madre, amiga, hermana… o tú"], ["casa", "🏡", "Para casa", "Decoración con alma"], ["evento", "💍", "Un evento", "Boda, comunión, feria"], ["personajes", "🦸", "Su personaje favorito", "Harry Potter, Stitch, Miércoles…"]] },
      { q: "¿Qué quieres transmitir?", o: [["tierno", "🧸", "Ternura", "Algo para abrazar"], ["util", "🧺", "Algo útil", "Que se use cada día"], ["lucir", "✨", "Para lucir", "Que no pase desapercibido"], ["recuerdo", "🎀", "Un recuerdo", "Para toda la vida"]] },
      { q: "¿Cuánto te quieres gastar?", o: [["bajo", "🌱", "Hasta 25 €", "Un detalle bonito"], ["medio", "🌷", "25 – 50 €", "Un regalo especial"], ["alto", "🌸", "Más de 50 €", "Un regalo inolvidable"]] },
    ];
    const MAPA = {
      bebe: { bajo: ["botitas-bebe", "pelota-montessori", "pulpito"], medio: ["dormilon", "osito-sonajero-bebe", "conejitas"], alto: ["canastilla", "nido-bebe", "osito-sonajero-bebe"] },
      ella: { bajo: ["neceser-vichy", "funda-libro", "virgencita"], medio: ["tote-triangulos", "alpargata-cuna", "bolso-ganchillo"], alto: ["chal-algodon", "chal-cuquillo", "chal-buganvilla"] },
      casa: { bajo: ["virgencita", "angel-anunciador", "abeja"], medio: ["pastor-ovejas", "pozo-pastora", "stitch"], alto: ["nacimiento", "reyes-magos", "jirafa"] },
      personajes: { bajo: ["hp-sonajeros", "stitch", "pelotas-personajes"], medio: ["stitch", "hp-munecos", "miercoles"], alto: ["hp-munecos", "miercoles", "stitch"] },
      evento: { bajo: ["abeja", "virgencita", "neceser-vichy"], medio: ["alpargata-novia", "chal-buganvilla", "alpargata-cuna"], alto: ["chal-cuquillo", "muneca-comunion", "jirafa"] },
    };
    const r = [];
    const paso = (i) => {
      barras.forEach((b, n) => b.classList.toggle("on", n < i));
      const P = PREG[i];
      etapa.innerHTML = `<p class="quiz-q">Pregunta ${i + 1} de ${PREG.length}</p><h3>${P.q}</h3><div class="quiz-ops">${P.o.map((o, k) => `<button class="quiz-op" data-v="${o[0]}" style="--k:${k}"><span class="emo">${o[1]}</span><span><b>${o[2]}</b><small>${o[3]}</small></span></button>`).join("")}</div>${i ? '<button class="quiz-volver">← Volver</button>' : ""}`;
      $$(".quiz-op", etapa).forEach((b) => (b.onclick = () => { r[i] = b.dataset.v; i < PREG.length - 1 ? paso(i + 1) : res(); }));
      $(".quiz-volver", etapa)?.addEventListener("click", () => paso(i - 1));
    };
    const res = () => {
      barras.forEach((b) => b.classList.add("on"));
      const ids = MAPA[r[0]][r[2]].filter(prodDe), ps = ids.map(prodDe);
      etapa.innerHTML = `<p class="quiz-q">Tu regalo perfecto</p><h3>Estas piezas <span class="script">son para ti</span></h3>
        <div class="quiz-res">${ps.map((p, k) => `<button data-abrir="${p.id}" style="--k:${k}"><img src="${img(p.imgs[0])}" alt="${esc(p.nombre)}"><b>${esc(p.nombre)}</b><span>desde ${eur(p.precio)}</span></button>`).join("")}</div>
        <div class="btns"><button class="btn btn-primario" data-pedir="${ps[0].id}">Lo quiero ${ico("corazon")}</button><a class="btn btn-borde" target="_blank" rel="noopener" href="${waLink(`¡Hola Lupe! He hecho el test de regalos de tu web y busco algo ${PREG[0].o.find((o) => o[0] === r[0])[2].toLowerCase()} (${PREG[2].o.find((o) => o[0] === r[2])[2]}). ¿Me ayudas a elegir? 🌸`)}">Que me aconseje Lupe</a></div>
        <button class="quiz-volver" data-reset>↺ Repetir el test</button>`;
      $("[data-reset]", etapa).onclick = () => { r.length = 0; paso(0); };
    };
    paso(0);
  });

  /* ---------------- WIDGETS de colección ---------------- */
  // tinte de color (mantones / macramé)
  $$("[data-tinte]").forEach((w) => {
    const fig = $(".tinte", w), nom = $(".nombre-color", w), cta = $(".cta-color", w), pieza = w.dataset.tinte;
    $$(".muestra", w).forEach((m) => m.addEventListener("click", () => {
      $$(".muestra", w).forEach((x) => x.classList.toggle("on", x === m));
      fig.style.setProperty("--c", m.dataset.c); $("figcaption span", fig).textContent = m.dataset.n; nom.textContent = m.dataset.n;
      nom.classList.remove("pop"); void nom.offsetWidth; nom.classList.add("pop");
      cta.href = waLink(`¡Hola, Lupe! 🌸\nMe encantaría un *${pieza}* en color *${m.dataset.n}*.\n¿Me dices el precio y cuánto tardarías? ¡Gracias! 😊`);
    }));
    $(".muestra", w)?.click();
  });
  // calculadora de talla (alpargatas)
  $$("[data-talla]").forEach((w) => {
    const r = $("input[type=range]", w), out = $(".talla-grande span", w), cm = $(".cm", w), pie = $(".pie-fill", w), cta = $(".cta-talla", w);
    const upd = () => {
      const v = +r.value, t = Math.max(36, Math.min(41, Math.round((v + 1.5) * 1.5)));
      out.textContent = t; cm.textContent = v.toFixed(1).replace(".", ",");
      pie.style.transform = `scaleY(${0.78 + (v - 21) / 30})`;
      $$("td[data-t]", w).forEach((td) => td.classList.toggle("on", +td.dataset.t === t));
      cta.href = waLink(`¡Hola, Lupe! 🌸\nQuiero unas *alpargatas en talla ${t}* (mi pie mide ${v.toFixed(1).replace(".", ",")} cm).\n¿Qué colores y modelos tienes? ¡Gracias! 😊`);
    };
    r.addEventListener("input", upd); upd();
  });
  // constructor de canastilla (bebés)
  $$("[data-canastilla]").forEach((w) => {
    const total = $(".cesta-total strong", w), vis = $(".cesta-visual img", w), cta = $(".cta-canastilla", w);
    let tela = $(".tela.on", w)?.dataset.t || "Koala", telaImg = $(".tela.on", w)?.dataset.img || "canastilla-koala", sum = 0;
    const notaTela = document.createElement("p"); notaTela.className = "aviso-tela"; notaTela.hidden = true; $(".telas", w).after(notaTela);
    $$(".tela", w).forEach((b) => { if (telaAgotada(b.dataset.t)) { b.classList.add("agotado"); b.setAttribute("aria-disabled", "true"); } });
    if ($(".tela.on", w)?.classList.contains("agotado")) {
      const libre = $$(".tela", w).find((b) => !b.classList.contains("agotado"));
      if (libre) { $$(".tela", w).forEach((x) => x.classList.toggle("on", x === libre)); tela = libre.dataset.t; telaImg = libre.dataset.img; vis.src = img(libre.dataset.img); }
    }
    const upd = () => {
      const sel = $$(".pieza input:checked", w); sum = sel.reduce((a, i) => a + +i.dataset.p, 0);
      total.textContent = eur(sum); total.classList.remove("pop"); void total.offsetWidth; total.classList.add("pop");
      $(".cesta-total small", w).textContent = `${sel.length} piezas · tela ${tela}`;
    };
    cta.removeAttribute("target"); cta.href = "#pedir-canastilla";
    cta.addEventListener("click", (e) => {
      e.preventDefault();
      const sel = $$(".pieza input:checked", w);
      if (!sel.length) { toast("Marca al menos una pieza"); return; }
      window.LUPI_abrir({ id: "canastilla-medida", virtual: true, nombre: "Canastilla a medida", cat: "bebe", precio: sum, estado: "pedido", plazo: "2-3 semanas", imgs: [telaImg], desc: "", detalles: [], opciones: {}, elegidas: { tela, piezas: sel.map((i) => i.value).join(", ") } });
    });
    $$(".pieza input", w).forEach((i) => i.addEventListener("change", () => { if (i.checked && i.dataset.grupo) $$(`.pieza input[data-grupo="${i.dataset.grupo}"]`, w).forEach((o) => { if (o !== i) o.checked = false; }); upd(); }));
    $$(".tela", w).forEach((b) => b.addEventListener("click", () => { if (b.classList.contains("agotado")) { notaTela.innerHTML = `<b>La tela «${esc(b.dataset.t)}» no está en stock ahora mismo</b>, así que no se puede elegir. <a target="_blank" rel="noopener" href="${waLink(`¡Hola, Lupe! 🌸\nMe gustaría una canastilla en tela *${b.dataset.t}*, pero veo que no hay stock. ¿Podrías conseguirla o hacerla con otra tela?`)}">Pregúntale a Lupe por WhatsApp</a> si puede conseguirla.`; notaTela.hidden = false; return; } notaTela.hidden = true; $$(".tela", w).forEach((x) => x.classList.toggle("on", x === b)); tela = b.dataset.t; telaImg = b.dataset.img; vis.style.opacity = 0; setTimeout(() => { vis.src = img(b.dataset.img); vis.style.opacity = 1; }, 250); upd(); }));
    upd();
  });

  /* ---------------- MODAL DE PRODUCTO + PEDIDO (sin carrito) ---------------- */
  let modal, st = {};
  const refPedido = () => { const d = new Date(); return `LUPI-${String(d.getDate()).padStart(2, "0")}${String(d.getMonth() + 1).padStart(2, "0")}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`; };
  const mailto = (a, t) => `mailto:${LUPI.email}?subject=${encodeURIComponent(a)}&body=${encodeURIComponent(t)}`;
  const enviarCorreo = async (asunto, texto, datos) => { if (!LUPI.formEndpoint) return; try { await fetch(LUPI.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ subject: asunto, message: texto, ...datos }) }); } catch {} };
  const crearModal = () => {
    modal = document.createElement("div"); modal.className = "modal"; modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("data-lenis-prevent", "");
    modal.innerHTML = `<div class="modal-fondo"></div><div class="modal-caja"><button class="modal-cerrar" aria-label="Cerrar">×</button><div class="modal-grid"><div class="galeria"></div><div class="modal-info"></div></div></div>`;
    document.body.append(modal);
    $(".modal-fondo", modal).onclick = cerrar; $(".modal-cerrar", modal).onclick = cerrar;
    addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("abierto")) cerrar(); });
  };
  function cerrar() { modal.classList.remove("abierto"); bloquear(false); if (location.hash.startsWith("#p=")) history.replaceState(null, "", location.pathname + location.search); }
  function abrir(id, directo = false) {
    const p = typeof id === "object" ? id : prodDe(id); if (!p) return;
    if (p.irA) { const [pag, h] = p.irA.split("#"); if (location.pathname.endsWith("/" + pag) && h) { document.getElementById(h)?.scrollIntoView({ behavior: "smooth", block: "start" }); history.replaceState(null, "", location.pathname + location.search + "#" + h); } else location.href = p.irA; return; }
    if (!modal) crearModal();
    st = { p, cantidad: 1, opciones: {}, ref: refPedido() };
    history.replaceState(null, "", `${location.pathname}${location.search}#p=${p.id}`);
    const g = $(".galeria", modal);
    g.innerHTML = `<div class="galeria-principal"><img src="${img(p.imgs[0])}" alt="${esc(p.nombre)}"></div>${p.imgs.length > 1 ? `<div class="miniaturas">${p.imgs.map((n, i) => `<button class="${i ? "" : "on"}" data-i="${n}" aria-label="Foto ${i + 1}"><img src="${mini(n)}" alt="" decoding="async"></button>`).join("")}</div>` : ""}`;
    $$(".miniaturas button", g).forEach((b) => (b.onclick = () => { const im = $(".galeria-principal img", g); im.src = img(b.dataset.i); im.style.animation = "none"; void im.offsetWidth; im.style.animation = ""; $$(".miniaturas button", g).forEach((x) => x.classList.toggle("on", x === b)); }));
    modal.classList.add("abierto"); bloquear(true);
    if (p.virtual) { st.opciones = p.elegidas; pDatos(); } else directo ? pOpciones() : pFicha();
    $(".modal-caja", modal).scrollTop = 0;
  }
  window.LUPI_abrir = abrir;
  const barra = (n) => `<div class="pasos-modal">${[1, 2, 3].map((i) => `<span class="${i <= n ? "on" : ""}"></span>`).join("")}</div>`;
  const medidasDe = (p) => p.medidas || (p.detalles || []).find((d) => /\d\s*(?:×|x)?\s*\d*\s*cm/i.test(d)) || "";
  const ETQ = { talla: "Talla", cuna: "Altura de la cuña", color: "Color", tela: "Tela", piezas: "¿Qué piezas?", modelo: "Modelo" };
  function pFicha() {
    const { p } = st, c = catDe(p.cat), disp = p.estado === "disponible", ops = Object.entries(p.opciones || {});
    $(".modal-info", modal).innerHTML = `${barra(1)}<span class="etiqueta">${c.nombre}</span><h2>${esc(p.nombre)}</h2>
      <div class="precio"><small>precio desde</small>${eur(p.precio)}</div><p class="desc">${esc(p.desc)}</p>
      <p class="medidas">📏 <b>Medidas:</b> ${medidasDe(p) ? esc(medidasDe(p)) : `<a target="_blank" rel="noopener" href="${waLink(`¡Hola, Lupe! 🌸
¿Qué medidas tiene *${p.nombre}*?`)}">pregúntamelas por WhatsApp</a>`}</p>
      ${(() => { const m = medidasDe(p), ds = (p.detalles || []).filter((d) => d !== m); return ds.length ? `<ul class="ficha-detalles">${ds.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>` : ""; })()}
      <div class="bloque-estado ${disp ? "" : "pedido"}">${ico(disp ? "caja" : "reloj")}<div>${disp ? "<b>Disponible ya.</b> Está hecho y sale en 24-72 h tras el pago." : `<b>Se teje para ti.</b> Plazo aproximado: ${p.plazo || "a consultar"}.<br><b>Antes de pagar, Lupe confirma contigo que puede hacerlo.</b>`}</div></div>
      <form class="form" id="f-op" novalidate>
        ${ops.map(([k, v]) => `<div class="campo"><label>${ETQ[k] || k}</label><div class="opciones-radio">${v.map((x) => k === "tela" && telaAgotada(x) ? `<label class="agotado" data-ag="${esc(x)}"><input type="radio" name="op-${k}" value="${esc(x)}" disabled><span>${esc(x)} · sin stock</span></label>` : `<label><input type="radio" name="op-${k}" value="${esc(x)}" ${st.opciones[k] === x || v.length === 1 ? "checked" : ""}><span>${esc(x)}</span></label>`).join("")}</div>${k === "tela" ? `<p class="aviso-tela" hidden></p>` : ""}</div>`).join("")}
        <div class="campo"><label>Cantidad</label><div class="cantidad"><button type="button" data-d="-1" aria-label="Menos">−</button><input id="cant" type="number" min="1" max="99" value="${st.cantidad}" aria-label="Cantidad"><button type="button" data-d="1" aria-label="Más">+</button></div></div>
        <details class="detalle-extra" ${st.perso ? "open" : ""}><summary>${p.personalizable ? "Cuéntame cómo la quieres" : "¿Algún detalle o personalización?"} <span class="opc">(opcional)</span></summary><textarea id="perso" placeholder="${p.personalizable ? "Colores, fecha del evento… Las fotos me las mandas luego por WhatsApp." : "Un color distinto, para cuándo lo necesitas…"}">${esc(st.perso || "")}</textarea></details>
        <div class="total"><span>Precio orientativo</span><strong id="t-op">${eur(p.precio * st.cantidad)}</strong></div>
        ${disp ? `<button class="btn btn-primario btn-full" type="submit">Lo quiero · Continuar ${ico("flecha", "fl")}</button>
        <p class="nota-form" style="text-align:center">Sin registro. Esto es solo una orden de pedido: no queda en firme hasta que se abona.</p>
        <a class="btn btn-borde btn-full btn-sm" target="_blank" rel="noopener" href="${waLink(`¡Hola, Lupe! 🌸\nTengo una pregunta sobre *${p.nombre}*, que he visto en tu web:\n`)}">${ico("wa")} Prefiero preguntar antes</a>`
        : `<p class="nota-form aviso-encargo"><b>Esta pieza se hace por encargo.</b> Escribe primero a Lupe: ella te confirma si puede hacerla y en qué plazo. <b>Hasta entonces no se puede pedir ni pagar desde aquí.</b></p>
        <a class="btn btn-wa btn-full" id="preguntar-lupe" target="_blank" rel="noopener" href="${waLink(`¡Hola, Lupe! 🌸\nQuiero preguntarte por *${p.nombre}*, que he visto en tu web:\n`)}">${ico("wa")} Preguntar a Lupe si puede hacerlo</a>
        <button class="btn btn-full btn-sm btn-bloqueado" type="submit" aria-disabled="true">Lo quiero · Continuar ${ico("flecha", "fl")}</button>`}
      </form>`;
    const cant = $("#cant"), t = $("#t-op");
    const selOps = () => Object.fromEntries(ops.map(([k]) => [k, $(`input[name="op-${k}"]:checked`, modal)?.value]));
    const upd = () => { st.cantidad = Math.max(1, Math.min(99, +cant.value || 1)); cant.value = st.cantidad; t.textContent = eur(precioDe(p, selOps()) * st.cantidad); };
    $$(".cantidad button", modal).forEach((b) => (b.onclick = () => { cant.value = +cant.value + +b.dataset.d; upd(); }));
    cant.oninput = upd;
    if (p.variantes) $$(".opciones-radio input", modal).forEach((r) => r.addEventListener("change", upd));
    $$("label.agotado", modal).forEach((l) => l.addEventListener("click", (e) => {
      e.preventDefault();
      const n = $(".aviso-tela", modal); if (!n) return;
      n.innerHTML = `<b>La tela «${esc(l.dataset.ag)}» no está en stock ahora mismo</b>, así que no se puede elegir. <a target="_blank" rel="noopener" href="${waLink(`¡Hola, Lupe! 🌸\nMe gusta *${p.nombre}* en la tela *${l.dataset.ag}*, pero veo que no hay stock. ¿Podrías conseguirla o hacerlo con otra tela?`)}">Pregúntale a Lupe por WhatsApp</a> si puede conseguirla.`;
      n.hidden = false;
    }));
    const preg = $("#preguntar-lupe");
    if (preg) preg.addEventListener("click", () => {
      const sel = ops.map(([k]) => { const r = $(`input[name="op-${k}"]:checked`, modal); return r ? `• ${ETQ[k] || k}: ${r.value}` : ""; }).filter(Boolean);
      const det = ($("#perso")?.value || "").trim();
      preg.href = waLink([`¡Hola, Lupe! 🌸`, `Quiero preguntarte por *${p.nombre}*, que he visto en tu web:`, ...sel, `• Cantidad: ${cant.value}`, ...(det ? [`• Detalles: ${det}`] : []), "", "¿Puedes hacerla y en qué plazo? Todavía no he pagado nada. ¡Gracias! 😊"].join("\n"));
    });
    $("#f-op").onsubmit = (e) => {
      e.preventDefault();
      if (!disp) { toast("Esta pieza es por encargo: escribe primero a Lupe para que confirme si puede hacerla. Aún no se puede pedir ni pagar."); return; }
      for (const [k] of ops) { const r = $(`input[name="op-${k}"]:checked`, modal); if (!r) { toast(`Elige ${k === "talla" ? "una talla" : k === "piezas" ? "las piezas" : k === "tela" ? "una tela" : k === "cuna" ? "la altura de la cuña" : "un " + (ETQ[k] || k).toLowerCase()}`); $(`input[name="op-${k}"]`, modal).closest(".campo").scrollIntoView({ behavior: "smooth", block: "center" }); return; } st.opciones[k] = r.value; }
      st.perso = $("#perso").value.trim(); pDatos();
    };
  }
  const pOpciones = pFicha;
  function pDatos() {
    const d = { ...JSON.parse(store.get("lupi-cliente") || "{}"), ...(st.cliente || {}) };
    $(".modal-info", modal).innerHTML = `${barra(2)}<span class="etiqueta">Paso 2 de 3 · Tus datos</span><h2 style="font-size:1.9rem">¿A quién se lo envío?</h2>
      <form class="form" id="f-datos">
        <div class="form-2"><div class="campo"><label for="c-nombre">Nombre</label><input id="c-nombre" required autocomplete="name" value="${esc(d.nombre)}" placeholder="Tu nombre"></div>
        <div class="campo"><label for="c-tel">Móvil (Bizum/WhatsApp)</label><input id="c-tel" required type="tel" autocomplete="tel" inputmode="tel" pattern="[0-9 +]{9,15}" value="${esc(d.tel)}" placeholder="600 000 000"></div></div>
        <div class="campo"><label for="c-email">Email <span class="opc">(opcional)</span></label><input id="c-email" type="email" autocomplete="email" value="${esc(d.email)}" placeholder="tu@email.com"></div>
        <div class="campo"><label>Entrega</label><div class="opciones-radio"><label><input type="radio" name="entrega" value="envio" ${d.entrega !== "recogida" ? "checked" : ""}><span>📦 Envío a casa</span></label><label><input type="radio" name="entrega" value="recogida" ${d.entrega === "recogida" ? "checked" : ""}><span>🤝 Recojo en Cádiz</span></label></div></div>
        <div id="bloque-dir" class="form"><div class="campo"><label for="c-dir">Dirección</label><input id="c-dir" autocomplete="street-address" value="${esc(d.dir)}" placeholder="Calle, número, piso"></div>
          <div class="form-2"><div class="campo"><label for="c-cp">Código postal</label><input id="c-cp" autocomplete="postal-code" inputmode="numeric" value="${esc(d.cp)}" placeholder="11000"></div><div class="campo"><label for="c-ciudad">Población</label><input id="c-ciudad" autocomplete="address-level2" value="${esc(d.ciudad)}" placeholder="Cádiz"></div></div></div>
        <div class="campo"><label>${st.p.estado === "disponible" ? "¿Cómo prefieres pagar?" : "¿Cómo prefieres pagar? <span class=\"opc\">(solo cuando Lupe te lo confirme)</span>"}</label><div class="opciones-radio"><label><input type="radio" name="pago" value="Bizum" ${d.pago !== "Transferencia" ? "checked" : ""}><span>Bizum</span></label><label><input type="radio" name="pago" value="Transferencia" ${d.pago === "Transferencia" ? "checked" : ""}><span>Transferencia</span></label></div></div>
        <label style="display:flex;gap:10px;align-items:flex-start;font-size:.86rem;color:var(--tinta-suave)"><input type="checkbox" required style="margin-top:4px;accent-color:var(--peonia)"> Acepto que Lupiartesanía use estos datos solo para gestionar mi pedido.</label>
        <button class="btn btn-primario btn-full" type="submit">Revisar pedido ${ico("flecha", "fl")}</button><button class="btn btn-borde btn-full btn-sm" type="button" id="volver">← Atrás</button></form>`;
    const dir = $("#bloque-dir");
    const sync = () => { const env = $('input[name="entrega"]:checked').value === "envio"; dir.style.display = env ? "" : "none"; $$("input", dir).forEach((i) => (i.required = env)); };
    $$('input[name="entrega"]').forEach((r) => (r.onchange = sync)); sync();
    $("#volver").onclick = st.p.virtual ? cerrar : pOpciones;
    $("#f-datos").onsubmit = (e) => {
      e.preventDefault(); if (!e.target.reportValidity()) return;
      st.cliente = { nombre: $("#c-nombre").value.trim(), tel: $("#c-tel").value.trim(), email: $("#c-email").value.trim(), entrega: $('input[name="entrega"]:checked').value, dir: $("#c-dir").value.trim(), cp: $("#c-cp").value.trim(), ciudad: $("#c-ciudad").value.trim(), pago: $('input[name="pago"]:checked').value };
      store.set("lupi-cliente", JSON.stringify(st.cliente)); pResumen();
    };
  }
  const texto = (pagado = false) => {
    const { p, cantidad, opciones, perso, cliente: c, ref } = st;
    const lineas = Object.entries(opciones).map(([k, v]) => `• ${ETQ[k] || k}: ${v}`);
    lineas.push(`• Cantidad: ${cantidad}`);
    if (perso) lineas.push(`• Detalles: ${perso}`);
    const estado = p.estado === "disponible" ? "disponible ya" : `bajo pedido, ${p.plazo || "plazo a consultar"}`;
    return [
      "¡Hola, Lupe! 🌸",
      "Quiero hacer este pedido desde tu web:",
      "",
      `*${p.nombre}*`,
      ...lineas,
      `• Precio orientativo: ${eur(precioDe(p, opciones) * cantidad)} (${estado})`,
      ...(c.entrega === "envio" ? [`• Envío: ${eur(LUPI.envioFijo)} (precio fijo)`] : []),
      "",
      "*Mis datos*",
      `• Nombre: ${c.nombre}`,
      `• Móvil: ${c.tel}`,
      ...(c.email ? [`• Email: ${c.email}`] : []),
      c.entrega === "envio" ? `• Envío a: ${c.dir}, ${c.cp} ${c.ciudad}` : "• Lo recojo en Cádiz",
      `• Pago: ${c.pago}`,
      "",
      `Referencia del pedido: *${ref}*`,
      "",
      ...(pagado ? [`✅ *Ya he pagado ${eur(precioDe(p, opciones) * cantidad + (c.entrega === "envio" ? LUPI.envioFijo : 0))} por Bizum* (${c.entrega === "envio" ? `incluye ${eur(LUPI.envioFijo)} de envío` : "recogida en Cádiz"}) con esa referencia en el concepto.`, "¡Muchas gracias! 😊"] : [...(p.estado === "disponible" ? ["Sé que esto es solo una orden de pedido y que no queda en firme hasta que lo pague.", "¿Me confirmas que está disponible y me pasas los datos para pagar? ¡Muchas gracias! 😊"] : ["Entiendo que es un encargo: *no he pagado nada* y espero a que me confirmes si puedes hacerlo y en qué plazo.", "Cuando me lo confirmes, te hago el pago. ¡Muchas gracias! 😊"])]),
    ].join("\n");
  };
  function pResumen() {
    const { p, cantidad, opciones, cliente: c, ref } = st, envio = c.entrega === "envio" ? LUPI.envioFijo : 0, base = precioDe(p, opciones) * cantidad;
    const directo = !!LUPI.pagoDirecto && p.estado === "disponible" && c.pago === "Bizum";
    if (directo) store.set("lupi-pendiente", JSON.stringify({ id: p.id, cantidad, opciones, perso: st.perso, cliente: c, ref, t: Date.now() }));
    $(".modal-info", modal).innerHTML = `${barra(3)}<span class="etiqueta">Paso 3 de 3 · Enviar pedido</span><h2 style="font-size:1.9rem">Revisa y envía</h2>
      <div class="resumen"><dl><dt>Referencia</dt><dd><span class="ref-pedido">${ref}</span></dd><dt>Pieza</dt><dd>${esc(p.nombre)}${cantidad > 1 ? ` × ${cantidad}` : ""}</dd>
        ${Object.entries(opciones).map(([k, v]) => `<dt>${ETQ[k] || k}</dt><dd>${esc(v)}</dd>`).join("")}${st.perso ? `<dt>Detalles</dt><dd>${esc(st.perso)}</dd>` : ""}
        <dt>Para</dt><dd>${esc(c.nombre)} · ${esc(c.tel)}</dd><dt>Entrega</dt><dd>${c.entrega === "envio" ? `${esc(c.dir)}, ${esc(c.cp)} ${esc(c.ciudad)}` : "Recogida en Cádiz"}</dd><dt>Pago</dt><dd>${c.pago}</dd></dl>
        <div class="total"><span>${directo ? "A pagar ahora" : "Total orientativo"}${envio ? ` <small style="color:var(--tinta-suave)">(${eur(base)} + ${eur(envio)} de envío)</small>` : ""}</span><strong>${eur(base + envio)}</strong></div></div>
      <div class="aviso-firme"><b>⚠️ Esto es una orden de pedido, no un pedido en firme.</b> El pedido solo queda confirmado cuando se abona. No se envía ni se prepara ningún pedido solo con la orden o con el número de referencia.${directo ? "" : " <b>No hagas ningún pago hasta que Lupe te lo confirme.</b>"}</div>
      ${directo ? `<div class="pago-directo"><span class="etiqueta">Pago directo por Bizum</span><p>Esta pieza está <b>lista para enviar</b>. Haz el Bizum y avisa a Lupe:</p>
        <dl><dt>Bizum al</dt><dd><b>${LUPI.bizum.replace(/(\d{3})(\d{2})(\d{2})(\d{2})/, "$1 $2 $3 $4")}</b></dd><dt>Importe</dt><dd><b>${eur(base + envio)}</b>${envio ? ` <small>(incluye ${eur(envio)} de envío)</small>` : ""}</dd><dt>Concepto</dt><dd><span class="ref-pedido">${ref}</span> <button type="button" class="copiar-ref" id="copiar-ref">Copiar</button></dd></dl>
        <small class="pd-aviso">📲 Haz el Bizum y <b>vuelve aquí</b> para pulsar el botón verde. Si te pierdes o cierras esta página, tu pedido queda guardado en este móvil, o escribe a <a href="${waLink(`¡Hola, Lupe! He hecho un Bizum con la referencia ${ref}`)}" target="_blank" rel="noopener">Lupe por WhatsApp</a> con tu referencia.</small></div>` : `<p class="nota-form" style="margin:14px 0 18px">${p.estado === "disponible" ? "Todavía <b>no pagas nada</b>. Lupe revisa tu pedido y te confirma los datos para el pago." : "Esta pieza se hace por encargo, así que <b>no hay que pagar nada ahora</b>. Lupe primero confirma contigo si puede hacerla y en qué plazo, y <b>solo entonces</b> te pasa los datos para pagar."}</p>`}
      <a class="btn btn-wa btn-full" id="enviar-wa" target="_blank" rel="noopener" href="${waLink(texto(directo))}">${ico("wa")} ${directo ? "Ya he pagado · avisar a Lupe" : "Enviar pedido por WhatsApp"}</a>
      <a class="btn btn-borde btn-full btn-sm" style="margin-top:10px" id="enviar-mail" href="${mailto(`Pedido ${ref} · ${p.nombre}`, texto(directo).replace(/\*/g, ""))}">${ico("mail")} Prefiero enviarlo por email</a>
      <button class="btn btn-borde btn-full btn-sm" style="margin-top:10px" type="button" id="volver">← Modificar datos</button>`;
    $("#volver").onclick = pDatos;
    const cr = $("#copiar-ref"); if (cr) cr.onclick = () => { navigator.clipboard?.writeText(ref); cr.textContent = "¡Copiado!"; };
    const fin = (canal) => { quitarPendiente(); enviarCorreo(`Pedido ${ref} · ${p.nombre}`, texto(directo).replace(/\*/g, ""), { ref, canal, ...c }); setTimeout(() => pExito(canal), 400); };
    $("#enviar-wa").addEventListener("click", () => fin("WhatsApp")); $("#enviar-mail").addEventListener("click", () => fin("email"));
  }
  function pExito(canal) {
    const { ref, cliente: c, p, cantidad, opciones } = st;
    const directo = !!LUPI.pagoDirecto && p.estado === "disponible" && c.pago === "Bizum";
    const total = eur(precioDe(p, opciones) * cantidad + (c.entrega === "envio" ? LUPI.envioFijo : 0));
    const salida = c.entrega === "envio" ? "Tu pieza sale hacia tu casa en 24-72 h." : "Lupe te avisa para que la recojas en Cádiz.";
    const pasos = directo
      ? [`Lupe comprueba que le ha llegado tu Bizum de <strong>${total}</strong> con la referencia <span class="ref-pedido">${ref}</span> y te lo confirma por WhatsApp (normalmente esa misma tarde).`, "Con el pago confirmado, <strong>tu pedido queda en firme</strong> y ella prepara tu pieza.", salida]
      : [p.estado === "disponible" ? "Lupe revisa tu pedido y te responde (normalmente esa misma tarde)." : "Lupe mira si puede hacer tu pieza en lo que pides y en qué plazo, y te responde (normalmente esa misma tarde).", p.estado === "disponible" ? `Te confirma el total y te pasa los datos del <strong>${c.pago}</strong>. Pon <span class="ref-pedido">${ref}</span> en el concepto.` : `<strong>Solo si puede hacerla</strong>, te confirma el total y te pasa los datos del <strong>${c.pago}</strong>. <strong>No pagues antes de que te lo confirme.</strong> Después, pon <span class="ref-pedido">${ref}</span> en el concepto.`, `Cuando se recibe el pago, el pedido queda en firme. ${p.estado === "disponible" ? salida : "Entonces empieza a tejer tu pieza y te va enseñando cómo queda."}`];
    const aviso = directo
      ? `<b>⚠️ Recuerda:</b> tu pedido <b>queda en firme cuando Lupe confirme que ha recibido el Bizum</b>. Guarda la referencia por si hace falta.`
      : p.estado === "disponible"
        ? `<b>⚠️ Recuerda:</b> esto es solo una orden de pedido. <b>No queda en firme hasta que se abone</b> y no se envía nada solo con la referencia.`
        : `<b>⚠️ Recuerda:</b> esto es solo una orden de pedido y <b>todavía no tienes que pagar nada</b>. Lupe primero confirma si puede hacerla. <b>No queda en firme hasta que se abone</b> y no se hace ni se envía nada solo con la referencia.`;
    $(".modal-info", modal).innerHTML = `<div class="exito"><div class="circulo">${ico("check")}</div><span class="script" style="font-size:3rem">¡Gracias, ${esc(c.nombre.split(" ")[0])}!</span>
      <h2 style="font-size:1.6rem;margin-top:.4em">${directo ? "Tu aviso de pago" : "Tu orden de pedido"} <span class="ref-pedido">${ref}</span> va camino de Lupe</h2>
      <div class="aviso-firme">${aviso}</div>
      <p class="desc">¿No se abrió ${canal === "WhatsApp" ? "WhatsApp" : "tu correo"}? Pulsa aquí y te lo dejo escrito otra vez:</p>
      ${canal === "WhatsApp" ? `<a class="btn btn-wa btn-full btn-sm" target="_blank" rel="noopener" href="${waLink(texto(directo))}">${ico("wa")} Abrir WhatsApp de nuevo</a>` : `<a class="btn btn-borde btn-full btn-sm" href="${mailto(`Pedido ${ref} · ${p.nombre}`, texto(directo).replace(/\*/g, ""))}">${ico("mail")} Abrir el correo de nuevo</a>`}
      <div class="siguiente">${pasos.map((t, k) => `<div style="--k:${k}"><b>${k + 1}</b><span>${t}</span></div>`).join("")}</div>
      <button class="btn btn-primario btn-full" id="seguir">Seguir mirando</button></div>`;
    $("#seguir").onclick = cerrar; confeti();
  }
  function confeti() {
    if (reduce) return;
    const cv = document.createElement("canvas"); cv.className = "confeti"; document.body.append(cv);
    const ctx = cv.getContext("2d"); cv.width = innerWidth; cv.height = innerHeight;
    const cols = ["#D6456E", "#F3A9BC", "#8FB39B", "#E3A33B", "#9E3A7A", "#F9DCCB"];
    const ps = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight * 0.45, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 16 - 4, r: Math.random() * 6.3, s: 5 + Math.random() * 7, c: cols[(Math.random() * cols.length) | 0], f: Math.random() < 0.5 }));
    let t = 0;
    const loop = () => { t++; ctx.clearRect(0, 0, cv.width, cv.height); ps.forEach((p) => { p.vy += 0.38; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += 0.12; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; if (p.f) { ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 6.3); ctx.fill(); } else ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); }); if (t < 170) requestAnimationFrame(loop); else cv.remove(); };
    loop();
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-abrir]"); if (a) { e.preventDefault(); abrir(a.dataset.abrir); return; }
    const b = e.target.closest("[data-pedir]"); if (b) { e.preventDefault(); abrir(b.dataset.pedir, true); }
  });
  /* pedido pendiente de pago: se recupera si la clienta sale a hacer el Bizum */
  const quitarPendiente = () => { try { localStorage.removeItem("lupi-pendiente"); } catch {} };
  const pendiente = () => { try { const d = JSON.parse(store.get("lupi-pendiente") || "null"); return d && prodDe(d.id) && Date.now() - d.t < 48 * 36e5 ? d : null; } catch { return null; } };
  const avisoPendiente = () => {
    const d = pendiente(); if (!d || document.querySelector(".aviso-pendiente")) return;
    const el = document.createElement("div"); el.className = "aviso-pendiente";
    el.innerHTML = `<div><b>Tienes una orden de pedido pendiente de pago</b><span>${esc(prodDe(d.id).nombre)} · <span class="ref-pedido">${esc(d.ref)}</span></span></div><div class="ap-bt"><button type="button" class="btn btn-primario btn-sm" id="ap-seguir">Continuar</button><button type="button" id="ap-quitar" aria-label="Descartar pedido">Descartar</button></div>`;
    document.body.append(el); requestAnimationFrame(() => el.classList.add("ver"));
    $("#ap-quitar").onclick = () => { quitarPendiente(); el.remove(); };
    $("#ap-seguir").onclick = () => { el.remove(); abrir(d.id); Object.assign(st, { cantidad: d.cantidad, opciones: d.opciones, perso: d.perso, cliente: d.cliente, ref: d.ref }); pResumen(); };
  };
  if (!/^#p=/.test(location.hash)) setTimeout(avisoPendiente, introOn ? 3200 : 900);
  const m = location.hash.match(/^#p=([\w-]+)/); if (m) setTimeout(() => abrir(m[1]), introOn ? 2700 : 300);

  /* ---------------- encargo a medida ---------------- */
  const fe = $("#f-encargo");
  if (fe) {
    const pre = new URLSearchParams(location.search).get("tipo");
    if (pre) { const r = $(`input[name="tipo"][value="${CSS.escape(pre)}"]`, fe); if (r) r.checked = true; }
    $$("[data-tipo]").forEach((a) => a.addEventListener("click", () => { const r = $(`input[name="tipo"][value="${CSS.escape(a.dataset.tipo)}"]`, fe); if (r) r.checked = true; }));
    fe.onsubmit = (e) => {
      e.preventDefault(); if (!fe.reportValidity()) return;
      const v = (id) => $("#" + id, fe).value.trim(), tipo = $('input[name="tipo"]:checked', fe)?.value || "Otro", ref = refPedido().replace("LUPI", "ENC");
      const fecha = v("e-fecha") ? v("e-fecha").split("-").reverse().join("/") : "";
      const t = ["¡Hola, Lupe! 🌸", "Me gustaría hacerte un encargo a medida:", "", `*${tipo}*`, `• Mi idea: ${v("e-idea")}`, `• Colores: ${v("e-colores") || "a decidir contigo"}`, `• Lo necesito para: ${fecha || "sin prisa"}`, `• Presupuesto: ${v("e-presu") || "prefiero que me orientes"}`, "", "*Mis datos*", `• Nombre: ${v("e-nombre")}`, `• Móvil: ${v("e-tel")}`, ...(v("e-email") ? [`• Email: ${v("e-email")}`] : []), "", `Referencia: *${ref}*`, "Ahora te mando fotos de referencia por aquí. ¡Gracias! 😊"].join("\n");
      enviarCorreo(`Encargo ${ref} · ${tipo}`, t.replace(/\*/g, ""), { ref });
      window.open(waLink(t), "_blank", "noopener");
      const ok = $("#encargo-ok"); ok.hidden = false; $(".ref-pedido", ok).textContent = ref; lenis ? lenis.scrollTo(ok, { offset: -200 }) : ok.scrollIntoView({ behavior: "smooth", block: "center" }); confeti();
    };
  }

  /* ---------------- botones flotantes + burbuja ---------------- */
  const wa = $(".fr-wa");
  if (wa && !reduce) setInterval(() => { if (!wa.classList.contains("on")) return; wa.classList.remove("ring"); void wa.offsetWidth; wa.classList.add("ring"); }, 15000);
  const burbuja = $(".fr-burbuja");
  if (burbuja && !store.get("lupi-burbuja", sessionStorage)) {
    const frases = (burbuja.dataset.frases || "¿Dudas con un pedido? Escríbeme 🌸").split("|");
    let k = 0, t1, t2;
    const ver = () => { $("span", burbuja).textContent = frases[k++ % frases.length]; burbuja.classList.add("ver"); t2 = setTimeout(ocultar, 8000); };
    const ocultar = () => { burbuja.classList.remove("ver"); t1 = setTimeout(ver, 26000); };
    t1 = setTimeout(ver, introOn ? 9000 : 6000);
    $("button", burbuja).onclick = () => { clearTimeout(t1); clearTimeout(t2); burbuja.classList.remove("ver"); store.set("lupi-burbuja", "1", sessionStorage); };
  }

  /* saludo para quien llega desde Instagram */
  if ((/instagram/i.test(document.referrer) || /[?&](ref|utm_source)=ig/i.test(location.search)) && !store.get("lupi-ig", sessionStorage)) {
    store.set("lupi-ig", "1", sessionStorage);
    setTimeout(() => toast("👋 ¡Hola! Vienes de Instagram: aquí lo tienes todo ordenado 🌸"), introOn ? 4200 : 1200);
  }
})();

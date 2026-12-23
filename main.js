const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/* ---------------- Preparación del texto (antes de clonar) ---------------- */
// Parte el texto en palabras y letras; el lector de pantalla sigue leyendo la frase entera
function split(el) {
  el.setAttribute("aria-label", el.textContent.trim());
  el.classList.add("is-split");
  [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).forEach((node) => {
    const out = document.createDocumentFragment();
    node.data.trim().split(/\s+/).forEach((w, i) => {
      if (i) out.append(" ");
      const word = document.createElement("span");
      word.className = "word";
      word.setAttribute("aria-hidden", "true");
      for (const c of w) {
        const char = document.createElement("span");
        char.className = "char";
        char.dataset.char = c;
        const piece = document.createElement("span");
        piece.className = "char__piece";
        piece.textContent = c;
        char.append(piece);
        word.append(char);
      }
      out.append(word);
    });
    node.replaceWith(out);
  });
}
$$("[data-measure], .contact__mail").forEach(split);

// Prisma de dos caras para enlaces y descripciones
const rolls = $$(".nav__links a, .nav__name, .contact__foot a, .row p");
rolls.forEach((el) => {
  const text = el.textContent;
  el.innerHTML =
    '<span class="roll"><span class="roll__box"><span class="roll__face"></span><span class="roll__face" aria-hidden="true"></span></span></span>';
  $$(".roll__face", el).forEach((f) => (f.textContent = text));
});

/* ---------------- Tapete: clona la cara real de cada bloque ---------------- */
const SVG = "http://www.w3.org/2000/svg";
const svgEl = (tag, attrs, text) => {
  const el = document.createElementNS(SVG, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  if (text !== undefined) el.textContent = text;
  return el;
};

const blocks = $$(".cuttable").map((root) => {
  const face = $(".face", root);
  const mat = document.createElement("div");
  mat.className = "mat mat-bg";
  mat.inert = true;
  mat.setAttribute("aria-hidden", "true");
  const marks = svgEl("svg", { class: "marks" });
  mat.append(face.cloneNode(true), marks);
  root.append(mat);
  return { root, face, mat, marks };
});

/* ---------------- Medidas reales, leídas del DOM ---------------- */
const ctx = document.createElement("canvas").getContext("2d");

function measure({ root, face, marks }) {
  const o = root.getBoundingClientRect();
  const out = [];

  $$("[data-measure]", face).forEach((el) => {
    const cs = getComputedStyle(el);
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const cap = ctx.measureText("H").actualBoundingBoxAscent;

    // un elemento en línea sin altura se apoya justo en la línea base
    const probe = document.createElement("span");
    probe.style.cssText = "display:inline-block;width:0;height:0";
    el.prepend(probe);
    const firstBase = probe.getBoundingClientRect().bottom - o.top;
    probe.remove();

    // agrupa las palabras por la línea en la que han caído
    const lines = new Map();
    let firstTop;
    $$(".word", el).forEach((word) => {
      const r = word.getBoundingClientRect();
      firstTop ??= r.top;
      const key = Math.round(r.top - firstTop);
      if (!lines.has(key)) lines.set(key, []);
      lines.get(key).push(r);
    });

    lines.forEach((words, offset) => {
      const base = Math.round(firstBase + offset);
      const top = Math.round(base - cap);
      out.push(svgEl("line", { class: "guide", x1: 0, x2: o.width, y1: base, y2: base }));
      out.push(svgEl("line", { class: "guide", x1: 0, x2: o.width, y1: top, y2: top }));
      words.forEach((r) => {
        const w = Math.round(r.width);
        out.push(svgEl("rect", { x: Math.round(r.left - o.left), y: top, width: w, height: base - top }));
        out.push(svgEl("text", { x: r.right - o.left, y: top - 7, "text-anchor": "end" }, w));
      });
      // altura de la mayúscula, a la derecha de la línea
      const hx = Math.round(words.at(-1).right - o.left + 12);
      out.push(svgEl("line", { x1: hx, x2: hx, y1: top, y2: base }));
      out.push(svgEl("line", { x1: hx - 4, x2: hx + 5, y1: top, y2: top }));
      out.push(svgEl("line", { x1: hx - 4, x2: hx + 5, y1: base, y2: base }));
      out.push(svgEl("text", { x: hx + 8, y: (top + base) / 2 + 4 }, base - top));
    });
  });

  marks.replaceChildren(...out);
}
const measureAll = () => blocks.forEach(measure);
document.fonts.ready.then(measureAll);
addEventListener("resize", measureAll);

/* ---------------- Hero: la cuchilla ---------------- */
const hero = $(".hero");
const blade = document.createElement("div");
blade.className = "blade";
blade.tabIndex = 0;
blade.setAttribute("role", "slider");
blade.setAttribute("aria-label", "Reveal the structure behind the page");
blade.setAttribute("aria-valuemin", 0);
blade.setAttribute("aria-valuemax", 100);
blade.innerHTML =
  '<span class="blade__grip"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg></span>';
hero.append(blade);

let revealed = 0; // % de estructura a la vista
function reveal(v) {
  // margen para que el tirador nunca salga de la pantalla
  const edge = (32 / hero.clientWidth) * 100;
  revealed = clamp(v, edge, 100 - edge);
  hero.style.setProperty("--cut", `${100 - revealed}%`);
  blade.setAttribute("aria-valuenow", Math.round(revealed));
}

const fromPointer = (e) => 100 - (e.clientX / hero.clientWidth) * 100;
blade.addEventListener("pointerdown", (e) => {
  if (e.button) return;
  blade.setPointerCapture(e.pointerId);
  hero.classList.add("is-dragging");
});
blade.addEventListener("pointermove", (e) => blade.hasPointerCapture(e.pointerId) && reveal(fromPointer(e)));
blade.addEventListener("lostpointercapture", () => hero.classList.remove("is-dragging"));
blade.addEventListener("keydown", (e) => {
  const to = { ArrowLeft: revealed + 5, ArrowUp: revealed + 5, ArrowRight: revealed - 5, ArrowDown: revealed - 5, Home: 0, End: 100 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  reveal(to);
});
// si se navega con teclado a un enlace tapado por el tapete, se destapa
$(".face", hero).addEventListener("focusin", (e) => {
  if (!e.target.matches(":focus-visible")) return;
  const right = (e.target.getBoundingClientRect().right / hero.clientWidth) * 100;
  if (right > 100 - revealed) reveal(0);
});

// primer corte, al cargar
document.fonts.ready.then(() => {
  hero.style.transitionDuration = "1.6s";
  hero.addEventListener("transitionend", () => (hero.style.transitionDuration = ""), { once: true });
  requestAnimationFrame(() => reveal(hero.clientWidth > 700 ? 44 : 40));
});

/* ---------------- Trabajos: el corte sigue al ratón ---------------- */
if (matchMedia("(hover: hover)").matches) {
  $$(".row").forEach((row) => {
    const move = (e) => row.style.setProperty("--cut", `${(e.clientX / row.clientWidth) * 100}%`);
    row.addEventListener("pointerenter", move);
    row.addEventListener("pointermove", move);
    row.addEventListener("pointerleave", () => row.style.setProperty("--cut", "100%"));
  });
}

/* ---------------- Hovers con GSAP ---------------- */
const canHover = matchMedia("(hover: hover)").matches;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// La cara real recibe el ratón; su copia en el tapete tiene que imitarla
const twin = (el) => {
  const block = blocks.find((b) => b.face.contains(el));
  if (!block) return [el];
  const path = [];
  for (let n = el; n !== block.face; n = n.parentNode) path.unshift([...n.parentNode.children].indexOf(n));
  return [el, path.reduce((n, i) => n.children[i], $(".face", block.mat))];
};

if (canHover) {
  rolls.forEach((el) => {
    const both = twin(el);
    const zone = el.closest(".row") || el;
    const toggle = (on) => both.forEach((n) => n.classList.toggle("is-hover", on));
    zone.addEventListener("pointerenter", () => toggle(true));
    zone.addEventListener("pointerleave", () => toggle(false));
    el.addEventListener("focus", () => el.matches(":focus-visible") && toggle(true));
    el.addEventListener("blur", () => toggle(false));
  });
}

/* Letras recortadas: las cercanas al ratón se levantan del tapete */
function liftLetters(zone, el) {
  const size = () => parseFloat(getComputedStyle(el).fontSize);
  let em = size();
  const letters = $$(".char", el).map((char) => {
    const chars = twin(char);
    const pieces = chars.map((c) => c.firstElementChild);
    gsap.set(pieces, { transformPerspective: 700 });
    const to = (p) => gsap.quickTo(pieces, p, { duration: 0.6, ease: "power3" });
    return { char, chars, up: false, y: to("y"), z: to("z"), rx: to("rotationX"), ry: to("rotationY") };
  });
  const locate = () => {
    em = size();
    letters.forEach((l) => {
      const r = l.char.getBoundingClientRect();
      l.cx = r.left + r.width / 2 + scrollX;
      l.cy = r.top + r.height / 2 + scrollY;
    });
  };
  const place = (l, k, dx, dy) => {
    if (!k && !l.up) return;
    l.up = k > 0;
    l.chars.forEach((c) => c.classList.toggle("is-up", l.up));
    l.y(-0.14 * em * k);
    l.z(60 * k);
    l.rx(38 * k * dy);
    l.ry(-46 * k * dx);
  };
  zone.addEventListener("pointerenter", locate);
  zone.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const reach = em * 1.35;
    const dragging = zone.classList.contains("is-dragging");
    letters.forEach((l) => {
      const dx = (e.pageX - l.cx) / reach;
      const dy = (e.pageY - l.cy) / reach;
      const k = dragging ? 0 : Math.max(0, 1 - Math.hypot(dx, dy));
      place(l, k, dx, dy);
    });
  });
  zone.addEventListener("pointerleave", () => letters.forEach((l) => place(l, 0, 0, 0)));
}

/* Botón: el relleno entra y sale por donde lo hace el ratón, y se inclina */
function cutButton(button) {
  const label = document.createElement("span");
  label.className = "button__label";
  label.append(...button.childNodes);
  const fill = document.createElement("span");
  fill.className = "button__fill mat-bg";
  button.append(fill, label);
  button.classList.add("has-fill");

  gsap.set(button, { transformPerspective: 500 });
  const rx = gsap.quickTo(button, "rotationX", { duration: 0.5, ease: "power3" });
  const ry = gsap.quickTo(button, "rotationY", { duration: 0.5, ease: "power3" });
  const at = (e) => {
    const r = button.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
  };
  const closed = (e) => (at(e).x < 0 ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)");
  button.addEventListener("pointerenter", (e) =>
    gsap.fromTo(fill, { clipPath: closed(e) }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "power3.out", overwrite: true })
  );
  button.addEventListener("pointermove", (e) => {
    const p = at(e);
    rx(-p.y * 32);
    ry(p.x * 32);
  });
  button.addEventListener("pointerleave", (e) => {
    rx(0);
    ry(0);
    gsap.to(fill, { clipPath: closed(e), duration: 0.4, ease: "power3.out", overwrite: true });
  });
}

/* Mira con la posición real del ratón, en píxeles */
function crosshair(zone, host) {
  const cross = document.createElement("div");
  cross.className = "cross";
  cross.setAttribute("aria-hidden", "true");
  cross.innerHTML = '<i class="cross__x"></i><i class="cross__y"></i><span class="cross__label"></span><span class="cross__label cross__label--y"></span>';
  host.append(cross);
  const [vx, hy, lx, ly] = cross.children;
  zone.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = zone.getBoundingClientRect();
    const x = Math.round(e.clientX - r.left);
    const y = Math.round(e.clientY - r.top);
    cross.classList.add("is-on");
    gsap.set(vx, { x });
    gsap.set(hy, { y });
    // como en una regla: la X se lee arriba y la Y a la derecha
    lx.textContent = x;
    ly.textContent = y;
    gsap.set(lx, { x, xPercent: -50 });
    gsap.set(ly, { y, yPercent: -50 });
  });
  zone.addEventListener("pointerleave", () => cross.classList.remove("is-on"));
}

/* Interfaz por capas */
function layerStack(stage) {
  const scene = $(".stack__scene", stage);
  const tilt = $(".stack__tilt", stage);
  const layers = $$(".layer", stage);
  // separación proporcional al tamaño de la escena
  const gap = (n) => (i) => (i - 1.5) * n * scene.offsetWidth;
  gsap.set(scene, { rotationX: 14, rotationY: -20, rotationZ: 0 });
  gsap.set(layers, { z: gap(0.035) });

  const open = (on) => {
    const t = { duration: on ? 1.1 : 0.9, ease: "power3.out", overwrite: "auto" };
    gsap.to(scene, on ? { rotationX: 54, rotationY: 0, rotationZ: -34, ...t } : { rotationX: 14, rotationY: -20, rotationZ: 0, ...t });
    gsap.to(layers, { z: gap(on ? 0.36 : 0.035), stagger: on ? 0.05 : 0, ...t });
  };

  if (canHover) {
    const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.8, ease: "power3" });
    const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.8, ease: "power3" });
    stage.addEventListener("pointerenter", () => open(true));
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      rx(-((e.clientY - r.top) / r.height - 0.5) * 22);
      ry(((e.clientX - r.left) / r.width - 0.5) * 30);
    });
    stage.addEventListener("pointerleave", () => { rx(0); ry(0); open(false); });
  } else {
    // en táctil se abre sola al llegar al centro de la pantalla
    new IntersectionObserver(([e]) => open(e.isIntersecting), { rootMargin: "-30% 0px -30% 0px" }).observe(stage);
  }
}

if (window.gsap && !calm) {
  layerStack($(".stack"));
  if (canHover) {
    liftLetters(hero, $(".hero__title"));
    $$(".row").forEach((row) => liftLetters(row, $("h3", row)));
    liftLetters($(".contact"), $(".contact__mail"));
    cutButton($(".face .button"));
    crosshair(hero, $(".mat", hero));
    crosshair($(".contact"), $(".contact"));
  }
}

/* ---------------- Hora local ---------------- */
const time = $(".local-time");
const format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
const tick = () => (time.textContent = format.format(new Date()));
tick();
setInterval(tick, 10000);
$(".contact__time").hidden = false;

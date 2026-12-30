// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Everyone sits down and the steak has to move
  const AT2 = [[-70, -90, 0.24, 0.3], [50, -130, 0.3, 0.36], [20, -26, 0.36, 0.42], [120, 80, 0.48, 0.55], [130, -50, 0.54, 0.6], [-20, 66, 0.6, 0.66], [-30, 150, 0.66, 0.73]];
  function scene(p) {
    AT2.forEach(([x, y, a, b], i) => { const q = part(p, a, b), an = Math.atan2(y, x), far = 520 * (1 - q); $("d" + i).setAttribute("transform", `translate(${300 + x + Math.cos(an) * far} ${296 + y + Math.sin(an) * far}) scale(${1 + Math.sin(q * Math.PI) * 0.12})`); $("d" + i).style.opacity = q > 0 ? 1 : 0; });
    const m = part(p, 0.24, 0.42) * 0.34 + part(p, 0.48, 0.73) * 0.4 + part(p, 0.76, 0.86) * 0.26, g = part(p, 0.86, 0.93), wob = p > 0.24 && p < 0.86 ? Math.sin(p * 170) * 3 : 0; $("sk").setAttribute("transform", `translate(${300 - m * 228} ${296 + m * 210 + g * 24}) rotate(${m * -46 + wob}) scale(${1.24 - m * 0.3 - g * 0.5})`); $("sk").style.opacity = 1 - part(p, 0.9, 0.93);
    const u = part(p, 0.76, 0.86); $("dg").setAttribute("transform", `translate(92 ${690 - u * 130 + (g > 0 ? Math.sin(p * 200) * 5 : 0)}) scale(.86)`);
  }
  const AT = [0, 0.24, 0.5, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}

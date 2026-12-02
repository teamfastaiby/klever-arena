/* KLEVER ARENA — motion engine */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  /* интро */
  var intro = $(".intro");
  if (intro) {
    window.addEventListener("load", function () {
      setTimeout(function () { intro.classList.add("done"); }, reduce ? 0 : 650);
      setTimeout(function () { intro.style.display = "none"; }, reduce ? 10 : 1900);
    });
  }

  /* прогресс скролла */
  var sp = $(".sprog");
  if (sp) {
    var up = function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      sp.style.width = ((scrollY / (h || 1)) * 100).toFixed(2) + "%";
    };
    addEventListener("scroll", up, { passive: true }); up();
  }

  /* курсор */
  if (!reduce && matchMedia("(hover:hover)").matches) {
    var d1 = document.createElement("div"), d2 = document.createElement("div");
    d1.className = "cur"; d2.className = "cur-r";
    document.body.appendChild(d1); document.body.appendChild(d2);
    var x = 0, y = 0, rx = 0, ry = 0;
    addEventListener("mousemove", function (e) { x = e.clientX; y = e.clientY; });
    (function loop() {
      d1.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-50%)";
      rx += (x - rx) * 0.14; ry += (y - ry) * 0.14;
      d2.style.transform = "translate(" + rx + "px," + ry + "px) translate(-50%,-50%)";
      requestAnimationFrame(loop);
    })();
    $$("a,button,summary,.tcard,.hcard").forEach(function (el) {
      el.addEventListener("mouseenter", function () { d2.classList.add("big"); });
      el.addEventListener("mouseleave", function () { d2.classList.remove("big"); });
    });
  }

  /* меню */
  var bgb = $("#burger"), ov = $("#ov"), ox = $("#ovX");
  if (bgb && ov) {
    bgb.addEventListener("click", function () { ov.classList.add("on"); });
    if (ox) ox.addEventListener("click", function () { ov.classList.remove("on"); });
    $$("a", ov).forEach(function (a) { a.addEventListener("click", function () { ov.classList.remove("on"); }); });
  }

  /* хедер при скролле */
  var hd = $(".hd");
  if (hd) {
    var hs = function () { hd.classList.toggle("solid", scrollY > 40); };
    addEventListener("scroll", hs, { passive: true }); hs();
  }

  /* появление */
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    $$(".r").forEach(function (el) { io.observe(el); });
  } else { $$(".r").forEach(function (el) { el.classList.add("in"); }); }

  /* 3D-наклон героя от мыши */
  var scene = $(".hero__scene"), fig = $(".hero__fig"), fc = $(".float-card");
  if (scene && fig && !reduce && matchMedia("(hover:hover)").matches) {
    var tx = 0, ty = 0, cx = 0, cy = 0;
    scene.addEventListener("mousemove", function (e) {
      var r = scene.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    (function loop() {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      fig.style.transform = "translate3d(" + (cx * -18).toFixed(1) + "px," + (cy * -14).toFixed(1) + "px,0) scale(1.04)";
      if (fc) fc.style.transform = "translate3d(" + (cx * 16).toFixed(1) + "px," + (cy * 12).toFixed(1) + "px,0) rotateY(" + (cx * -6).toFixed(1) + "deg) rotateX(" + (cy * 5).toFixed(1) + "deg)";
      requestAnimationFrame(loop);
    })();
  }

  /* параллакс фото */
  var pars = $$("[data-par]");
  if (pars.length && !reduce) {
    var par = function () {
      var vh = innerHeight;
      pars.forEach(function (f) {
        var r = f.getBoundingClientRect();
        if (r.bottom < -240 || r.top > vh + 240) return;
        var k = parseFloat(f.getAttribute("data-par")) || 0.1;
        f.style.transform = "translate3d(0," + ((r.top + r.height / 2 - vh / 2) * k).toFixed(1) + "px,0)";
      });
    };
    addEventListener("scroll", par, { passive: true }); addEventListener("resize", par); par();
  }

  /* горизонтальная галерея */
  var hw = $(".hwrap"), ht = $(".htrack"), hp = $(".hprog i");
  if (hw && ht && !reduce) {
    var tick = function () {
      var r = hw.getBoundingClientRect();
      var total = hw.offsetHeight - innerHeight;
      var p = Math.max(0, Math.min(1, -r.top / (total || 1)));
      var dist = ht.scrollWidth - innerWidth + 40;
      ht.style.transform = "translate3d(" + (-p * Math.max(0, dist)).toFixed(1) + "px,0,0)";
      if (hp) hp.style.width = (p * 100).toFixed(1) + "%";
    };
    addEventListener("scroll", tick, { passive: true }); addEventListener("resize", tick); tick();
  }

  /* 3D-наклон карточек тарифов + свет за курсором */
  if (!reduce && matchMedia("(hover:hover)").matches) {
    $$(".tcard").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        c.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        c.style.transform = "rotateY(" + ((px - .5) * 9).toFixed(2) + "deg) rotateX(" + ((.5 - py) * 9).toFixed(2) + "deg) translateZ(6px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* счётчики */
  var nums = $$("[data-count]");
  if (nums.length) {
    var run = function (el) {
      var to = parseFloat(el.getAttribute("data-count")), dec = (el.getAttribute("data-dec") || "0") | 0, t0 = null;
      var step = function (t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / 1300), e = 1 - Math.pow(1 - p, 3);
        el.textContent = (to * e).toFixed(dec).replace(".", ",");
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if ("IntersectionObserver" in window && !reduce) {
      var io2 = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { run(e.target); io2.unobserve(e.target); } });
      }, { threshold: 0.6 });
      nums.forEach(function (n) { io2.observe(n); });
    } else { nums.forEach(function (n) { n.textContent = n.getAttribute("data-count"); }); }
  }

  /* магнитные кнопки */
  if (!reduce && matchMedia("(hover:hover)").matches) {
    $$("[data-mag]").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .14).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * .22).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* переходы между страницами */
  if (!reduce) {
    $$("a[href$='.html']").forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || a.target === "_blank") return;
        var href = a.getAttribute("href");
        if (!href || href.charAt(0) === "#") return;
        e.preventDefault();
        var veil = document.createElement("div");
        veil.style.cssText = "position:fixed;inset:0;z-index:9700;background:#06060A;transform:translateY(101%);transition:transform .55s cubic-bezier(.16,1,.3,1)";
        document.body.appendChild(veil);
        requestAnimationFrame(function () { veil.style.transform = "translateY(0)"; });
        setTimeout(function () { location.href = href; }, 520);
      });
    });
  }

  /* форма */
  var form = $("#lead");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var t = "Заявка с сайта — Клевер Арена\n" +
        "Телефон: " + (d.get("phone") || "") + "\n" +
        "Тариф: " + (d.get("tariff") || "") + "\n" +
        "Имя: " + (d.get("name") || "") + "\n" +
        "Комментарий: " + (d.get("msg") || "");
      window.open("https://wa.me/375291265836?text=" + encodeURIComponent(t), "_blank", "noopener");
      var o = $(".out"); if (o) o.textContent = "Открываем WhatsApp с готовым текстом…";
    });
  }
})();

/* Asa Yoga · interações do site */
(function () {
  "use strict";

  /* ---------- links de WhatsApp com mensagem pronta ---------- */
  function waLink(href, msg) {
    var base = href.split("?")[0];
    return base + "?text=" + encodeURIComponent(msg);
  }
  document.querySelectorAll("a[data-msg]").forEach(function (a) {
    a.href = waLink(a.getAttribute("href"), a.dataset.msg);
    a.target = "_blank";
    a.rel = "noopener";
  });

  /* ---------- menu mobile ---------- */
  var burger = document.querySelector(".burger");
  var nav = document.getElementById("menu");
  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  }
  burger.addEventListener("click", function () {
    setMenu(burger.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); burger.focus(); }
  });

  /* ---------- cabeçalho e botão flutuante ao rolar ---------- */
  var topbar = document.querySelector(".topbar");
  var fab = document.querySelector(".fab");
  function onScroll() {
    var y = window.scrollY;
    topbar.classList.toggle("is-scrolled", y > 8);
    fab.classList.toggle("is-visible", y > 520);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- planos: troca de período ---------- */
  var periods = ["mensal", "trimestral", "semestral", "anual"];
  var periodBtns = Array.prototype.slice.call(document.querySelectorAll(".period button"));
  var plans = document.querySelectorAll(".plan");
  var reais = function (n) { return n.toLocaleString("pt-BR"); };

  function setPeriod(period, focus) {
    var idx = periods.indexOf(period);
    periodBtns.forEach(function (b) {
      var on = b.dataset.period === period;
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    plans.forEach(function (plan) {
      var prices = plan.dataset.prices.split(",").map(Number);
      var price = prices[idx];
      var val = plan.querySelector(".val");
      if (val.textContent !== String(price)) {
        val.textContent = reais(price);
        val.classList.remove("is-bump"); void val.offsetWidth; val.classList.add("is-bump");
      }
      var save = plan.querySelector(".plan__save");
      var diff = prices[0] - price;
      save.textContent = diff > 0
        ? "economize R$ " + reais(diff) + "/mês (−" + Math.round((diff / prices[0]) * 100) + "%)"
        : "pagamento mês a mês";
      var cta = plan.querySelector(".btn");
      var freq = plan.dataset.plan.replace("x", "x por semana");
      cta.href = waLink("https://wa.me/5541988899231",
        "Olá! Tenho interesse no plano " + freq + " (" + period + ") do Asa Yoga.");
      cta.target = "_blank"; cta.rel = "noopener";
      cta.setAttribute("aria-label", "Quero o plano " + freq + ", " + period + ", R$ " + reais(price) + " por mês");
    });
  }
  periodBtns.forEach(function (b, i) {
    b.addEventListener("click", function () { setPeriod(b.dataset.period); });
    b.addEventListener("keydown", function (e) {
      var d = (e.key === "ArrowRight" || e.key === "ArrowDown") ? 1 : (e.key === "ArrowLeft" || e.key === "ArrowUp") ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      setPeriod(periods[(i + d + periods.length) % periods.length], true);
    });
  });
  setPeriod("mensal");

  /* ---------- link ativo no menu ---------- */
  var links = {};
  nav.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var a = links[en.target.id];
        if (!a) return;
        if (en.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove("is-active"); });
          a.classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });

    /* ---------- entrada suave dos blocos ---------- */
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- ano no rodapé ---------- */
  var ano = document.getElementById("ano");
  if (ano) ano.textContent = new Date().getFullYear();
})();

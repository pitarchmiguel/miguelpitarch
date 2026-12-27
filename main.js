(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });

  function readTracker() {
    var tracker = document.querySelector(".mrr");
    if (!tracker) return null;

    var current = Number(tracker.getAttribute("data-mrr"));
    var goal = Number(tracker.getAttribute("data-goal"));
    if (!isFinite(current) || !isFinite(goal) || goal <= 0) return null;

    return {
      tracker: tracker,
      current: current,
      goal: goal,
      pct: Math.max(0, Math.min(100, (current / goal) * 100)),
      fill: tracker.querySelector(".mrr__fill"),
      currentEl: tracker.querySelector(".mrr__current"),
      goalEl: tracker.querySelector(".mrr__goal"),
      bar: tracker.querySelector("[role='progressbar']")
    };
  }

  function paintTracker(state, pct) {
    if (!state) return;
    if (state.currentEl) state.currentEl.textContent = money.format(state.current);
    if (state.goalEl) state.goalEl.textContent = "/ " + money.format(state.goal);
    if (state.fill) state.fill.style.width = pct + "%";
    if (state.bar) {
      state.bar.setAttribute("aria-valuemax", String(state.goal));
      state.bar.setAttribute("aria-valuenow", String(state.current));
      state.bar.setAttribute(
        "aria-valuetext",
        money.format(state.current) + " of " + money.format(state.goal) + " MRR"
      );
    }
  }

  var trackerState = readTracker();
  paintTracker(trackerState, trackerState ? trackerState.pct : 0);
  root.classList.add("motion-ready");

  document.querySelectorAll(".hero-enter").forEach(function (el) {
    el.addEventListener("animationend", function () {
      el.classList.add("hero-done");
    });
  });

  if (!("IntersectionObserver" in window) || reduceMotion) return;

  var reveals = document.querySelectorAll(".reveal");
  var logItems = document.querySelectorAll(".log li");
  var mrrAnimated = false;

  function animateMrr() {
    if (!trackerState || mrrAnimated) return;
    mrrAnimated = true;
    if (trackerState.fill) trackerState.fill.style.width = "0%";
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        if (trackerState.fill) trackerState.fill.style.width = trackerState.pct + "%";
      });
    });
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        if (entry.target.id === "mrr" || entry.target.classList.contains("mrr")) {
          animateMrr();
        }
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -4% 0px", threshold: 0.05 }
  );

  reveals.forEach(function (el) {
    observer.observe(el);
  });

  logItems.forEach(function (item, index) {
    item.style.setProperty("--reveal-delay", index * 90 + "ms");
    observer.observe(item);
  });

  if (trackerState) observer.observe(trackerState.tracker);
})();

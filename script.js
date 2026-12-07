/* High AIMS Training Center — interactions */
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Year ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Sticky header shadow ---------- */
  const header = $("#header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = $("#burger");
  const nav = $("#nav");
  const closeMenu = () => {
    nav.classList.remove("open");
    burger.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  });
  $$("a", nav).forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());

  /* ---------- Active nav link on scroll ---------- */
  const links = $$(".nav__link");
  const sections = $$("main section[id]");
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) =>
          l.classList.toggle("active", l.getAttribute("href") === `#${entry.target.id}`)
        );
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    revealer.observe(el);
  });

  /* ---------- Compass ticks ---------- */
  const ticks = $(".compass__ticks");
  if (ticks) {
    for (let i = 0; i < 72; i++) {
      const a = (i * 5 * Math.PI) / 180;
      const r1 = 140, r2 = i % 6 === 0 ? 124 : 132;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", 150 + r1 * Math.sin(a));
      line.setAttribute("y1", 150 - r1 * Math.cos(a));
      line.setAttribute("x2", 150 + r2 * Math.sin(a));
      line.setAttribute("y2", 150 - r2 * Math.cos(a));
      ticks.appendChild(line);
    }
  }

  /* ---------- Count-up numbers ---------- */
  const counter = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = +el.dataset.count;
        const start = performance.now();
        const dur = 1200;
        const tick = (now) => {
          const p = Math.min((now - start) / dur, 1);
          el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        counter.unobserve(el);
      });
    },
    { threshold: 0.6 }
  );
  $$("[data-count]").forEach((el) => counter.observe(el));

  /* ---------- Course filter tabs ---------- */
  const tabs = $$(".tab");
  const courses = $$(".course");
  tabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-selected", String(t === tab));
      });
      const f = tab.dataset.filter;
      courses.forEach((c) => {
        const show = f === "all" || c.dataset.cat === f || c.dataset.cat === "all";
        c.classList.toggle("hidden", !show);
        if (show) c.classList.add("in");
      });
    })
  );

  /* ---------- Dropdown → highlight course ---------- */
  $$("[data-course]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const card = document.getElementById(a.dataset.course);
      if (!card) return;
      $(".tab[data-filter='all']").click();
      card.scrollIntoView({ behavior: "smooth", block: "center" });
      card.classList.add("highlight");
      setTimeout(() => card.classList.remove("highlight"), 1800);
    })
  );

  /* ---------- "Enquire" links prefill the form ---------- */
  const courseSelect = $("#courseSelect");
  $$("[data-enquire]").forEach((a) =>
    a.addEventListener("click", () => {
      courseSelect.value = a.dataset.enquire;
    })
  );

  /* ---------- Testimonial slider ---------- */
  const slider = $("#slider");
  if (slider) {
    const track = $(".slider__track", slider);
    const slides = $$(".quote", track);
    const dots = $("#dots");
    let index = 0;
    let timer;

    slides.forEach((_, i) => {
      const d = document.createElement("button");
      d.setAttribute("aria-label", `Show testimonial ${i + 1}`);
      d.addEventListener("click", () => go(i));
      dots.appendChild(d);
    });

    const go = (i) => {
      index = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      $$("button", dots).forEach((d, j) => d.classList.toggle("active", j === index));
      restart();
    };
    const restart = () => {
      clearInterval(timer);
      timer = setInterval(() => go(index + 1), 6000);
    };

    $$(".slider__btn", slider).forEach((b) =>
      b.addEventListener("click", () => go(index + +b.dataset.dir))
    );
    slider.addEventListener("mouseenter", () => clearInterval(timer));
    slider.addEventListener("mouseleave", restart);

    // swipe on touch
    let x0 = null;
    track.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    track.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      x0 = null;
    });

    go(0);
  }

  /* ---------- Enquiry form ---------- */
  const form = $("#enquiryForm");
  const status = $("#formStatus");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    $$("[required]", form).forEach((field) => {
      const valid = field.checkValidity() && field.value.trim() !== "";
      field.classList.toggle("invalid", !valid);
      if (!valid) ok = false;
    });
    if (!ok) {
      status.textContent = "Please fill in the highlighted fields.";
      status.className = "form__status err";
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    /*
      Connect your backend here, e.g. a PHP mail script, Formspree, or Google Apps Script:
      fetch("https://formspree.io/f/your-id", { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
    */
    console.log("Enquiry:", data);

    status.textContent = `Thank you, ${data.name.split(" ")[0]}! Our team will call you shortly about ${data.course}.`;
    status.className = "form__status ok";
    form.reset();
  });
  $$("input, select", form).forEach((f) =>
    f.addEventListener("input", () => f.classList.remove("invalid"))
  );

  /* ---------- Newsletter ---------- */
  $("#newsletter").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("input", e.target);
    const msg = $("#newsMsg");
    if (!input.checkValidity()) {
      msg.textContent = "Please enter a valid email.";
      return;
    }
    msg.textContent = "Subscribed — watch your inbox!";
    input.value = "";
  });
});

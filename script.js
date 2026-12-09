// Typing effect
const phrases = [
  "Tech Lead Symfony Freelance",
  "Migration Symfony & legacy",
  "CI/CD & qualité logicielle",
  "Architecture DDD & API",
];
let pi = 0, ci = 0, del = false;
const typedEl = document.getElementById("hero-typed");
function type() {
  const cur = phrases[pi];
  typedEl.textContent = del ? cur.slice(0, --ci) : cur.slice(0, ++ci);
  if (!del && ci === cur.length) {
    del = true;
    return setTimeout(type, 1800);
  }
  if (del && ci === 0) {
    del = false;
    pi = (pi + 1) % phrases.length;
  }
  setTimeout(type, del ? 40 : 75);
}
type();

// Language circles + sidebar skill bars
setTimeout(() => {
  document.querySelectorAll(".lc-fill").forEach((el) => {
    const circ = 119.38;
    const offset = circ - (circ * parseInt(el.dataset.pct)) / 100;
    el.style.strokeDashoffset = offset;
  });
  document.querySelectorAll(".sb-skill-fill").forEach((el) => {
    el.style.width = el.dataset.width + "%";
  });
}, 400);

// Intersection Observer — fade-up
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("visible");
      io.unobserve(e.target);
    });
  },
  { threshold: 0.1 }
);
document
  .querySelectorAll(".fade-up, .tl-item, .edu-item")
  .forEach((el) => io.observe(el));

// Formulaire de contact (envoi réel via Web3Forms, sans backend)
// La clé d'accès Web3Forms n'est pas secrète : elle peut être publique.
const FORM_ENDPOINT = "https://api.web3forms.com/submit";
const WEB3FORMS_KEY = "0d61dd37-4f20-4475-bf18-39a0b46c3ba6";
const form = document.getElementById("contact-form");
if (form) {
  const feedback = form.querySelector(".cf-feedback");
  const submitBtn = form.querySelector(".cf-submit");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      feedback.textContent = "Veuillez remplir tous les champs requis.";
      feedback.className = "cf-feedback error";
      return;
    }
    submitBtn.disabled = true;
    submitBtn.querySelector(".cf-btn-text").textContent = "Envoi en cours…";
    const data = Object.fromEntries(new FormData(form).entries());
    if (data._honey) return; // anti-spam
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const mailto =
      "mailto:kefi.ghazi@gmail.com?subject=" +
      encodeURIComponent("[kefighazi.fr] " + data.subject) +
      "&body=" +
      encodeURIComponent(data.message + "\n\n— " + data.name + " (" + data.email + ")");
    fetch(FORM_ENDPOINT, {
      signal: controller.signal,
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: "[kefighazi.fr] " + data.subject,
        from_name: "kefighazi.fr",
        name: data.name,
        email: data.email,
        replyto: data.email,
        message: data.message,
      }),
    })
      .then((r) => r.json().then((j) => ({ ok: r.ok, j })))
      .then(({ ok, j }) => {
        if (!ok || j.success === false || j.success === "false") throw new Error(j.message || "Erreur");
        feedback.textContent = "✓ Message envoyé ! Je vous réponds sous 24 h.";
        feedback.className = "cf-feedback success";
        form.reset();
      })
      .catch(() => {
        // Service indisponible : on bascule sur la messagerie du visiteur pour ne perdre aucun message
        feedback.innerHTML =
          "Le service d'envoi ne répond pas. Votre messagerie va s'ouvrir avec le message pré-rempli. Sinon, écrivez-moi à <a href=\"" +
          mailto +
          "\">kefi.ghazi@gmail.com</a>.";
        feedback.className = "cf-feedback error";
        window.location.href = mailto;
      })
      .finally(() => {
        clearTimeout(timer);
        submitBtn.disabled = false;
        submitBtn.querySelector(".cf-btn-text").textContent = "Envoyer le message";
      });
  });
}

// Active nav on scroll + aria-current
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".sb-nav a");
window.addEventListener("scroll", () => {
  let cur = "";
  sections.forEach((s) => {
    if (window.scrollY >= s.offsetTop - 200) cur = s.id;
  });
  navLinks.forEach((a) => {
    const isActive = a.getAttribute("href") === "#" + cur;
    a.classList.toggle("active", isActive);
    a.setAttribute("aria-current", isActive ? "true" : "false");
  });
});
navLinks.forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute("href"));
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
      // Déplacer le focus pour les utilisateurs clavier (RGAA 12.13)
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }
  });
});

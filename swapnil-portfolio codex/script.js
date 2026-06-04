const body = document.body;
const navToggle = document.querySelector(".nav-toggle");
const navLinks = [...document.querySelectorAll(".site-nav a")];
const progress = document.querySelector(".scroll-progress");

navToggle?.addEventListener("click", () => {
  const isOpen = body.classList.toggle("nav-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    body.classList.remove("nav-open");
    navToggle?.setAttribute("aria-expanded", "false");
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16, rootMargin: "0px 0px -40px 0px" }
);

document.querySelectorAll(".reveal").forEach((item) => revealObserver.observe(item));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visible) return;
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${visible.target.id}`);
    });
  },
  { threshold: [0.18, 0.38, 0.58] }
);

document.querySelectorAll("section[id]").forEach((section) => sectionObserver.observe(section));

const updateProgress = () => {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  const amount = total > 0 ? window.scrollY / total : 0;
  progress.style.transform = `scaleX(${amount})`;
};

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
updateProgress();

document.querySelectorAll("[data-tilt]").forEach((card) => {
  card.addEventListener("mousemove", (event) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    card.style.transform = `perspective(900px) rotateX(${y * -5}deg) rotateY(${x * 5}deg) translateY(-4px)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
});

const copyButton = document.querySelector("#copy-email");
copyButton?.addEventListener("click", async () => {
  const email = copyButton.dataset.email;
  if (!email) return;

  try {
    await navigator.clipboard.writeText(email);
    copyButton.textContent = "Copied";
    window.setTimeout(() => {
      copyButton.textContent = "Copy Email";
    }, 1500);
  } catch {
    window.location.href = `mailto:${email}`;
  }
});

const canvas = document.querySelector("#signal-canvas");
const context = canvas?.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let points = [];
let animationFrame;

const palette = [
  "rgba(85, 214, 143, 0.85)",
  "rgba(126, 229, 236, 0.78)",
  "rgba(231, 184, 91, 0.7)",
  "rgba(237, 111, 144, 0.62)"
];

function sizeCanvas() {
  if (!canvas || !context) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.max(34, Math.min(82, Math.floor(window.innerWidth / 18)));
  points = Array.from({ length: count }, (_, index) => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.28,
    vy: (Math.random() - 0.5) * 0.28,
    color: palette[index % palette.length],
    size: 1 + Math.random() * 1.8
  }));
}

function drawNetwork() {
  if (!canvas || !context || reducedMotion.matches) return;

  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  points.forEach((point, index) => {
    point.x += point.vx;
    point.y += point.vy;

    if (point.x < -20) point.x = window.innerWidth + 20;
    if (point.x > window.innerWidth + 20) point.x = -20;
    if (point.y < -20) point.y = window.innerHeight + 20;
    if (point.y > window.innerHeight + 20) point.y = -20;

    context.fillStyle = point.color;
    context.fillRect(point.x, point.y, point.size, point.size);

    for (let otherIndex = index + 1; otherIndex < points.length; otherIndex += 1) {
      const other = points[otherIndex];
      const distance = Math.hypot(point.x - other.x, point.y - other.y);
      if (distance < 132) {
        context.strokeStyle = `rgba(216, 226, 219, ${0.16 * (1 - distance / 132)})`;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(point.x, point.y);
        context.lineTo(other.x, other.y);
        context.stroke();
      }
    }
  });

  animationFrame = window.requestAnimationFrame(drawNetwork);
}

function bootCanvas() {
  if (!canvas || !context || reducedMotion.matches) return;
  window.cancelAnimationFrame(animationFrame);
  sizeCanvas();
  drawNetwork();
}

window.addEventListener("resize", bootCanvas);
reducedMotion.addEventListener?.("change", bootCanvas);
bootCanvas();

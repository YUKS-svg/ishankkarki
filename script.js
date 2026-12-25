const reduced = matchMedia("(prefers-reduced-motion: reduce)");

// Theme: remembers your choice
const root = document.documentElement;
let saved = null;
try { saved = localStorage.getItem("theme"); } catch {}
root.classList.toggle("dark", saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
document.getElementById("theme").onclick = () => {
  const dark = root.classList.toggle("dark");
  try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
};

// Name decrypt effect
const title = document.getElementById("name");
const fullName = title.textContent.trim();
const glyphs = "01#$%&@<>/\\{}[]=+*?";
const cells = [];
title.setAttribute("aria-label", fullName);
title.textContent = "";
fullName.split(" ").forEach((word, i) => {
  if (i) title.append(" ");
  const group = document.createElement("span");
  group.className = "dn-word";
  group.setAttribute("aria-hidden", "true");
  [...word].forEach((letter) => {
    const cell = document.createElement("span");
    cell.className = "dn-char";
    cell.innerHTML = '<span class="dn-real"></span><span class="dn-code"></span>';
    cell.firstChild.textContent = letter;
    group.append(cell);
    cells.push(cell);
  });
  title.append(group);
});
let running = false;
function decrypt() {
  if (running || reduced.matches) return;
  running = true;
  const start = performance.now();
  let last = 0;
  (function step(now) {
    const swap = now - last > 60;
    let left = 0;
    if (swap) last = now;
    cells.forEach((cell, i) => {
      const locked = now - start > 400 + i * 120;
      cell.classList.toggle("dn-on", !locked);
      if (locked) return;
      left++;
      if (swap) cell.lastChild.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    });
    if (left) requestAnimationFrame(step);
    else running = false;
  })(start);
}
title.onmouseenter = title.onclick = decrypt;
decrypt();

// Skill scan
const SKILLS = [["HTML", "ready"], ["CSS", "ready"], ["JavaScript", "ready"], ["Cyber Security", "learning"], ["SQL Injection", "learning"]];
const list = document.getElementById("scan");
const done = document.getElementById("scan-done");
let timers = [];
function scan() {
  timers.forEach(clearTimeout);
  list.replaceChildren();
  done.textContent = "Scanning...";
  const wait = reduced.matches ? 0 : 500;
  timers = SKILLS.map(([name, state], i) =>
    setTimeout(() => {
      const row = document.createElement("li");
      [["[+]", "mark"], [name, "name"], [state, "state " + state]].forEach(([text, type]) => {
        const part = document.createElement("span");
        part.textContent = text;
        part.className = type;
        row.append(part);
      });
      list.append(row);
    }, wait * (i + 1)),
  );
  timers.push(setTimeout(() => {
    done.textContent = "Scan complete: " + SKILLS.length + " skills found.";
  }, wait * (SKILLS.length + 1)));
}
document.getElementById("rescan").onclick = scan;

// Education popup
const EDUCATION = [
  { title: "SEE", school: "Budhanilakantha Secondary Boarding School", about: "Passed in 2078 BS with GPA 3.2." },
  { title: "Computer Science", school: "Shikshadeep Higher Secondary School", about: "Passed in 2081 BS with GPA 2.87." },
  { title: "BSc (Hons) Cyber Security", school: "Biratnagar International College", about: "Started in 2026. Currently studying." },
];
const info = document.getElementById("info");
document.querySelectorAll("[data-edu]").forEach((button) => {
  button.onclick = () => {
    const item = EDUCATION[button.dataset.edu];
    document.getElementById("info-title").textContent = item.title;
    document.getElementById("info-school").textContent = "Studied at: " + item.school;
    document.getElementById("info-about").textContent = item.about;
    info.showModal();
  };
});
info.onclick = (e) => {
  if (e.target === info || e.target.closest(".x")) info.close();
};

// PASTE YOUR LINKS between the quotes
const LINKS = { github: "https://github.com/YUKS-svg", instagram: "https://www.instagram.com/shankstheyuks/", };
const PROJECTS = [
  "https://yuks-svg.github.io/chat-bot/",
  "https://yuks-svg.github.io/Portfolio-animated/",
  "https://yuks-svg.github.io/MOVIE-DIARY/",
  "https://yuks-svg.github.io/movie-ticket/",
];
function connect(a, url) {
  if (!url) return;
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
}
document.querySelectorAll("[data-app]").forEach((a) => connect(a, LINKS[a.dataset.app]));
document.querySelectorAll("[data-project]").forEach((a) => connect(a, PROJECTS[a.dataset.project]));
// Contact form (Web3Forms)
document.getElementById("form").onsubmit = async (e) => {
  e.preventDefault();
  const note = document.getElementById("note");
  note.textContent = "Sending...";
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      body: new FormData(e.target),
    });
    const data = await res.json();
    if (data.success) {
      note.textContent = "Thanks! Your message was sent.";
      e.target.reset();
    } else {
      note.textContent = "Something went wrong. Please try again.";
    }
  } catch (err) {
    note.textContent = "Network error. Please try again.";
  }
};
// Project tabs
const tabs = [...document.querySelectorAll(".picks button")];
tabs.forEach((tab) => {
  tab.onclick = () => tabs.forEach((other) => {
    other.setAttribute("aria-selected", other === tab);
    document.getElementById(other.getAttribute("aria-controls")).hidden = other !== tab;
  });
});

// Highlight the current section in the menu
const links = [...document.querySelectorAll(".navlinks a")];
function mark() {
  let current = links[0];
  links.forEach((a) => {
    if (document.querySelector(a.hash).getBoundingClientRect().top <= 140) current = a;
  });
  if (scrollY > 0 && innerHeight + scrollY >= root.scrollHeight - 4) current = links[links.length - 1];
  links.forEach((a) => a.classList.toggle("active", a === current));
  const bar = current.parentNode;
  bar.scrollLeft = current.offsetLeft - bar.offsetLeft - (bar.clientWidth - current.offsetWidth) / 2;
}
addEventListener("scroll", mark, { passive: true });
mark();

// Start the scan and reveals when they scroll into view
if ("IntersectionObserver" in window) {
  root.classList.add("js");
  new IntersectionObserver((entries, watcher) => {
    if (entries.some((e) => e.isIntersecting)) {
      scan();
      watcher.disconnect();
    }
  }).observe(document.getElementById("skills"));
  const reveal = new IntersectionObserver((entries) =>
    entries.forEach((e) => e.isIntersecting && e.target.classList.add("on")),
  );
  document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el));
} else {
  scan();
}

// Digit rain screensaver
(() => {
  if (reduced.matches) return;
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:99;background:#0b0f0d;display:none";
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");
  let idle, timer, drops;

  function fall() {
    ctx.fillStyle = "rgba(11, 15, 13, 0.15)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#3df58b";
    ctx.font = "16px monospace";
    drops.forEach((y, i) => {
      ctx.fillText(Math.floor(Math.random() * 10), i * 16, y * 16);
      drops[i] = y * 16 > canvas.height && Math.random() > 0.95 ? 0 : y + 1;
    });
  }

  function start() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    drops = Array.from({ length: Math.ceil(innerWidth / 16) }, () => Math.random() * -30);
    canvas.style.display = "block";
    timer = setInterval(fall, 70);
  }

  function wake() {
    clearTimeout(idle);
    clearInterval(timer);
    canvas.style.display = "none";
    idle = setTimeout(start, 60000); // 60000 = 1 minute
  }

  ["mousemove", "mousedown", "keydown", "touchstart", "wheel", "scroll"].forEach((type) =>
    addEventListener(type, wake, { passive: true })
  );
  wake();
})();
"use strict";

const data = window.portfolioData;
const links = data.links;
const byId = id => document.getElementById(id);
const ns = "http://www.w3.org/2000/svg";
const paths = {
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  linkedin: "M4 9v12m6 0V9m0 5c0-6 10-7 10 0v7M4 4h.01",
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
  phone: "M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 2-2 3-4 2C9 19 5 15 3 7c-1-2 0-4 2-4z",
  instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm9 9a4 4 0 1 1-8 0 4 4 0 1 1 8 0zm1-5h.01",
  facebook: "M14 22V12h4l1-4h-5V6c0-2 1-3 4-3V1h-3c-4 0-6 2-6 6v1H6v4h3v10",
  expand: "M14 4h6v6m-6 0 6-6M10 20H4v-6m6 0-6 6",
  award: "M18 8a6 6 0 1 1-12 0 6 6 0 1 1 12 0zm-9 6-2 7 5-3 5 3-2-7",
  pause: "M8 5v14m8-14v14",
  play: "M7 4l13 8-13 8z",
};
function icon(name) {
  if (name === "github") {
    const image = document.createElement("img");
    image.className = "icon github-brand";
    image.src = "tool-icons/github.svg";
    image.alt = "";
    return image;
  }
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", name === "linkedin" ? "3" : "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", paths[name]);
  svg.append(path);
  return svg;
}
function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function anchor(href, label, className, external = false) {
  const a = element("a", className, label);
  a.href = href;
  if (external) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  return a;
}
function button(label, className) {
  const b = element("button", className, label);
  b.type = "button";
  return b;
}
document.querySelectorAll("[data-icon]").forEach(el => el.replaceChildren(icon(el.dataset.icon)));
document.title = data.name + " · Cybersecurity Portfolio";
const [firstName, ...surname] = data.name.split(" ");
byId("nm").replaceChildren(document.createTextNode(firstName + " "),element("span","",surname.join(" ")));
byId("rl").textContent = [data.role,data.school].filter(Boolean).join(" · ");
byId("sm").textContent = data.intro || data.summary;
byId("cv").href = data.cv;
byId("hero-linkedin").href = links.linkedin;
byId("portrait").src = data.heroPhoto || data.photo;
byId("portrait").alt = data.name;
byId("about-photo").src = data.aboutPhoto || data.photo;
byId("bio").textContent = data.summary;
byId("education").append(
  element("strong","",data.education.institution),
  element("p","",data.education.period),
  element("p","",data.languages.join(" · "))
);

const nav = byId("main-nav");
const menu = document.querySelector(".menu-toggle");
function showMenu(open) {
  nav.classList.toggle("open",open);
  menu.setAttribute("aria-expanded",String(open));
  menu.setAttribute("aria-label",open ? "Close navigation" : "Open navigation");
}
menu.addEventListener("click",() => showMenu(!nav.classList.contains("open")));
document.addEventListener("click",event => {
  if (!event.target.closest(".mast") || event.target.closest(".mast a")) showMenu(false);
});
document.addEventListener("keydown",event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    showMenu(false);
    menu.focus();
  }
});
matchMedia("(min-width:851px)").addEventListener("change",() => showMenu(false));

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
function saved(key) {
  try { return sessionStorage.getItem(key); } catch { return null; }
}
function remember(key,value) {
  try { sessionStorage.setItem(key,value); } catch { /* Some offline browsers disable storage. */ }
}
let paused = reduce.matches || navigator.connection?.saveData || saved("sb-motion") === "off";
const heroFilm = byId("ambient-film");
const film = byId("project-film");
const viewer = byId("viewer");
const imageMode = byId("report-view");
let inHome = true;
function chooseFilm(video,mp4) {
  const webm = mp4.replace(/\.mp4$/, ".webm");
  const preferred = video.canPlayType("video/mp4") ? mp4 : webm;
  if (video.dataset.source === preferred) return;
  video.dataset.source = preferred;
  video.replaceChildren();
  for (const file of [preferred, preferred === mp4 ? webm : mp4]) {
    const source = element("source");
    source.src = file;
    source.type = file.endsWith(".mp4") ? "video/mp4" : "video/webm";
    video.append(source);
  }
  video.load();
}
function playQuietly(video) {
  video.muted = true;
  video.play().catch(() => { /* The poster and manual playback remain available. */ });
}
function syncAmbient() {
  if (paused || !inHome || document.hidden || viewer.open) {
    heroFilm.pause();
  } else {
    chooseFilm(heroFilm,heroFilm.dataset.src);
    playQuietly(heroFilm);
  }
}
function syncMotion() {
  document.documentElement.classList.toggle("motion-off",paused);
  const toggle = byId("motion-toggle");
  toggle.setAttribute("aria-pressed",String(paused));
  toggle.setAttribute("aria-label",paused ? "Play background motion" : "Pause background motion");
  toggle.firstElementChild.replaceChildren(icon(paused ? "play" : "pause"));
  byId("motion-label").textContent = paused ? "Play motion" : "Pause motion";
  if (paused) {
    byId("focus-label").textContent = data.focus[0];
    byId("load").hidden = true;
  }
  syncAmbient();
}
byId("motion-toggle").addEventListener("click",() => {
  paused = !paused;
  remember("sb-motion",paused ? "off" : "on");
  syncMotion();
  animateParticles();
});
reduce.addEventListener("change",() => {
  paused = reduce.matches || saved("sb-motion") === "off";
  syncMotion();
  animateParticles();
});
document.addEventListener("visibilitychange",() => {
  if (document.hidden) film.pause();
  syncAmbient();
  animateParticles();
});
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    inHome = entry.isIntersecting;
    syncAmbient();
  }).observe(byId("home"));
}

let selectedProject;
function selectMedia(mode) {
  const showFilm = mode === "film";
  byId("show-film").setAttribute("aria-pressed",String(showFilm));
  byId("show-image").setAttribute("aria-pressed",String(!showFilm));
  imageMode.hidden = showFilm;
  film.hidden = !showFilm;
  if (showFilm) {
    film.poster = "media/" + selectedProject.id + ".webp";
    chooseFilm(film,"media/" + selectedProject.id + ".mp4");
    playQuietly(film);
  } else {
    film.pause();
  }
}
function openProject(project,mode) {
  selectedProject = project;
  byId("viewer-title").textContent = project.title;
  byId("report-image").src = project.reportImage;
  byId("report-image").alt = project.imageAlt;
  byId("full-image").href = project.reportImage;
  if (typeof viewer.showModal !== "function") {
    window.open(mode === "film" ? "media/" + project.id + ".mp4" : project.reportImage,"_blank","noopener");
    return;
  }
  viewer.showModal();
  document.body.classList.add("viewer-open");
  selectMedia(mode);
  syncAmbient();
  byId("close-viewer").focus();
}
byId("show-film").addEventListener("click",() => selectMedia("film"));
byId("show-image").addEventListener("click",() => selectMedia("image"));
byId("close-viewer").addEventListener("click",() => viewer.close());
viewer.addEventListener("click",event => {
  const b = viewer.getBoundingClientRect();
  if (event.target === viewer && (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom)) viewer.close();
});
viewer.addEventListener("close",() => {
  film.pause();
  document.body.classList.remove("viewer-open");
  syncAmbient();
});
function projectCard(project) {
  const card = element("article","card project-card");
  const imageButton = button("","project-media");
  imageButton.setAttribute("aria-label","Enlarge " + project.title + " report image");
  const image = element("img");
  image.src = project.thumbnail || ("media/" + project.id + ".webp");
  image.width = 1000;
  image.height = 490;
  image.alt = project.imageAlt;
  image.loading = "lazy";
  const zoom = element("span","zoom-mark");
  zoom.append(icon("expand"));
  imageButton.append(image,zoom);
  imageButton.addEventListener("click",() => openProject(project,"image"));
  const body = element("div","project-content");
  body.append(element("p","meta",[project.category,project.projectType,project.year].join(" · ")),
    element("h3","",project.title),element("p","",project.description));
  const tags = element("div","project-tags");
  project.tags.forEach(tag => tags.append(element("span","",tag)));
  const controls = element("div","project-actions");
  const detailToggle = button(project.detailsLabel + " ＋","project-details");
  const detail = element("div","project-more");
  detail.id = project.id + "-details";
  detail.hidden = true;
  detailToggle.setAttribute("aria-controls",detail.id);
  detailToggle.setAttribute("aria-expanded","false");
  detailToggle.addEventListener("click",() => {
    detail.hidden = !detail.hidden;
    detailToggle.setAttribute("aria-expanded",String(!detail.hidden));
    detailToggle.textContent = project.detailsLabel + (detail.hidden ? " ＋" : " −");
  });
  detail.append(element("h4","",project.methodLabel),element("p","",project.method),element("h4","",project.learningLabel),element("p","",project.learning));
  const play = button("","project-details");
  play.append(icon("play"),document.createTextNode("Play preview"));
  play.setAttribute("aria-label","Play " + project.title + " preview");
  play.addEventListener("click",() => openProject(project,"film"));
  controls.append(detailToggle,play);
  body.append(tags,controls,detail);
  if (project.githubUrl) body.append(anchor(project.githubUrl,(project.githubLabel || "GitHub repository")+" ↗","project-github",true));
  if (project.liveUrl) body.append(anchor(project.liveUrl,"Live dashboard ↗","project-github",true));
  card.append(imageButton,body);
  return card;
}
data.projects.forEach(project => byId("pj").append(projectCard(project)));

function skillRows(items) {
  for (const item of items) {
    const row = element("div","row");
    const chips = element("div","chips");
    item.topics.forEach(topic => chips.append(element("span","",topic)));
    row.append(element("strong","",item.label),chips);
    byId("sk").append(row);
  }
}
skillRows(data.skills);
byId("sk").append(element("h3","","Current studies"));
skillRows(data.knowledge);
let activeTool;
for (const [n,group] of data.toolGroups.entries()) {
  const box = element("div","tool-group");
  const buttons = element("div","tool-buttons");
  const note = element("p","tool-note");
  note.id = "tool-note-" + n;
  note.hidden = true;
  note.setAttribute("aria-live","polite");
  for (const tool of group.items) {
    const b = button("","tool-chip");
    b.setAttribute("aria-pressed","false");
    b.setAttribute("aria-controls",note.id);
    const well = element("span","icon-well");
    const logo = element("img");
    logo.src = "tool-icons/"+tool.icon+".svg";
    logo.alt = "";
    logo.loading = "lazy";
    well.append(logo);
    b.append(well,element("span","tool-name",tool.name));
    b.addEventListener("click",() => {
      const same = activeTool?.button === b;
      if (activeTool) {
        activeTool.button.classList.remove("on");
        activeTool.button.setAttribute("aria-pressed","false");
        activeTool.note.hidden = true;
        activeTool = null;
      }
      if (!same) {
        b.classList.add("on");
        b.setAttribute("aria-pressed","true");
        note.hidden = false;
        note.replaceChildren(element("b","",tool.name+" · "),document.createTextNode(tool.use));
        activeTool = {button:b,note};
      }
    });
    buttons.append(b);
  }
  box.append(element("h3","",group.title),buttons,note);
  byId("tg").append(box);
}
for (const item of data.certificates) {
  const entry = item.pdf ? anchor(item.pdf,"","cert",true) : element("div","cert");
  const mark = element("span","cert-mark");
  mark.append(icon("award"));
  const copy = element("span","cert-copy");
  copy.append(element("b","",item.title),element("small","",[item.issuer,item.date].join(" · ")));
  entry.append(mark,copy);
  if (item.pdf) entry.append(element("em","","PDF ↗"));
  byId("ct").append(entry);
}
for (const [label,href,glyph] of [[links.email,"mailto:"+links.email,"mail"],[links.phone,"tel:"+links.phone.replace(/[^+\d]/g,""),"phone"]]) {
  const link = anchor(href,label,"");
  link.prepend(icon(glyph));
  byId("direct-links").append(link);
}
for (const label of ["GitHub","LinkedIn","Instagram","Facebook"]) {
  const key = label.toLowerCase();
  const link = anchor(links[key],label,"",true);
  link.prepend(icon(key));
  byId("social-row").append(link);
}
for (const [label,href] of [["LinkedIn",links.linkedin],["GitHub",links.github]]) {
  if (!href) continue;
  const link = anchor(href,"","qr-card",true);
  if (typeof qrcode === "function") {
    const code = qrcode(0,"M");
    code.addData(href);
    code.make();
    const image = element("img");
    image.src = code.createDataURL(4,16);
    image.alt = "";
    link.append(image);
  }
  link.append(element("span","",label));
  byId("qr-list").append(link);
}
byId("message-form").addEventListener("submit",event => {
  event.preventDefault();
  const subject = "Portfolio enquiry from " + byId("visitor").value.trim();
  location.href = "mailto:" + links.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(byId("message").value.trim());
});

// Keep the supplied intro, scan, floating portrait, particles and card tilt.
const loader = byId("load");
if (!paused && !location.hash && !saved("sb-intro")) {
  remember("sb-intro","1");
  loader.hidden = false;
  const start = performance.now();
  const tick = now => {
    const percent = Math.min(100,Math.round(100*(now-start)/900));
    byId("pct").textContent = percent;
    byId("bi").style.width = percent+"%";
    if (percent<100 && !loader.hidden) requestAnimationFrame(tick);
    else {
      loader.classList.add("done");
      setTimeout(() => { loader.hidden = true; },520);
    }
  };
  requestAnimationFrame(tick);
  loader.addEventListener("click",() => { loader.hidden = true; },{once:true});
}
const canvas = byId("fx");
const pen = canvas.getContext("2d");
let frameId = 0;
let previous = 0;
const points = Array.from({length:48},() => ({x:Math.random(),y:Math.random(),r:.55+Math.random()*1.25,v:.000025+Math.random()*.000075,phase:Math.random()*6.28}));
function sizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
function animateParticles() {
  if (frameId) cancelAnimationFrame(frameId);
  frameId = 0;
  if (!pen || document.hidden || paused) return;
  function draw(time) {
    const dt = Math.min(time-previous,70);
    if (time-previous>=32) {
      previous = time;
      pen.clearRect(0,0,canvas.width,canvas.height);
      for (const p of points) {
        p.y -= p.v*dt*.085;
        if (p.y<-.01) { p.y=1.01; p.x=Math.random(); }
        pen.fillStyle = "rgba(255,75,58,"+(.18+.17*Math.sin(time/1000+p.phase))+")";
        pen.beginPath();
        pen.arc(p.x*canvas.width+9*Math.sin(time/1800+p.phase),p.y*canvas.height,p.r,0,Math.PI*2);
        pen.fill();
      }
    }
    frameId = requestAnimationFrame(draw);
  }
  frameId = requestAnimationFrame(draw);
}
sizeCanvas();
window.addEventListener("resize",sizeCanvas);
syncMotion();
animateParticles();
let focusIndex = 0;
setInterval(() => {
  if (paused || !inHome || document.hidden) return;
  focusIndex = (focusIndex+1)%data.focus.length;
  const label = byId("focus-label");
  label.textContent = data.focus[focusIndex];
  label.animate?.([{opacity:.35,transform:"translateY(2px)"},{opacity:1,transform:"translateY(0)"}],{duration:260});
},3200);
if ("IntersectionObserver" in window) {
  const entrances = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      if (!paused) entry.target.classList.add("is-arriving");
      entrances.unobserve(entry.target);
    }
  },{threshold:.08});
  document.querySelectorAll(".section-head,.project-card,.tool-group,.contact-panel").forEach(el => entrances.observe(el));
}
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.querySelectorAll(".project-card").forEach(card => {
    card.addEventListener("pointermove",event => {
      if (paused) return;
      const rect = card.getBoundingClientRect();
      const px = (event.clientX-rect.left)/rect.width-.5;
      const py = (event.clientY-rect.top)/rect.height-.5;
      card.style.transform = "perspective(1200px) rotateY("+px*3+"deg) rotateX("+(-py*2)+"deg)";
    });
    card.addEventListener("pointerleave",() => { card.style.transform=""; });
  });
}
const aliases = {"#work":"#projects","#skills":"#tools","#certificates":"#certs"};
if (aliases[location.hash]) location.replace(aliases[location.hash]);

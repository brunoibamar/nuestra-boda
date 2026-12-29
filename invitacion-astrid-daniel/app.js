const opening = document.getElementById("inicio");
const stage = document.getElementById("envelope-stage");
const seal = document.getElementById("wax-seal");
const inscription = document.getElementById("envelope-inscription");
const note = document.getElementById("opening-note");
const photoInterlude = document.getElementById("photo-interlude");
const invitation = document.getElementById("invitacion");
const replayButton = document.getElementById("replay-invitation");
const music = document.getElementById("background-music");
const musicControl = document.getElementById("music-control");
const musicLabel = document.getElementById("music-label");
const storyDialog = document.getElementById("photo-story");
const photoTrigger = document.getElementById("main-photo-trigger");
const closeStory = document.getElementById("close-photo-story");
const musicPath = "assets/thinking-out-loud.mp3";
let hasOpened = false;
let tapCount = 0;
let musicUnavailableState = false;

const wait = ms => new Promise(resolve => window.setTimeout(resolve, ms));

function prepareReplaceablePhotos() {
  document.querySelectorAll("[data-photo-slot]").forEach(slot => {
    const image = slot.querySelector("[data-photo]");
    if (!image) return;
    image.addEventListener("load", () => {
      image.hidden = false;
      slot.classList.add("has-photo");
    }, { once: true });
    image.addEventListener("error", () => image.remove(), { once: true });
    image.src = image.dataset.photo;
  });
}

function setMusicState(playing) {
  if (musicUnavailableState) return;
  musicControl.classList.toggle("is-playing", playing);
  musicControl.setAttribute("aria-pressed", String(playing));
  musicLabel.textContent = playing ? "Pausar música" : "Continuar música";
  musicControl.setAttribute("aria-label", playing ? "Pausar música" : "Continuar música");
}

function musicUnavailable() {
  musicUnavailableState = true;
  musicControl.disabled = true;
  musicControl.classList.remove("is-playing");
  musicLabel.textContent = "Canción no disponible";
  musicControl.setAttribute("aria-label", "Agrega el archivo de música para escuchar la canción sin anuncios");
}

async function startMusic() {
  musicUnavailableState = false;
  musicControl.hidden = false;
  musicLabel.textContent = "Cargando música…";
  if (!music.getAttribute("src")) music.src = musicPath;
  try {
    await music.play();
    musicControl.disabled = false;
    setMusicState(true);
  } catch {
    musicUnavailable();
  }
}

music.addEventListener("play", () => setMusicState(true));
music.addEventListener("pause", () => {
  if (!musicUnavailableState && music.getAttribute("src")) setMusicState(false);
});
music.addEventListener("error", musicUnavailable);

musicControl.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
      musicControl.disabled = false;
      setMusicState(true);
    } catch {
      musicUnavailable();
    }
  } else {
    music.pause();
  }
});

function revealPhoto() {
  photoInterlude.hidden = false;
  requestAnimationFrame(() => photoInterlude.classList.add("is-visible"));
}

async function openInvitation() {
  if (hasOpened) return;
  tapCount += 1;
  if (navigator.vibrate) navigator.vibrate(tapCount >= 3 ? [45, 25, 65] : 45);
  stage.classList.remove("seal-tap-1", "seal-tap-2");
  if (tapCount < 3) {
    stage.classList.add("seal-tap-" + tapCount);
    note.textContent = tapCount === 1 ? "El sello cede… tócalo otra vez" : "Un último toque para abrir";
    return;
  }

  hasOpened = true;
  seal.disabled = true;
  note.textContent = "El sello se abre y nuestra historia comienza…";
  opening.classList.add("is-opening");
  stage.classList.add("is-opening");
  startMusic();

  await wait(820);
  stage.classList.add("show-inscription");
  inscription.setAttribute("aria-hidden", "false");
  note.textContent = "La invitación se abre…";
  await wait(2500);

  revealPhoto();
  opening.classList.add("is-names-leaving");
  await wait(3000);

  photoInterlude.classList.add("is-returning");
  stage.classList.add("photo-returning");
  note.textContent = "La invitación se despliega…";
  await wait(760);
  photoInterlude.hidden = true;
  photoInterlude.classList.remove("is-visible", "is-leaving", "is-returning");

  opening.classList.add("is-hidden");
  invitation.hidden = false;
  invitation.setAttribute("aria-hidden", "false");
  requestAnimationFrame(() => {
    invitation.classList.add("is-unfolding");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function returnToEnvelope() {
  if (music.getAttribute("src")) {
    music.pause();
    music.currentTime = 0;
  }
  musicControl.hidden = true;
  musicUnavailableState = false;
  musicControl.disabled = false;
  musicControl.classList.remove("is-playing");
  musicLabel.textContent = "Pausar música";
  musicControl.setAttribute("aria-pressed", "false");
  musicControl.setAttribute("aria-label", "La música comenzará al abrir el sobre");
  invitation.classList.remove("is-unfolding");
  invitation.hidden = true;
  invitation.setAttribute("aria-hidden", "true");
  photoInterlude.hidden = true;
  photoInterlude.classList.remove("is-visible", "is-leaving", "is-returning");
  opening.classList.remove("is-hidden", "is-opening", "is-names-leaving");
  stage.classList.remove("is-opening", "show-inscription", "photo-returning");
  inscription.setAttribute("aria-hidden", "true");
  seal.disabled = false;
  stage.classList.remove("seal-tap-1", "seal-tap-2");
  tapCount = 0;
  note.textContent = "Toca el sello tres veces para abrir la invitación";
  hasOpened = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

seal.addEventListener("click", openInvitation);
replayButton.addEventListener("click", returnToEnvelope);

photoTrigger?.addEventListener("click", () => {
  if (storyDialog && !storyDialog.open) storyDialog.showModal();
});
closeStory?.addEventListener("click", () => storyDialog?.close());
storyDialog?.addEventListener("click", event => {
  if (event.target === storyDialog) storyDialog.close();
});

// Las fotos, encabezados, iconos y acciones aparecen desde abajo al entrar en pantalla.
const risingSelector = ".date-ribbon, .invitation-header > *, .photo-showcase > *, .countdown > *, .venue-card > *, .timeline-card > *, .timeline li, .memory-card > *, .attire-card > *, .attire-group, .pinterest-button, .gift-card > *, .rsvp-card > *, .closing-card > *";
const risingElements = [...document.querySelectorAll(risingSelector)];
const revealDelays = new Map();
risingElements.forEach(element => {
  element.classList.add("rise-on-scroll");
  const group = element.parentElement;
  const position = revealDelays.get(group) || 0;
  element.style.setProperty("--rise-delay", Math.min(position, 4) * 85 + "ms");
  revealDelays.set(group, position + 1);
});
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const risingObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-risen");
        risingObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
  risingElements.forEach(element => risingObserver.observe(element));
} else {
  risingElements.forEach(element => element.classList.add("is-risen"));
}

const timeline = document.querySelector(".timeline");
// Cada sección aparece suavemente cuando entra en pantalla al desplazarse.
const unfoldCards = [...document.querySelectorAll(".unfold-card")];
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -7% 0px" });
  unfoldCards.forEach(card => revealObserver.observe(card));
} else {
  unfoldCards.forEach(card => card.classList.add("is-visible"));
}

const timelineItems = [...document.querySelectorAll(".timeline li")];
if (timeline && timelineItems.length && "IntersectionObserver" in window) {
  const updateActiveTimeline = () => {
    const visible = timelineItems.filter(item => item.classList.contains("is-in-view"));
    const center = window.innerHeight * 0.48;
    const active = visible.sort((a,b) =>
      Math.abs(a.getBoundingClientRect().top + a.offsetHeight / 2 - center) -
      Math.abs(b.getBoundingClientRect().top + b.offsetHeight / 2 - center)
    )[0];
    timelineItems.forEach(item => item.classList.toggle("is-current", item === active));
    const rect = timeline.getBoundingClientRect();
    const progress = Math.max(0,Math.min(1,(center-rect.top)/(rect.height-20)));
    timeline.style.setProperty("--timeline-progress",(progress*100)+"%");
  };
  const timelineObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      entry.target.classList.toggle("is-in-view",entry.isIntersecting);
      if (entry.isIntersecting) entry.target.classList.add("is-seen");
    });
    updateActiveTimeline();
  },{threshold:.35,rootMargin:"-12% 0px -30% 0px"});
  timelineItems.forEach(item => timelineObserver.observe(item));
  window.addEventListener("scroll",updateActiveTimeline,{passive:true});
  window.addEventListener("resize",updateActiveTimeline);
} else {
  timelineItems.forEach(item => item.classList.add("is-seen"));
}

const weddingDate = new Date("2027-03-20T17:00:00-06:00");
const countdown = document.getElementById("countdown");
const countdownZone = "America/Mexico_City";
const targetCalendarDay = Date.UTC(2027, 2, 20);

function calendarDayInMexico(date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: countdownZone, year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(date);
  const value = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return Date.UTC(Number(value.year), Number(value.month) - 1, Number(value.day));
}

function updateCountdown() {
  const now = new Date();
  const today = calendarDayInMexico(now);
  if (today >= targetCalendarDay) {
    countdown.textContent = today === targetCalendarDay
      ? "¡Hoy es el gran día!"
      : "¡Gracias por celebrar con nosotros!";
    return;
  }
  const days = Math.round((targetCalendarDay - today) / 86400000);
  countdown.textContent = days + (days === 1 ? " día" : " días");
}

updateCountdown();
window.setInterval(updateCountdown, 60000);
window.addEventListener("focus", updateCountdown);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateCountdown();
});
prepareReplaceablePhotos();


// Transferencia: solo aparece cuando datos-transferencia.js está completo.
(function prepareTransfer() {
  const box = document.getElementById("transfer");
  if (!box || typeof datosTransferencia === "undefined") return;
  const { titular, banco } = datosTransferencia;
  const clabe = String(datosTransferencia.clabe).replace(/\D/g, "");
  if (!titular || !banco || clabe.length !== 18) return;
  document.getElementById("transfer-titular").textContent = titular;
  document.getElementById("transfer-banco").textContent = banco;
  document.getElementById("transfer-clabe").textContent =
    clabe.replace(/^(\d{3})(\d{3})(\d{11})(\d)$/, "$1 $2 $3 $4");
  box.hidden = false;
  const button = document.getElementById("transfer-copy");
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(clabe);
      button.textContent = "CLABE copiada";
    } catch {
      window.getSelection().selectAllChildren(document.getElementById("transfer-clabe"));
      button.textContent = "Mantén presionada la CLABE para copiarla";
    }
    window.setTimeout(() => { button.textContent = "Copiar CLABE"; }, 2500);
  });
})();

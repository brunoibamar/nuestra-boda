const opening = document.getElementById("inicio");
const seal = document.getElementById("wax-seal");
const note = document.getElementById("opening-note");
const invitation = document.getElementById("invitacion");
const replayButton = document.getElementById("replay-invitation");
const music = document.getElementById("background-music");
const musicControl = document.getElementById("music-control");
const storyDialog = document.getElementById("photo-story");
const photoTrigger = document.getElementById("main-photo-trigger");
const closeStory = document.getElementById("close-photo-story");
const musicPath = "assets/musica-boda.mp3?v=1";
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

// El botón vive fuera del sobre para quedarse en la esquina durante toda la invitación.
let guestMuted = false;
let pausedByTab = false;

function setMusicState(playing) {
  if (musicUnavailableState) return;
  const label = playing ? "Silenciar la música" : "Activar la música";
  musicControl.classList.toggle("is-playing", playing);
  movimiento.notas(musicControl, playing);
  musicControl.setAttribute("aria-label", label);
  musicControl.title = label;
}

function musicUnavailable() {
  musicUnavailableState = true;
  musicControl.hidden = true;
}

async function playMusic() {
  if (!music.getAttribute("src")) music.src = musicPath;
  try {
    await music.play();
  } catch {
    setMusicState(false);
  }
}

function startMusic() {
  if (musicUnavailableState) return;
  musicControl.hidden = false;
  setMusicState(!guestMuted);
  if (!guestMuted) playMusic();
}

music.addEventListener("play", () => setMusicState(true));
music.addEventListener("pause", () => setMusicState(false));
music.addEventListener("error", () => { if (music.getAttribute("src")) musicUnavailable(); });

musicControl.addEventListener("click", () => {
  guestMuted = !music.paused;
  if (guestMuted) music.pause();
  else playMusic();
});

// Si la persona cambia de aplicación o bloquea el teléfono, la canción no sigue sonando.
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !music.paused) {
    pausedByTab = true;
    music.pause();
  } else if (!document.hidden && pausedByTab) {
    pausedByTab = false;
    if (!musicControl.hidden && !guestMuted) playMusic();
  }
});

async function openInvitation() {
  if (hasOpened) return;
  tapCount += 1;
  if (navigator.vibrate) navigator.vibrate([0, 18, 40][tapCount - 1] ? [18 * tapCount, 20, 12] : [30, 25, 70]);
  if (tapCount < 3) {
    movimiento.golpe(tapCount);
    note.textContent = tapCount === 1 ? "Se está cuarteando… otra vez" : "Un último toque";
    return;
  }
  hasOpened = true;
  seal.disabled = true;
  note.textContent = "";
  startMusic();
  await movimiento.abrirSobre(() => {
    invitation.hidden = false;
    invitation.setAttribute("aria-hidden", "false");
    window.scrollTo(0, 0);
  });
  opening.classList.add("is-hidden");
  invitation.classList.add("is-open");
}

function returnToEnvelope() {
  if (music.getAttribute("src")) {
    music.pause();
    music.currentTime = 0;
  }
  musicControl.hidden = true;
  invitation.classList.remove("is-open");
  invitation.hidden = true;
  invitation.setAttribute("aria-hidden", "true");
  opening.classList.remove("is-hidden");
  movimiento.cerrarSobre();
  seal.disabled = false;
  tapCount = 0;
  note.textContent = "Toca el sello tres veces";
  hasOpened = false;
  window.scrollTo(0, 0);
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

const timeline = document.querySelector(".timeline");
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
    countdown.hidden = false;
    document.getElementById("reloj").hidden = true;
    countdown.textContent = today === targetCalendarDay
      ? "¡Hoy es el gran día!"
      : "¡Gracias por celebrar con nosotros!";
    return;
  }
  const days = Math.round((targetCalendarDay - today) / 86400000);
  countdown.hidden = true;
  const clock = document.getElementById("reloj"), left = Math.max(0, weddingDate - now);
  clock.hidden = false;
  movimiento.reloj(clock, { d: Math.floor(left / 86400000), h: Math.floor(left / 3600000) % 24, m: Math.floor(left / 60000) % 60, s: Math.floor(left / 1000) % 60 });
  countdown.textContent = days + (days === 1 ? " día" : " días");
}

updateCountdown();
window.setInterval(() => { if (!document.hidden && !invitation.hidden) updateCountdown(); }, 1000);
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

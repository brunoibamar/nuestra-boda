const opening = document.getElementById("inicio");
const stage = document.getElementById("envelope-stage");
const seal = document.getElementById("wax-seal");
const openButton = document.getElementById("open-button");
const note = document.getElementById("opening-note");
const cue = document.getElementById("scroll-cue");
const photoInterlude = document.getElementById("photo-interlude");
const invitation = document.getElementById("invitacion");
const songPlayer = document.getElementById("song-player");
let hasOpened = false;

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

function playInvitationSong() {
  songPlayer.src = "https://www.youtube-nocookie.com/embed/qepZ2A0SJ64?autoplay=1&controls=1&playsinline=1&rel=0";
}

function revealPhoto() {
  photoInterlude.hidden = false;
  requestAnimationFrame(() => photoInterlude.classList.add("is-visible"));
}

async function openInvitation() {
  if (hasOpened) return;
  hasOpened = true;
  seal.disabled = true;
  openButton.disabled = true;
  note.textContent = "El sello se abre y nuestra historia comienza…";
  stage.classList.add("is-opening");
  playInvitationSong();

  await wait(1120);
  revealPhoto();

  // La foto queda en pantalla tres segundos antes del despliegue de los detalles.
  await wait(3000);
  photoInterlude.classList.add("is-leaving");
  await wait(650);
  photoInterlude.hidden = true;
  photoInterlude.classList.remove("is-visible", "is-leaving");

  opening.classList.add("is-complete");
  invitation.hidden = false;
  invitation.setAttribute("aria-hidden", "false");
  requestAnimationFrame(() => {
    invitation.classList.add("is-unfolding");
    const cards = invitation.querySelectorAll(".unfold-card");
    cards.forEach((card, index) => card.style.setProperty("--unfold-delay", (index * 145) + "ms"));
    cue.hidden = false;
    note.textContent = "La invitación está abierta. Desliza para ver todos los detalles.";
  });
}

seal.addEventListener("click", openInvitation);
openButton.addEventListener("click", openInvitation);

const weddingDate = new Date("2027-03-20T17:00:00-06:00");
const countdown = document.getElementById("countdown");
function updateCountdown() {
  const remaining = weddingDate.getTime() - Date.now();
  if (remaining <= 0) {
    countdown.textContent = "¡Hoy es el gran día!";
    return;
  }
  const days = Math.floor(remaining / 86400000);
  countdown.textContent = days + (days === 1 ? " día" : " días");
}
updateCountdown();
window.setInterval(updateCountdown, 60000);
prepareReplaceablePhotos();
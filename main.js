const root = document.documentElement;
const themeToggleBtn = document.getElementById("theme-toggle");

function syncButtonState(isDark) {
  if (!themeToggleBtn) return;
  themeToggleBtn.setAttribute("aria-pressed", String(isDark));
  themeToggleBtn.setAttribute(
    "aria-label",
    isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"
  );
}

function applyTheme(theme) {
  const isDark = theme === "dark";

  root.setAttribute("data-theme", isDark ? "dark" : "light");
  localStorage.setItem("theme", isDark ? "dark" : "light");
  syncButtonState(isDark);
}

// Sincroniza el botón con lo que ya puso el script del <head>
syncButtonState(root.getAttribute("data-theme") === "dark");

// Cambia entre claro y oscuro al presionar el botón
themeToggleBtn?.addEventListener("click", () => {
  const isCurrentlyDark = root.getAttribute("data-theme") === "dark";
  applyTheme(isCurrentlyDark ? "light" : "dark");
});



const readAloudBtn = document.getElementById("read-aloud-toggle");
const supportsSpeech =
  "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

let isSpeaking = false;

function getReadableText() {
  const target =
    document.querySelector("main") ||
    document.querySelector("article") ||
    document.body;

  if (!target) return "";

  // Evita leer el menú de navegación inferior si está dentro del contenedor
  const clone = target.cloneNode(true);
  clone.querySelectorAll(".bottom-nav, script, style").forEach((el) => el.remove());

  return clone.innerText.replace(/\s+/g, " ").trim();
}

function updateReadAloudState(speaking) {
  isSpeaking = speaking;
  if (!readAloudBtn) return;

  readAloudBtn.setAttribute("aria-pressed", String(speaking));
  readAloudBtn.setAttribute(
    "aria-label",
    speaking ? "Detener lectura en voz alta" : "Leer en voz alta"
  );
  readAloudBtn.classList.toggle("is-speaking", speaking);
}

function stopReading() {
  if (!supportsSpeech) return;
  window.speechSynthesis.cancel();
  updateReadAloudState(false);
}

if (readAloudBtn) {
  if (!supportsSpeech) {
    readAloudBtn.setAttribute("aria-disabled", "true");
    readAloudBtn.setAttribute(
      "title",
      "La lectura en voz alta no está disponible en este navegador"
    );
  } else {
    readAloudBtn.addEventListener("click", () => {
      if (isSpeaking) {
        stopReading();
        return;
      }

      const text = getReadableText();
      if (!text) return;

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = document.documentElement.lang || "es-MX";

      // Intenta priorizar una voz en español si está disponible
      const voices = window.speechSynthesis.getVoices();
      const spanishVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith("es")
      );
      if (spanishVoice) {
        utterance.voice = spanishVoice;
      }

      utterance.onend = () => updateReadAloudState(false);
      utterance.onerror = () => updateReadAloudState(false);

      updateReadAloudState(true);
      window.speechSynthesis.speak(utterance);
    });

    // Detiene la lectura al salir o cambiar de página
    window.addEventListener("pagehide", stopReading);
  }
}

/*script para el manejo del modal*/

(() => {
    const STORAGE_KEY = "reading_font_scale";
    const LEVELS = [1, 1.125, 1.25, 1.375, 1.5]; // 1 = tamaño base (18 px), hasta 150%

    const triggerBtn = document.getElementById("font-size-toggle");
    const modal = document.getElementById("font-size-modal");
    const decreaseBtn = document.getElementById("font-size-decrease");
    const increaseBtn = document.getElementById("font-size-increase");

    if (!triggerBtn || !modal) return;

    const saved = Number(localStorage.getItem(STORAGE_KEY));
    let currentScale = LEVELS.includes(saved) ? saved : LEVELS[0];

    function applyScale(scale) {
        currentScale = scale;

        // Escala el tamaño base de la página (si usas rem en tu texto, crecerá proporcionalmente)
        document.documentElement.style.fontSize = scale === 1 ? "" : `${scale * 100}%`;

        try {
            localStorage.setItem(STORAGE_KEY, String(currentScale));
        } catch {
            // Ignora errores si el almacenamiento está restringido
        }

        const isModified = currentScale > LEVELS[0];
        triggerBtn.setAttribute("aria-pressed", String(isModified));

        if (decreaseBtn) decreaseBtn.disabled = currentScale === LEVELS[0];
        if (increaseBtn) increaseBtn.disabled = currentScale === LEVELS[LEVELS.length - 1];
    }

    function syncExpandedState() {
        triggerBtn.setAttribute("aria-expanded", String(modal.open));
    }

    applyScale(currentScale);

    triggerBtn.addEventListener("click", () => {
        if (typeof modal.showModal === "function") {
            if (!modal.open) modal.showModal();
        } else {
            modal.setAttribute("open", "");
        }
        syncExpandedState();
    });

    modal.addEventListener("click", (event) => {
        if (event.target !== modal) return;

        const rect = modal.getBoundingClientRect();
        const inside =
            event.clientX >= rect.left &&
            event.clientX <= rect.right &&
            event.clientY >= rect.top &&
            event.clientY <= rect.bottom;

        if (!inside) {
            modal.close();
        }
    });

    modal.addEventListener("close", syncExpandedState);

    decreaseBtn?.addEventListener("click", () => {
        const idx = LEVELS.indexOf(currentScale);
        if (idx > 0) {
            applyScale(LEVELS[idx - 1]);
        }
    });

    increaseBtn?.addEventListener("click", () => {
        const idx = LEVELS.indexOf(currentScale);
        if (idx >= 0 && idx < LEVELS.length - 1) {
            applyScale(LEVELS[idx + 1]);
        }
    });
})();
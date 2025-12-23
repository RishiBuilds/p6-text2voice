const textArea = document.getElementById("text-input");
const voiceSelect = document.getElementById("voice-select");
const speakBtn = document.getElementById("speak-btn");
const pauseBtn = document.getElementById("pause-btn");
const stopBtn = document.getElementById("stop-btn");
const downloadBtn = document.getElementById("download-btn");
const rateSlider = document.getElementById("rate-slider");
const pitchSlider = document.getElementById("pitch-slider");
const volumeSlider = document.getElementById("volume-slider");
const rateValue = document.getElementById("rate-value");
const pitchValue = document.getElementById("pitch-value");
const volumeValue = document.getElementById("volume-value");
const charCount = document.getElementById("char-count");
const statusBar = document.getElementById("status-bar");

const synth = window.speechSynthesis;
let utterance = new SpeechSynthesisUtterance();
let voices = [];
let isPaused = false;

function loadVoices() {
  voices = synth.getVoices();
  voiceSelect.innerHTML = "";

  if (voices.length === 0) {
    voiceSelect.innerHTML = '<option>No voices available</option>';
    return;
  }

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = `${voice.name} (${voice.lang})`;
    voiceSelect.appendChild(option);
  });

  const defaultVoice = voices.findIndex(v => v.lang.startsWith("en")) || 0;
  utterance.voice = voices[defaultVoice];
  voiceSelect.value = defaultVoice;
}

loadVoices();
if (synth.onvoiceschanged !== undefined) {
  synth.onvoiceschanged = loadVoices;
}

textArea.addEventListener("input", () => {
  charCount.textContent = textArea.value.length;
});

voiceSelect.addEventListener("change", () => {
  utterance.voice = voices[voiceSelect.value];
});

rateSlider.addEventListener("input", () => {
  rateValue.textContent = rateSlider.value;
  utterance.rate = parseFloat(rateSlider.value);
});

pitchSlider.addEventListener("input", () => {
  pitchValue.textContent = pitchSlider.value;
  utterance.pitch = parseFloat(pitchSlider.value);
});

volumeSlider.addEventListener("input", () => {
  volumeValue.textContent = volumeSlider.value;
  utterance.volume = parseFloat(volumeSlider.value) / 100;
});

function updateStatus(message, className = "") {
  statusBar.textContent = message;
  statusBar.className = "status-bar " + className;
}

function updateButtons(speaking, paused) {
  speakBtn.disabled = speaking && !paused;
  pauseBtn.disabled = !speaking;
  stopBtn.disabled = !speaking;
  
  if (speaking && !paused) {
    speakBtn.querySelector(".btn-text").textContent = "Speaking";
    pauseBtn.querySelector(".btn-text").textContent = "Pause";
  } else if (paused) {
    pauseBtn.querySelector(".btn-text").textContent = "Resume";
  } else {
    speakBtn.querySelector(".btn-text").textContent = "Speak";
    pauseBtn.querySelector(".btn-text").textContent = "Pause";
  }
}

speakBtn.addEventListener("click", () => {
  const text = textArea.value.trim();

  if (!text) {
    updateStatus("[!] Please enter some text to convert to speech", "");
    return;
  }

  if (synth.speaking) {
    synth.cancel();
  }

  utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voices[voiceSelect.value];
  utterance.rate = parseFloat(rateSlider.value);
  utterance.pitch = parseFloat(pitchSlider.value);
  utterance.volume = parseFloat(volumeSlider.value) / 100;

  utterance.onstart = () => {
    isPaused = false;
    updateButtons(true, false);
    updateStatus("[●] Speaking...", "speaking");
  };

  utterance.onend = () => {
    isPaused = false;
    updateButtons(false, false);
    updateStatus("[✓] Finished speaking", "");
  };

  utterance.onerror = (event) => {
    isPaused = false;
    updateButtons(false, false);
    updateStatus(`[✗] Error: ${event.error}`, "");
  };

  utterance.onpause = () => {
    isPaused = true;
    updateButtons(true, true);
    updateStatus("[⏸] Paused", "paused");
  };

  utterance.onresume = () => {
    isPaused = false;
    updateButtons(true, false);
    updateStatus("[●] Speaking...", "speaking");
  };

  synth.speak(utterance);
});

pauseBtn.addEventListener("click", () => {
  if (synth.speaking) {
    if (isPaused) {
      synth.resume();
    } else {
      synth.pause();
    }
  }
});

stopBtn.addEventListener("click", () => {
  if (synth.speaking) {
    synth.cancel();
    isPaused = false;
    updateButtons(false, false);
    updateStatus("[⏹] Stopped", "");
  }
});

downloadBtn.addEventListener("click", () => {
  updateStatus("[INFO] Audio download is not directly supported by browsers. Use screen recording or third-party tools.", "");

  if (textArea.value.trim()) {
    navigator.clipboard.writeText(textArea.value.trim()).then(() => {
      updateStatus("[COPIED] Text copied to clipboard! Use external TTS tools to save as audio.", "");
    }).catch(() => {
      updateStatus("[✗] Could not copy text to clipboard", "");
    });
  }
});

updateButtons(false, false);
updateStatus("Ready to convert text to speech", "");

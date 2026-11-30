const micButton = document.getElementById("micButton");
const voiceStatus = document.getElementById("voiceStatus");
const recognizedText = document.getElementById("recognizedText");
const languageSelector = document.getElementById("language");
const result = document.getElementById("result");

let finalText = "";

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = true;

  recognition.onstart = () => {
    voiceStatus.textContent = "Listening...";
    micButton.classList.add("listening");
  };

  recognition.onresult = (event) => {
    let text = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      text += event.results[i][0].transcript;
    }

    recognizedText.textContent = text;
    finalText = text;
  };

  recognition.onerror = () => {
    voiceStatus.textContent =
      "I could not understand. Please try again.";
    micButton.classList.remove("listening");
  };

  recognition.onend = () => {
    voiceStatus.textContent = "Tap to speak";
    micButton.classList.remove("listening");

    if (finalText.trim()) {
      processVoiceRequest(finalText);
    }
  };
} else {
  voiceStatus.textContent =
    "Voice recognition is not supported in this browser.";
}

micButton.addEventListener("click", () => {
  if (!recognition) return;

  recognition.lang = languageSelector.value;
  finalText = "";

  try {
    recognition.start();
  } catch (error) {
    console.log("Recognition already running.");
  }
});

document.getElementById("clearButton").addEventListener("click", () => {
  recognizedText.textContent =
    "Your speech will appear here...";

  result.innerHTML = `
    <h2>JeevaSakhi</h2>
    <p>Start by speaking your request.</p>
  `;

  finalText = "";
});

document.getElementById("confirmButton").addEventListener("click", () => {
  if (finalText.trim()) {
    processVoiceRequest(finalText);
  }
});

function speak(message) {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);
    speech.lang = languageSelector.value;

    window.speechSynthesis.speak(speech);
  }
}

function processVoiceRequest(text) {
  const lower = text.toLowerCase();

  if (
    lower.includes("medicine") ||
    lower.includes("tablet") ||
    text.includes("మందు") ||
    text.includes("दवा")
  ) {
    showMedicine();
    return;
  }

  if (
    lower.includes("headache") ||
    lower.includes("pain") ||
    text.includes("తలనొప్పి") ||
    text.includes("दर्द")
  ) {
    saveSymptom(text);
    return;
  }

  if (
    lower.includes("timeline") ||
    lower.includes("history") ||
    text.includes("గత")
  ) {
    showTimeline();
    return;
  }

  if (
    lower.includes("doctor") ||
    lower.includes("summary") ||
    text.includes("డాక్టర్")
  ) {
    showDoctorSummary();
    return;
  }

  result.innerHTML = `
    <h2>I heard you</h2>
    <p>${escapeHTML(text)}</p>
    <p class="response">
      I can help with medicines, health notes,
      your health timeline, and a doctor summary.
    </p>
  `;

  speak(
    "I heard you. I can help with medicines, health notes, your health timeline, and a doctor summary."
  );
}

function showMedicine() {
  result.innerHTML = `
    <h2>💊 Medicine Reminder</h2>
    <p><strong>Sample medicine:</strong> Daily medicine</p>
    <p><strong>Time:</strong> 8:00 AM</p>
    <button onclick="addReminder()">Add Reminder</button>
  `;

  speak(
    "Your sample medicine reminder is scheduled for 8 AM. Would you like to add this reminder?"
  );
}

function addReminder() {
  localStorage.setItem(
    "medicineReminder",
    JSON.stringify({
      medicine: "Daily medicine",
      time: "08:00"
    })
  );

  result.innerHTML += `
    <p><strong>✓ Reminder saved successfully.</strong></p>
  `;

  speak("Your medicine reminder has been saved.");
}

function saveSymptom(text) {
  const symptoms =
    JSON.parse(localStorage.getItem("symptoms")) || [];

  symptoms.push({
    text: text,
    date: new Date().toLocaleDateString()
  });

  localStorage.setItem("symptoms", JSON.stringify(symptoms));

  result.innerHTML = `
    <h2>📝 Health Note Saved</h2>
    <p>${escapeHTML(text)}</p>
    <p>Recorded on ${new Date().toLocaleDateString()}</p>
  `;

  speak("I have saved your health note.");
}

function showSymptoms() {
  const symptoms =
    JSON.parse(localStorage.getItem("symptoms")) || [];

  if (symptoms.length === 0) {
    result.innerHTML = `
      <h2>📝 Health Notes</h2>
      <p>No health notes recorded yet.</p>
    `;
    return;
  }

  result.innerHTML = `
    <h2>📝 Health Notes</h2>
    ${symptoms
      .map(
        item => `
          <p>
            <strong>${item.date}</strong><br>
            ${escapeHTML(item.text)}
          </p>
        `
      )
      .join("")}
  `;
}

function showTimeline() {
  const symptoms =
    JSON.parse(localStorage.getItem("symptoms")) || [];

  result.innerHTML = `
    <h2>📅 Health Timeline</h2>
    <p><strong>Medicine:</strong> Daily medicine at 8:00 AM</p>
    ${
      symptoms.length
        ? symptoms
            .map(
              item => `
                <p>
                  <strong>${item.date}</strong> —
                  ${escapeHTML(item.text)}
                </p>
              `
            )
            .join("")
        : "<p>No symptoms recorded yet.</p>"
    }
  `;

  speak("Here is your health timeline.");
}

function showDoctorSummary() {
  const symptoms =
    JSON.parse(localStorage.getItem("symptoms")) || [];

  result.innerHTML = `
    <h2>🩺 Doctor Summary</h2>
    <p><strong>Medicine:</strong> Daily medicine at 8 AM</p>
    <p><strong>Health observations:</strong></p>

    ${
      symptoms.length
        ? symptoms
            .map(
              item =>
                `<p>• ${escapeHTML(item.text)} (${item.date})</p>`
            )
            .join("")
        : "<p>No observations recorded.</p>"
    }

    <p class="response">
      This summary contains only information entered by the user.
    </p>
  `;

  speak(
    "Your doctor summary has been prepared from the information you recorded."
  );
}

function escapeHTML(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

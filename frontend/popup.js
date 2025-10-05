const enablePickerBtn = document.getElementById("enable-picker-btn");
const languageSelect = document.getElementById("language-select");
const themeToggle = document.getElementById("theme-toggle");
const body = document.body;

enablePickerBtn.addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { type: "ENABLE_PICKER" });
    window.close();
  });
});

languageSelect.addEventListener("change", () => {
  chrome.storage.sync.set({ targetLanguage: languageSelect.value });
});

themeToggle.addEventListener("change", () => {
  if (themeToggle.checked) {
    body.classList.add("dark-mode");
    chrome.storage.sync.set({ theme: "dark" });
  } else {
    body.classList.remove("dark-mode");
    chrome.storage.sync.set({ theme: "light" });
  }
});

function initializePopup() {
  chrome.storage.sync.get(["targetLanguage"], (result) => {
    if (result.targetLanguage) {
      languageSelect.value = result.targetLanguage;
    }
  });

  chrome.storage.sync.get(["theme"], (result) => {
    if (result.theme === "dark") {
      body.classList.add("dark-mode");
      themeToggle.checked = true;
    } else {
      body.classList.remove("dark-mode");
      themeToggle.checked = false;
    }
  });
}

document.addEventListener("DOMContentLoaded", initializePopup);

// ---- NEW CODE: TRANSLATION HISTORY ----
const translateTab = document.getElementById("translate-tab");
const historyTab = document.getElementById("history-tab");
const translatePanel = document.getElementById("translate-panel");
const historyPanel = document.getElementById("history-panel");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history-btn");

// Tab switching
translateTab.addEventListener("click", () => {
  translatePanel.style.display = "block";
  historyPanel.style.display = "none";
});

historyTab.addEventListener("click", () => {
  translatePanel.style.display = "none";
  historyPanel.style.display = "block";
  loadHistory();
});

// Save translation to storage
function saveTranslation(original, translated, targetLanguage) {
  chrome.storage.local.get({ translations: [] }, (data) => {
    const translations = data.translations;
    translations.unshift({
      original,
      translated,
      targetLanguage,
      timestamp: Date.now(),
    });
    if (translations.length > 20) translations.pop(); // Keep only last 20
    chrome.storage.local.set({ translations });
  });
}

// Load history panel
function loadHistory() {
  historyList.innerHTML = "";
  chrome.storage.local.get({ translations: [] }, (data) => {
    data.translations.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = `[${item.targetLanguage}] ${item.original.substring(0, 50)}...`;
      li.style.cursor = "pointer";
      li.addEventListener("click", () => {
        navigator.clipboard.writeText(item.translated);
        alert("Translated code copied to clipboard!");
      });
      historyList.appendChild(li);
    });
  });
}

// Clear history
clearHistoryBtn.addEventListener("click", () => {
  chrome.storage.local.set({ translations: [] }, () => {
    loadHistory();
    alert("History cleared!");
  });
});

// Load history on popup initialization
document.addEventListener("DOMContentLoaded", loadHistory);

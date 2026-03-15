// ── Config ────────────────────────────────────────────────────────────────────
const OLLAMA_URL = "http://178.156.238.26:11434/api/generate";
const MODEL      = "tinyllama";

// ── DOM refs ──────────────────────────────────────────────────────────────────
const messagesEl = document.getElementById("chat-messages");
const inputEl    = document.getElementById("user-input");
const sendBtn    = document.getElementById("send-btn");

// ── Auto-grow textarea ────────────────────────────────────────────────────────
inputEl.addEventListener("input", () => {
  inputEl.style.height = "auto";
  inputEl.style.height = inputEl.scrollHeight + "px";
});

// Send on Enter (Shift+Enter = newline)
inputEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
});

sendBtn.addEventListener("click", handleSend);

// ── Core logic ────────────────────────────────────────────────────────────────
async function handleSend() {
  const text = inputEl.value.trim();
  if (!text) return;

  // Clear input
  inputEl.value = "";
  inputEl.style.height = "auto";

  // Show user message
  appendMessage("user", text);

  // Disable input while waiting
  setLoading(true);

  // Show loading indicator
  const loadingEl = appendLoading();

  try {
    const response = await fetch(OLLAMA_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        prompt: text,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Server returned ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const reply = (data.response || "").trim();

    loadingEl.remove();
    appendMessage("assistant", reply || "(empty response)");
  } catch (err) {
    loadingEl.remove();
    appendError(err.message);
  } finally {
    setLoading(false);
    inputEl.focus();
  }
}

// ── UI helpers ────────────────────────────────────────────────────────────────
function appendMessage(role, text) {
  const wrapper = document.createElement("div");
  wrapper.classList.add("message", role);

  const bubble = document.createElement("div");
  bubble.classList.add("bubble");
  bubble.textContent = text;

  wrapper.appendChild(bubble);
  messagesEl.appendChild(wrapper);
  scrollToBottom();
  return wrapper;
}

function appendLoading() {
  const wrapper = document.createElement("div");
  wrapper.classList.add("message", "assistant");

  const bubble = document.createElement("div");
  bubble.classList.add("bubble", "loading-bubble");
  bubble.innerHTML = `
    <span class="dots">
      <span class="dot"></span>
      <span class="dot"></span>
      <span class="dot"></span>
    </span>`;

  wrapper.appendChild(bubble);
  messagesEl.appendChild(wrapper);
  scrollToBottom();
  return wrapper;
}

function appendError(message) {
  const wrapper = document.createElement("div");
  wrapper.classList.add("message", "error");

  const bubble = document.createElement("div");
  bubble.classList.add("bubble");
  bubble.textContent = `Error: ${message}`;

  wrapper.appendChild(bubble);
  messagesEl.appendChild(wrapper);
  scrollToBottom();
}

function setLoading(isLoading) {
  sendBtn.disabled  = isLoading;
  inputEl.disabled  = isLoading;
}

function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

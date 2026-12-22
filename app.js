const $ = (id) => document.getElementById(id);
const messagesEl = $("messages");
const welcome = $("welcome");
const input = $("messageInput");
const KEY = "sofia-demo-messages-v1";
let messages = [];
let sending = false;

try { messages = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { messages = []; }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(messages)); } catch {}
}

function render() {
  messagesEl.innerHTML = "";
  welcome.hidden = messages.length > 0;
  for (const item of messages) addMessage(item.text, item.role, false);
}

function addMessage(text, role, persist = true) {
  const wrap = document.createElement("div");
  wrap.className = `message ${role}`;
  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = role === "assistant" ? "S" : "Você";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  wrap.append(avatar, bubble);
  messagesEl.append(wrap);
  if (persist) {
    messages.push({ text, role });
    save();
  }
  $("chatArea").scrollTop = $("chatArea").scrollHeight;
  return wrap;
}

async function send(text) {
  const value = (text || "").trim();
  if (!value || sending) return;

  addMessage(value, "user");
  input.value = "";
  input.style.height = "auto";
  sending = true;

  const sendButton = document.querySelector(".send-button");
  sendButton.disabled = true;
  sendButton.textContent = "…";
  const waiting = addMessage("Estou pensando…", "assistant", false);

  try {
    const history = messages.slice(-20).map((item) => ({
      role: item.role,
      content: item.text
    }));

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || "Não consegui responder agora. Tente novamente.");
    }
    if (typeof data.reply !== "string" || !data.reply.trim()) {
      throw new Error("A Sofia não retornou uma resposta válida. Tente novamente.");
    }

    waiting.remove();
    addMessage(data.reply.trim(), "assistant");
  } catch (error) {
    waiting.remove();
    addMessage(`Desculpe, não consegui me conectar agora. ${error.message}`, "assistant");
  } finally {
    sending = false;
    sendButton.disabled = false;
    sendButton.textContent = "↑";
    input.focus();
  }
}

$("chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  send(input.value);
});

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 130) + "px";
});

document.querySelectorAll(".suggestion").forEach((button) => {
  button.addEventListener("click", () => send(button.dataset.prompt));
});

$("newChat").addEventListener("click", () => {
  messages = [];
  save();
  render();
  $("sidebar").classList.remove("open");
});

$("menuBtn").addEventListener("click", () => $("sidebar").classList.toggle("open"));

const dialog = $("settingsDialog");
$("settingsBtn").addEventListener("click", () => dialog.showModal());
$("settingsBtnTop").addEventListener("click", () => dialog.showModal());
$("closeSettings").addEventListener("click", () => dialog.close());

$("clearChat").addEventListener("click", () => {
  messages = [];
  save();
  render();
  dialog.close();
});

render();

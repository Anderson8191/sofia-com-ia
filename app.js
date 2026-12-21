const $ = (id) => document.getElementById(id);
const messagesEl = $("messages");
const welcome = $("welcome");
const input = $("messageInput");
const KEY = "sofia-demo-messages-v1";
let messages = [];
try { messages = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { messages = []; }

function save(){ try { localStorage.setItem(KEY, JSON.stringify(messages)); } catch {} }
function render(){
  messagesEl.innerHTML = "";
  welcome.hidden = messages.length > 0;
  for (const item of messages) addMessage(item.text, item.role, false);
}
function addMessage(text, role, persist=true){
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
  if(persist){ messages.push({text, role}); save(); }
  $("chatArea").scrollTop = $("chatArea").scrollHeight;
}
function demoReply(text){
  const t = text.toLowerCase();
  if(t.includes("oi") || t.includes("olá") || t.includes("ola")) return "Oiii! 💜 Que bom receber sua mensagem. Esta é a primeira versão do nosso cantinho. Em breve vamos conectar uma IA para conversar de verdade.";
  if(t.includes("ideia") || t.includes("ajuda")) return "Claro! Me conta um pouquinho mais sobre o que você está pensando. Nesta demonstração eu ainda não consigo analisar mensagens livremente, mas a interface já está preparada para receber a conexão com uma IA.";
  return "Recebi sua mensagem! 😊 Ainda sou uma demonstração visual: minhas respostas não vêm de um modelo de IA. O próximo passo é conectar um serviço de inteligência artificial com segurança, sem colocar chaves secretas no navegador.";
}
function send(text){
  const value = (text || "").trim();
  if(!value) return;
  addMessage(value, "user");
  input.value = "";
  input.style.height = "auto";
  setTimeout(() => addMessage(demoReply(value), "assistant"), 350);
}
$("chatForm").addEventListener("submit", e => { e.preventDefault(); send(input.value); });
input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight,130) + "px"; });
document.querySelectorAll(".suggestion").forEach(b => b.addEventListener("click", () => send(b.dataset.prompt)));
$("newChat").addEventListener("click", () => { messages=[]; save(); render(); $("sidebar").classList.remove("open"); });
$("menuBtn").addEventListener("click", () => $("sidebar").classList.toggle("open"));
const dialog = $("settingsDialog");
$("settingsBtn").addEventListener("click", () => dialog.showModal());
$("settingsBtnTop").addEventListener("click", () => dialog.showModal());
$("closeSettings").addEventListener("click", () => dialog.close());
$("clearChat").addEventListener("click", () => { messages=[]; save(); render(); dialog.close(); });
render();

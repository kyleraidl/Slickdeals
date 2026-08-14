const conversation = document.querySelector("#messages");
const form = document.querySelector("#chat-form");
const input = document.querySelector("#chat-input");
const sendButton = document.querySelector(".send-button");
const eventList = document.querySelector("#event-list");
const quickPrompts = document.querySelector("#quick-prompts");

const sessionKey = "signal-demo-session";
const sessionId = sessionStorage.getItem(sessionKey) || crypto.randomUUID().slice(0, 8).toUpperCase();
sessionStorage.setItem(sessionKey, sessionId);
document.querySelector("#session-short").textContent = sessionId;

let connected = true;
let busy = false;
let eventCount = 0;
let messageSequence = 0;
const initialMessages = [
  { role: "assistant", text: "Hey! I'm Scout, a scripted demo assistant. What are you curious about?" }
];

const responseFor = (message) => {
  const text = message.toLowerCase();
  if (/(laptop|computer|notebook)/.test(text)) {
    return "Good place to start. For a laptop deal, I'd first ask what you'll use it for and your budget—then narrow the options. This demo keeps the conversation scripted, but a real assistant could connect to a product catalog API here.";
  }
  if (/(real.?time|update|websocket|connection|reconnect|session)/.test(text)) {
    return "A real-time chat needs more than an open connection: lifecycle handling, clear delivery states, session continuity, and a recovery plan. This portfolio simulates those events locally—there's no live WebSocket server behind this conversation.";
  }
  if (/(sdk|integrat|ios|android|web chat)/.test(text)) {
    return "I haven't integrated a specific third-party chat SDK in my professional work. I have built customer-facing full-stack experiences and API integrations, and I'm comfortable learning SDKs, customizing the UI, and connecting supporting services.";
  }
  if (/(gcp|google cloud|aws|cloud)/.test(text)) {
    return "My hands-on cloud experience is AWS, and I'm an AWS Certified Solutions Architect – Associate. The cloud section maps familiar architecture concepts to GCP services; it represents transferable knowledge, not production GCP experience.";
  }
  if (/(demo|power|built|project|portfolio)/.test(text)) {
    return "This independent portfolio project demonstrates conversational UX, a local message-flow simulation, integration thinking, and an AWS-to-GCP concept map. It doesn't call an AI model, a chat SDK, a cloud service, or a live socket.";
  }
  if (/(experience|production|slickdeals|background|work)/.test(text)) {
    return "My professional experience at Slickdeals is focused on scalable, customer-facing full-stack applications—building interactive product experiences, integrating APIs and backend services, and supporting reliable production software.";
  }
  return "That's a good question. This scripted demo focuses on customer-facing product work, real-time communication patterns, integration approaches, and cloud architecture. Try asking about one of those—or explore the sections below.";
};

function addEvent(label, kind = "INFO") {
  if (eventCount === 0) eventList.replaceChildren();
  eventCount += 1;
  const row = document.createElement("div");
  row.className = "event-row";
  const time = document.createElement("span");
  time.className = "event-time";
  time.textContent = new Date().toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const eventKind = document.createElement("span");
  eventKind.className = "event-kind";
  eventKind.textContent = kind;
  const detail = document.createElement("span");
  detail.textContent = label;
  row.append(time, eventKind, detail);
  eventList.prepend(row);
  while (eventList.children.length > 12) eventList.lastElementChild.remove();
}

function addMessage(role, text, meta = "") {
  const wrapper = document.createElement("div");
  wrapper.className = `message ${role === "user" ? "user-message" : "assistant-message"}`;
  if (role === "assistant") {
    const avatar = document.createElement("span");
    avatar.className = "message-avatar";
    avatar.textContent = "✦";
    wrapper.append(avatar);
  }
  const content = document.createElement("div");
  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  bubble.textContent = text;
  content.append(bubble);
  if (meta) {
    const messageMeta = document.createElement("div");
    messageMeta.className = "message-meta";
    messageMeta.textContent = meta;
    content.append(messageMeta);
  }
  wrapper.append(content);
  conversation.append(wrapper);
  conversation.scrollTop = conversation.scrollHeight;
}

function addTyping() {
  const wrapper = document.createElement("div");
  wrapper.className = "message assistant-message";
  wrapper.id = "typing-indicator";
  const avatar = document.createElement("span");
  avatar.className = "message-avatar";
  avatar.textContent = "✦";
  const bubble = document.createElement("div");
  bubble.className = "message-bubble typing-dots";
  bubble.setAttribute("aria-label", "Scout is typing");
  bubble.append(document.createElement("i"), document.createElement("i"), document.createElement("i"));
  wrapper.append(avatar, bubble);
  conversation.append(wrapper);
  conversation.scrollTop = conversation.scrollHeight;
}

function setStep(step, state) {
  const element = document.querySelector(`#${step}`);
  element.classList.remove("complete", "current");
  if (state) element.classList.add(state);
}

function resetLifecycle() {
  setStep("step-client", "complete");
  setStep("step-transport", connected ? "complete" : "");
  setStep("step-server", "");
  setStep("step-client-receives", "");
  document.querySelector("#server-state").textContent = "IDLE";
  document.querySelector("#receive-state").textContent = "IDLE";
  document.querySelector("#transport-state").textContent = connected ? "OPEN" : "OFFLINE";
}

function renderInitialMessages() {
  conversation.replaceChildren();
  initialMessages.forEach((message) => addMessage(message.role, message.text));
}

function sendMessage(rawMessage) {
  const message = rawMessage.trim();
  if (!message || busy) return false;
  if (!connected) {
    addEvent("Message blocked · connection offline", "WARN");
    document.querySelector("#chat-status").textContent = "Offline · reconnect to send";
    addMessage("assistant", "You're offline, so this message wasn't sent. Reconnect and try again.", "NOT SENT");
    return false;
  }

  busy = true;
  const sequence = ++messageSequence;
  sendButton.disabled = true;
  addMessage("user", message, "SENT · DEMO");
  addEvent(`message.sent · ${message.length} chars`, "SEND");
  setStep("step-client", "complete");
  setStep("step-transport", "current");
  setStep("step-server", "");
  setStep("step-client-receives", "");
  document.querySelector("#transport-state").textContent = "SENDING";
  document.querySelector("#server-state").textContent = "IDLE";
  document.querySelector("#receive-state").textContent = "IDLE";

  window.setTimeout(() => {
    if (sequence !== messageSequence) return;
    if (!connected) {
      addEvent("Transport interrupted · response canceled", "WARN");
      resetLifecycle();
      busy = false;
      sendButton.disabled = false;
      return;
    }
    setStep("step-transport", "complete");
    setStep("step-server", "current");
    document.querySelector("#transport-state").textContent = "DELIVERED";
    document.querySelector("#server-state").textContent = "PROCESSING";
    addEvent("message.delivered · local handler", "DELIVER");
    addTyping();
  }, 320);

  window.setTimeout(() => {
    if (sequence !== messageSequence) return;
    document.querySelector("#typing-indicator")?.remove();
    if (connected) {
      setStep("step-server", "complete");
      setStep("step-client-receives", "current");
      document.querySelector("#server-state").textContent = "200 OK";
      document.querySelector("#receive-state").textContent = "RECEIVING";
      addEvent("response.created · scripted handler", "REPLY");
      addMessage("assistant", responseFor(message), "LOCAL DEMO · " + sessionId);
      setStep("step-client-receives", "complete");
      document.querySelector("#receive-state").textContent = "RECEIVED";
      document.querySelector("#chat-status").textContent = "Connected · local demo";
      addEvent("message.received · session " + sessionId, "ACK");
    }
    busy = false;
    sendButton.disabled = false;
    input.focus();
  }, 920);
}

function updateConnection(isConnected) {
  connected = isConnected;
  const lights = [document.querySelector("#connection-light"), document.querySelector("#chat-status-light")];
  lights.forEach((light) => light.classList.toggle("offline", !connected));
  document.querySelector("#connection-label").textContent = connected ? "Connected" : "Disconnected";
  document.querySelector("#chat-status").textContent = connected ? "Connected · local demo" : "Offline · local demo";
  document.querySelector("#transport-note").textContent = connected ? "Local event simulation" : "Connection unavailable";
  document.querySelector("#transport-state").textContent = connected ? "OPEN" : "OFFLINE";
  document.querySelector("#connection-toggle").setAttribute("aria-label", connected ? "Disconnect simulated connection" : "Reconnect simulated connection");
  addEvent(connected ? "connection.open · session " + sessionId : "connection.closed · session retained", connected ? "OPEN" : "CLOSE");
  if (!connected && busy) {
    messageSequence += 1;
    document.querySelector("#typing-indicator")?.remove();
    busy = false;
    sendButton.disabled = false;
    addEvent("Pending response canceled · no auto-replay", "WARN");
  }
  resetLifecycle();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = input.value;
  if (sendMessage(message)) input.value = "";
});

quickPrompts.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-prompt]");
  if (!button) return;
  sendMessage(button.dataset.prompt);
});

document.querySelector("#connection-toggle").addEventListener("click", () => updateConnection(!connected));

document.querySelector("#reset-chat").addEventListener("click", () => {
  busy = false;
  messageSequence += 1;
  sendButton.disabled = false;
  conversation.replaceChildren();
  renderInitialMessages();
  resetLifecycle();
  addEvent("conversation.reset · session " + sessionId, "RESET");
});

document.querySelector("#clear-events").addEventListener("click", () => {
  eventCount = 0;
  const empty = document.createElement("div");
  empty.className = "event-empty";
  empty.textContent = "Waiting for the next event…";
  eventList.replaceChildren(empty);
});

document.querySelectorAll(".primary-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelector(".primary-nav .active")?.classList.remove("active");
    link.classList.add("active");
  });
});

renderInitialMessages();
document.querySelector("#connection-toggle").setAttribute("aria-label", "Disconnect simulated connection");

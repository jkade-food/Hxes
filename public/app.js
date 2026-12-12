const form = document.querySelector("#announcement-form");
const tokenInput = document.querySelector("#admin-token");
const messageInput = document.querySelector("#message");
const sendButton = document.querySelector("#send-button");
const status = document.querySelector("#status");
const characterCount = document.querySelector("#character-count");
const announcements = document.querySelector("#announcements");
const emptyState = document.querySelector("#empty-state");
const connection = document.querySelector("#connection");

messageInput.addEventListener("input", () => {
  characterCount.textContent = `${messageInput.value.length} / 240`;
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  status.textContent = "";
  sendButton.disabled = true;

  try {
    const response = await fetch("/api/announcements", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenInput.value}`
      },
      body: JSON.stringify({ message: messageInput.value })
    });
    const result = await response.json();

    if (!response.ok) {
      status.textContent = result.error ?? "The announcement could not be sent.";
      return;
    }

    messageInput.value = "";
    characterCount.textContent = "0 / 240";
    status.textContent = "Announcement sent.";
  } catch {
    status.textContent = "Could not reach the server. Try again when it is available.";
  } finally {
    sendButton.disabled = false;
  }
});

const eventSource = new EventSource("/api/events");
eventSource.addEventListener("open", () => {
  connection.textContent = "Connected";
  connection.classList.add("connected");
});
eventSource.addEventListener("error", () => {
  connection.textContent = "Reconnecting…";
  connection.classList.remove("connected");
});
eventSource.addEventListener("announcement", (event) => {
  const announcement = JSON.parse(event.data);
  const item = document.createElement("li");
  const text = document.createElement("p");
  const time = document.createElement("time");

  text.textContent = announcement.message;
  time.dateTime = announcement.sentAt;
  time.textContent = new Date(announcement.sentAt).toLocaleTimeString();
  item.append(text, time);
  announcements.prepend(item);
  emptyState.hidden = true;
});

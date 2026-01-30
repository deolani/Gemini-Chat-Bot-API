const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Inject CSS styles
const style = document.createElement('style');
style.textContent = `
  #chat-box {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 10px;
  }
  .message {
    max-width: 80%;
    padding: 10px;
    border-radius: 15px;
    line-height: 1.5;
  }
  .user {
    align-self: flex-end;
    background-color: #FF0000; /* Merah */
    color: white;
  }
  .model {
    align-self: flex-start;
    background-color: #800080; /* Ungu */
    color: white;
  }
`;
document.head.appendChild(style);

let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', text: userMessage });
  input.value = '';

  // Show a temporary "Thinking..." message and get a reference to its div
  const botMessageDiv = appendMessage('model', 'Thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation: conversationHistory }),
    });

    const data = await response.json();

    if (response.ok && data.result) {
      botMessageDiv.innerHTML = formatText(data.result);
      conversationHistory.push({ role: 'model', text: data.result });
    } else {
      botMessageDiv.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    botMessageDiv.textContent = 'Failed to get response from server.';
  }
  chatBox.scrollTop = chatBox.scrollHeight;
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  if (sender === 'model') {
    msg.innerHTML = formatText(text);
  } else {
    msg.textContent = text;
  }
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

function formatText(text) {
  return text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^### (.*$)/gim, '<b>$1</b>')
    .replace(/^## (.*$)/gim, '<b>$1</b>')
    .replace(/^\s*[\*\-]\s/gm, '<br>&bull; ')
    .replace(/\n/g, '<br>');
}

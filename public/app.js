const form = document.querySelector('#chat-form');
const input = document.querySelector('#message-input');
const sendButton = document.querySelector('#send-button');
const messagesElement = document.querySelector('#messages');
const welcome = document.querySelector('#welcome');
const conversation = document.querySelector('#conversation');
const historyItem = document.querySelector('.history-item');

let messages = [];
let isSending = false;

function assistantAvatar() {
  const avatar = document.createElement('span');
  avatar.className = 'message-avatar';
  const mark = document.createElement('span');
  mark.className = 'brand-mark';
  mark.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 4; i += 1) mark.append(document.createElement('span'));
  avatar.append(mark);
  return avatar;
}

function addMessage(role, content) {
  const row = document.createElement('div');
  row.className = `message ${role}`;
  const text = document.createElement('div');
  text.className = 'message-content';
  text.textContent = content;
  if (role === 'assistant') row.append(assistantAvatar());
  row.append(text);
  if (role === 'user') {
    const avatar = document.createElement('span');
    avatar.className = 'message-avatar';
    avatar.textContent = 'Y';
    row.append(avatar);
  }
  messagesElement.append(row);
  conversation.scrollTop = conversation.scrollHeight;
  return row;
}

function updateInput() {
  input.style.height = 'auto';
  input.style.height = `${Math.min(input.scrollHeight, 140)}px`;
  sendButton.disabled = isSending || !input.value.trim();
}

function startNewChat() {
  messages = [];
  messagesElement.replaceChildren();
  welcome.hidden = false;
  historyItem.querySelector('span:last-child').textContent = 'Today’s conversation';
  input.value = '';
  updateInput();
  input.focus();
}

async function sendMessage(text) {
  const content = text.trim();
  if (!content || isSending) return;

  isSending = true;
  welcome.hidden = true;
  messages.push({ role: 'user', content });
  addMessage('user', content);
  historyItem.querySelector('span:last-child').textContent = content.length > 25 ? `${content.slice(0, 25)}…` : content;
  input.value = '';
  updateInput();

  const typing = document.createElement('div');
  typing.className = 'message typing';
  typing.setAttribute('aria-label', 'AI is thinking');
  typing.append(assistantAvatar());
  const dots = document.createElement('div');
  dots.className = 'message-content';
  for (let i = 0; i < 3; i += 1) {
    const dot = document.createElement('span');
    dot.className = 'typing-dot';
    dots.append(dot);
  }
  typing.append(dots);
  messagesElement.append(typing);
  conversation.scrollTop = conversation.scrollHeight;

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: messages.slice(-20) })
    });
    const result = await response.json();
    typing.remove();
    if (!response.ok) throw new Error(result.error || 'Something went wrong. Please try again.');
    messages.push({ role: 'assistant', content: result.reply });
    addMessage('assistant', result.reply);
  } catch (error) {
    typing.remove();
    addMessage('assistant', error.message || 'I couldn’t connect just now. Please try again.');
  } finally {
    isSending = false;
    updateInput();
    input.focus();
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  sendMessage(input.value);
});

input.addEventListener('input', updateInput);
input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

document.querySelector('#new-chat').addEventListener('click', startNewChat);
document.querySelector('#clear-chat').addEventListener('click', startNewChat);
document.querySelectorAll('.suggestion').forEach((button) => {
  button.addEventListener('click', () => sendMessage(button.dataset.prompt));
});

function showFormMessage(element, state, text, link) {
  element.dataset.state = state;
  element.replaceChildren(document.createTextNode(text));

  if (link) {
    const anchor = document.createElement('a');
    anchor.href = link.href;
    anchor.textContent = link.label;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    element.append(' ', anchor);
  }

  element.hidden = false;
}

function bindJsonForm({
  formId,
  buttonId,
  messageId,
  endpoint,
  pendingLabel,
  submitLabel,
  successText,
  successLink,
  errorText,
  hideButtonOnSuccess = false,
}) {
  const form = document.getElementById(formId);
  const button = document.getElementById(buttonId);
  const message = document.getElementById(messageId);

  if (!(form instanceof HTMLFormElement) || !(button instanceof HTMLButtonElement) || !message) {
    throw new Error(`Missing form wiring for ${formId}`);
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    button.disabled = true;
    button.textContent = pendingLabel;
    message.hidden = true;

    let response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
      });
    } catch (error) {
      console.error(`Network error submitting ${formId}`, error);
      showFormMessage(message, 'error', errorText, {
        href: 'mailto:vk@vkdesignlabs.com',
        label: 'Email Vipul',
      });
      button.disabled = false;
      button.textContent = submitLabel;
      return;
    }

    if (!response.ok) {
      console.error(`${formId} endpoint returned HTTP ${response.status}`);
      showFormMessage(message, 'error', errorText, {
        href: 'mailto:vk@vkdesignlabs.com',
        label: 'Email Vipul',
      });
      button.disabled = false;
      button.textContent = submitLabel;
      return;
    }

    form.reset();
    showFormMessage(message, 'success', successText, successLink);

    if (hideButtonOnSuccess) {
      button.hidden = true;
    } else {
      button.disabled = false;
      button.textContent = submitLabel;
    }
  });
}

bindJsonForm({
  formId: 'inquiry-form',
  buttonId: 'submit-btn',
  messageId: 'form-msg',
  endpoint: '/api/submit-inquiry',
  pendingLabel: 'Sending…',
  submitLabel: 'Send inquiry',
  successText: 'Thank you — your inquiry was received. I’ll be in touch within 24 hours.',
  errorText: 'We could not submit your inquiry. Please email Vipul directly:',
});

bindJsonForm({
  formId: 'coaching-form',
  buttonId: 'coaching-btn',
  messageId: 'coaching-msg',
  endpoint: '/api/submit-coaching',
  pendingLabel: 'Submitting…',
  submitLabel: 'Submit & pick a time slot',
  successText: 'Your request is in. Choose a time slot:',
  successLink: {
    href: 'https://cal.com/vipul_kumar/mock2momentum',
    label: 'Pick your time',
  },
  errorText: 'We could not submit your request. Please email Vipul directly:',
  hideButtonOnSuccess: true,
});

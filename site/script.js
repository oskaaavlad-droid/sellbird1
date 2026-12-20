const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');
const bookingForm = document.querySelector('#booking-form');
const serviceSelect = bookingForm?.elements.namedItem('service');
const masterField = bookingForm?.elements.namedItem('master');
const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox?.querySelector('img');

const closeMenu = () => {
  if (!menuButton || !mobileNav) return;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Открыть меню');
  mobileNav.hidden = true;
};

if (menuButton && mobileNav) {
  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Открыть меню' : 'Закрыть меню');
    mobileNav.hidden = isOpen;
  });
  mobileNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });
}

// The anchors to #booking work without JavaScript too. This only preselects context.
document.querySelectorAll('[data-booking-link]').forEach((link) => {
  link.addEventListener('click', () => {
    if (serviceSelect) serviceSelect.value = link.dataset.service || '';
    if (masterField) masterField.value = link.dataset.master || '';
    closeMenu();
  });
});

const dateField = bookingForm?.elements.namedItem('date');
if (dateField) {
  const today = new Date();
  dateField.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

bookingForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!bookingForm.reportValidity()) return;
  const values = new FormData(bookingForm);
  const details = [
    'Здравствуйте! Хочу записаться в салон «Стиль АЖ».',
    `Имя: ${values.get('name')}`,
    `Услуга: ${values.get('service')}`,
    values.get('master') ? `Мастер: ${values.get('master')}` : '',
    values.get('date') ? `Дата: ${values.get('date')}` : '',
    values.get('time') ? `Время: ${values.get('time')}` : '',
    values.get('note') ? `Пожелания: ${values.get('note')}` : '',
  ].filter(Boolean).join('\n');
  const smsLink = document.querySelector('#booking-sms-link');
  const preview = document.querySelector('#booking-message-preview');
  const submit = bookingForm.querySelector('[type="submit"]');
  if (smsLink) smsLink.href = `sms:+79253206039?body=${encodeURIComponent(details)}`;
  if (preview) preview.textContent = details;
  if (submit) submit.hidden = true;
  document.querySelector('.booking-result').hidden = false;
  document.querySelector('#booking-result-title')?.focus({ preventScroll: true });
});

document.querySelector('#booking-sms-link')?.addEventListener('click', () => {
  const note = document.querySelector('.booking-result-note');
  if (note) note.textContent = 'Откройте SMS и нажмите «Отправить», чтобы салон получил заявку.';
});

document.querySelector('.copy-message')?.addEventListener('click', async (event) => {
  const text = document.querySelector('#booking-message-preview')?.textContent || '';
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Текст скопирован';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('#booking-message-preview'));
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    button.textContent = 'Выделите текст и скопируйте';
  }
});

const closeLightbox = () => {
  if (!lightbox) return;
  lightbox.hidden = true;
  document.body.classList.remove('lightbox-open');
};

document.querySelector('.lightbox-close')?.addEventListener('click', closeLightbox);
document.querySelectorAll('[data-gallery-image]').forEach((button) => {
  button.addEventListener('click', () => {
    if (!lightbox || !lightboxImage) return;
    lightboxImage.src = button.dataset.galleryImage;
    lightboxImage.alt = button.querySelector('img')?.alt || 'Фотография салона';
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    lightbox.querySelector('.lightbox-close')?.focus();
  });
});
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeMenu();
    closeLightbox();
  }
});

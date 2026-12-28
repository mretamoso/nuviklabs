import { config, whatsapp } from '../config.js';
import { isValidBudget } from '../budget.js';
import { track as trackAnalytics } from './analytics.js';
const english = document.documentElement.lang === 'en';
const lang = document.getElementById('lang');
function syncLanguageLink() {
  lang.hash = location.hash;
}
syncLanguageLink();
window.addEventListener('hashchange', syncLanguageLink);
const one = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const toggle = one('#toggle');
const menu = one('nav');
const header = one('header');
const T = (es, en) => (english ? en : es);
const navlinks = all('#menu a');
const mobileMenu = window.matchMedia('(max-width: 930px)');

function showMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
  if (open) navlinks[0].focus({ preventScroll: true });
}
toggle.addEventListener('click', () => showMenu(!menu.classList.contains('open')));
document.addEventListener('click', (e) => {
  if (!toggle.contains(e.target) && !menu.contains(e.target)) showMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    showMenu(false);
    toggle.focus();
  }
});
header.addEventListener('focusout', (e) => {
  if (!header.contains(e.relatedTarget)) showMenu(false);
});
const anchors = navlinks.map((link) => one(link.hash));
navlinks.forEach((link, index) => {
  link.addEventListener('click', () => {
    if (!mobileMenu.matches) return;
    const section = anchors[index];
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    showMenu(false);
  });
});
function locate() {
  header.classList.toggle('stuck', window.scrollY > 14);
  const point = header.offsetHeight + 75;
  anchors.forEach((section, i) => {
    const box = section.getBoundingClientRect();
    if (box.top <= point && box.bottom > point) navlinks[i].setAttribute('aria-current', 'location');
    else navlinks[i].removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', locate, { passive: true });
locate();

mobileMenu.addEventListener('change', () => {
  if (mobileMenu.matches && menu.contains(document.activeElement)) toggle.focus();
  showMenu(false);
});

const track = one('.track');
const pause = one('#pause');
pause.onclick = () => {
  const stopped = track.classList.toggle('paused');
  pause.setAttribute(
    'aria-label',
    stopped ? T('Reanudar carrusel', 'Resume carousel') : T('Pausar carrusel', 'Pause carousel'),
  );
  pause.querySelector('path').setAttribute('d', stopped ? 'M7 4L19 12 7 20Z' : 'M9 5V19M15 5V19');
};
function contact(where, label, url) {
  if (!url || (!/^https:\/\//.test(url) && !url.startsWith('mailto:'))) return;
  const a = document.createElement('a');
  a.className = 'link';
  a.textContent = label;
  a.append(one('.quote-open .action-arrow').cloneNode(true));
  a.href = url;
  a.rel = 'noopener noreferrer';
  a.target = '_blank';
  one(where).append(a);
}
if (config.correo) contact('.contacts', config.correo, 'mailto:' + config.correo);
contact('.contacts', 'Instagram', config.instagram);
contact('.profile', 'LinkedIn', config.linkedinFundador);
for (const rec of config.testimonios) {
  const message = english ? rec.en : rec.es;
  if (!message || !rec.autor) continue;
  const q = document.createElement('blockquote'),
    cite = document.createElement('cite');
  q.textContent = message;
  cite.textContent = rec.autor;
  q.append(cite);
  one('#quotes').append(q);
  one('#testimonios').hidden = false;
}

// Las fichas y el cotizador usan el mismo catálogo, con opciones en ambos idiomas.
const catalog = [
  {
    key: 'web',
    name: T('Diseño web', 'Web design'),
    text: T(
      'Desde una página de campaña hasta una tienda con catálogo y pagos. Diseñamos para que tus clientes encuentren lo que buscan desde el celular.',
      'From a campaign page to a shop with a catalog and payments. We help customers find what they need on mobile.',
    ),
    items: english
      ? [
          'Landing page',
          'Corporate website',
          'Online store',
          'WordPress',
          'Custom development',
          'Website redesign',
        ]
      : [
          'Landing page',
          'Web corporativa',
          'Tienda en línea',
          'WordPress',
          'Desarrollo personalizado',
          'Rediseño web',
        ],
  },
  {
    key: 'software',
    name: T('Software a medida', 'Custom software'),
    text: T(
      'Un pedido puede actualizar el inventario y avisar al equipo de ventas en el mismo paso. Diseñamos el sistema a partir de tu flujo de trabajo.',
      'An order can update inventory and notify the sales team in one step. We build around your workflow.',
    ),
    items: english
      ? [
          'Business management',
          'Inventory and sales',
          'Web app or PWA',
          'API integration',
          'Legacy modernization',
        ]
      : [
          'Sistema administrativo',
          'Inventario y ventas',
          'Aplicación web o PWA',
          'Integración con APIs',
          'Modernización de sistemas',
        ],
  },
  {
    key: 'automation',
    name: T('Digitalización y automatización', 'Digitization and automation'),
    text: T(
      'Un asistente puede responder consultas a partir de tus documentos o clasificar solicitudes antes de enviarlas a tu equipo. Definimos qué decisiones requieren revisión humana.',
      'An assistant can answer questions using your documents or route requests to your team. We define which decisions require human review.',
    ),
    items: english
      ? [
          'Chatbots and WhatsApp',
          'Internal knowledge assistant',
          'Excel and document processing',
          'Invoices and PDFs',
          'Email classification',
          'Internal workflows',
        ]
      : [
          'Chatbots y WhatsApp',
          'Asistentes con información interna',
          'Excel y documentos',
          'Facturas y PDF',
          'Clasificación de correos',
          'Procesos internos',
        ],
  },
  {
    key: 'maintenance',
    name: T('Mantenimiento de aplicaciones', 'Application maintenance'),
    text: T(
      'Revisamos tu aplicación actual, corregimos errores y planificamos las actualizaciones que necesita tu equipo.',
      'We review your existing application, fix bugs, and plan the updates your team needs.',
    ),
    items: english
      ? ['Bug fixes', 'Dependency updates', 'Improvements to existing apps']
      : ['Corrección de errores', 'Actualización de dependencias', 'Mejoras de aplicaciones existentes'],
  },
];
const quote = one('#quote'),
  inputs = one('#inputs');
const serviceDialog = one('#service');
for (const dialog of [quote, serviceDialog]) {
  dialog.querySelector('.x').onclick = () => dialog.close();
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.close();
    }
  });
}
function node(tag, text) {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}
const next = one('#next');
const prev = one('#prev');
const send = one('#send');
const sendNote = one('#send-note');
const quoteBody = one('#quote .demo');
const title = one('#qtitle');
const maximumGoalLength = 350;
const examples = [
  T(
    'Quiero mostrar mis servicios y recibir consultas desde mi web.',
    'I want to show my services and receive inquiries from my website.',
  ),
  T('Quiero controlar el inventario por sucursal.', 'I want to track inventory by location.'),
  T(
    'Cada día pasamos pedidos del correo a Excel. Quiero automatizar esa tarea.',
    'Every day we copy orders from email into Excel. I want to automate that task.',
  ),
];
const serviceSignals = [
  /\b(catálogo|tienda|sitio web|página web|web de|catalog|website|online shop)\b/iu,
  /\b(inventario|stock|sucursales|sucursal|sistemas?|sincroniz\w*|integr\w*|permisos?|tablero|inventory|locations?|systems?|sync\w*|permissions?|dashboard)\b/iu,
  /\b(facturas?|correos?|documentos?|automatiz\w*|digitaliz\w*|asistente|invoices?|emails?|documents?|automat\w*|digitiz\w*|assistant|extract\w*|clasific\w*)\b/iu,
  /\b(mantenimiento|maintenance|corregir errores|fix bugs|dependency updates|actualizar dependencias)\b/iu,
];
const commonCurrencies = [
  ['PEN', T('PEN · Sol peruano', 'PEN · Peruvian sol')],
  ['USD', T('USD · Dólar estadounidense', 'USD · US dollar')],
  ['EUR', T('EUR · Euro', 'EUR · Euro')],
];
const currencyCodes = new Set([
  ...commonCurrencies.map(([code]) => code),
  ...(Intl.supportedValuesOf?.('currency') ?? [
    'ARS',
    'AUD',
    'BOB',
    'BRL',
    'CAD',
    'CHF',
    'CLP',
    'COP',
    'GBP',
    'JPY',
    'MXN',
    'UYU',
  ]),
]);

function goalKey(value) {
  return value
    .trim()
    .replace(/\s+/gu, ' ')
    .toLocaleLowerCase(english ? 'en' : 'es-PE');
}

function suggestService(goal) {
  const matches = serviceSignals.flatMap((pattern, index) => (pattern.test(goal) ? [index] : []));
  return matches.length === 1 ? matches[0] : -1;
}

let draft;
let step = 0;
let returnToReview = false;
let origin;
let entry;
let quoteCompleted = false;

function startQuote(context) {
  quoteCompleted = false;
  draft = {
    context,
    service: -1,
    serviceGoal: '',
    referenceGoal: null,
    goal: '',
    budget: '',
    currency: '',
    otherCurrency: '',
    when: '',
  };
  step = 0;
  returnToReview = false;
  showStep();
}

function openQuote(trigger, service = -1, project = '') {
  trackAnalytics('quote_start', { service: catalog[service]?.key });
  origin = trigger;
  entry = { service, project };
  quote.showModal();
  if (draft && (draft.goal.trim() || draft.budget.trim() || draft.when.trim())) {
    showResume();
  } else {
    startQuote(entry);
  }
}

function showResume() {
  resetStep(T('Tienes un borrador', 'You have a draft'));
  one('#num').textContent = '';
  one('.progress div').style.width = '0%';
  inputs.append(
    node(
      'p',
      T(
        'Puedes seguir con tu solicitud anterior o descartarla y empezar una nueva.',
        'You can continue your previous request or discard it and start a new one.',
      ),
    ),
  );
  const discard = action(T('Descartar y empezar de nuevo', 'Discard and start again'), () =>
    startQuote(entry),
  );
  inputs.append(discard);
  next.textContent = T('Continuar borrador', 'Resume draft');
  next.onclick = showStep;
  focusTitle();
}

all('.quote-open').forEach((button) => {
  button.hidden = false;
  button.onclick = (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openQuote(button, Number(button.dataset.quoteService ?? -1));
  };
});

const serviceTitle = one('#service-title');
const serviceText = one('#service-text');
const serviceIcon = one('#service .service-icon use');
const serviceScope = one('#scope');
const serviceContact = one('#service-contact');
const serviceQuote = one('#service-quote');

all('.service-open').forEach((button) => {
  const index = catalog.findIndex((service) => service.key === button.dataset.service);
  const service = catalog[index];
  button.hidden = false;
  button.onclick = () => {
    trackAnalytics('service_view', { service: service.key });
    serviceTitle.textContent = service.name;
    serviceText.textContent = service.text;
    serviceIcon.setAttribute('href', '#service-' + service.key);
    serviceScope.replaceChildren(...service.items.map((item) => node('li', item)));
    serviceContact.href = whatsapp(
      T('Hola, Nuvik Labs. Me interesa este servicio: ', 'Hi Nuvik Labs, I’m interested in this service: ') +
        service.name +
        '.',
    );
    serviceQuote.onclick = () => {
      serviceDialog.close();
      openQuote(button, index);
    };
    serviceDialog.showModal();
    serviceDialog.querySelector('.demo').scrollTop = 0;
    serviceTitle.focus({ preventScroll: true });
  };
});

function action(text, handler) {
  const button = node('button', text);
  button.type = 'button';
  button.className = 'quote-text-action';
  button.onclick = handler;
  return button;
}

function inputField(tag, label, key, container = inputs) {
  const wrap = node('label', '');
  const field = node(tag, '');
  field.id = 'quote-' + key;
  wrap.htmlFor = field.id;
  wrap.append(node('span', label), field);
  field.value = draft[key];
  field.oninput = () => {
    draft[key] = field.value;
  };
  container.append(wrap);
  return field;
}

function showGoal() {
  const { context } = draft;
  if (context.project) {
    inputs.append(node('p', T('Demo de referencia · ', 'Reference demo · ') + context.project));
  }
  const privacy = node(
    'p',
    T(
      'Describe el proceso sin incluir datos de clientes ni información confidencial.',
      'Describe the process without including customer data or confidential information.',
    ),
  );
  privacy.id = 'quote-privacy';
  inputs.append(privacy);
  const goal = inputField('textarea', T('Necesidad del proyecto', 'Project need'), 'goal');
  goal.required = true;
  goal.rows = 3;
  const count = node('p', '');
  count.id = 'quote-count';
  const issue = node('p', '');
  issue.className = 'quote-error';
  issue.id = 'quote-goal-error';
  issue.setAttribute('role', 'alert');
  goal.setAttribute('aria-describedby', 'quote-privacy quote-count quote-goal-error');
  function update() {
    const length = Array.from(goal.value).length;
    count.textContent = length + ' / ' + maximumGoalLength + T(' caracteres', ' characters');
    const excess = length - maximumGoalLength;
    issue.textContent =
      excess > 0
        ? T('Acorta el texto en ', 'Shorten the text by ') +
          excess +
          T(' caracteres para continuar.', ' characters to continue.')
        : '';
    goal.setAttribute('aria-invalid', String(excess > 0));
  }
  goal.addEventListener('input', update);
  inputs.append(count, issue);
  update();
  if (!context.project) {
    const ideas = node('details', '');
    ideas.append(node('summary', T('Ver ejemplos de tareas', 'See example tasks')));
    if (context.service >= 0) {
      ideas.append(action(examples[context.service], () => useExample(examples[context.service])));
    } else {
      for (const example of examples) ideas.append(action(example, () => useExample(example)));
    }
    inputs.append(ideas);
  }
  function useExample(example) {
    if (!goal.value.trim()) {
      goal.value = example;
      goal.dispatchEvent(new Event('input'));
    }
    goal.focus();
  }
  next.onclick = () => {
    if (!/\p{L}/u.test(goal.value)) {
      issue.textContent = T('Describe una tarea para continuar.', 'Describe a task to continue.');
      goal.setAttribute('aria-invalid', 'true');
      goal.focus();
      return;
    }
    if (Array.from(goal.value).length > maximumGoalLength) {
      goal.focus();
      return;
    }
    const key = goalKey(draft.goal);
    draft.referenceGoal ??= key;
    if (returnToReview && draft.serviceGoal !== key) {
      step = 1;
      showStep();
      return;
    }
    advance(1);
  };
}

function showService() {
  const key = goalKey(draft.goal);
  const hasChoice = draft.serviceGoal === key;
  const reference = draft.referenceGoal === key ? draft.context.service : -1;
  let selected = hasChoice ? draft.service : reference >= 0 ? reference : suggestService(draft.goal);
  if (selected >= 0 && !hasChoice) {
    const source =
      reference >= 0
        ? T('Servicio de referencia', 'Reference service')
        : T('Servicio sugerido', 'Suggested service');
    inputs.append(node('p', source + ' · ' + catalog[selected].name));
  } else {
    inputs.append(
      node(
        'p',
        T(
          'Elige el servicio que mejor encaja con tu tarea. Si tu proyecto combina varios, elige por dónde quieres empezar.',
          'Choose the service that fits your task best. If several apply, choose where you want to start.',
        ),
      ),
    );
  }
  const descriptions = [
    T(
      'Presentar servicios, mostrar un catálogo o vender en línea.',
      'Present services, show a catalog, or sell online.',
    ),
    T('Conectar pedidos, inventario y otras herramientas.', 'Connect orders, inventory, and other tools.'),
    T(
      'Digitalizar documentos o clasificar correos automáticamente.',
      'Digitize documents or classify emails automatically.',
    ),
    T('Actualizar o corregir una aplicación existente.', 'Update or fix an existing application.'),
  ];
  const group = node('fieldset', '');
  const legend = node('legend', T('Servicio principal', 'Main service'));
  group.append(legend);
  inputs.append(group);
  catalog.forEach((service, i) => {
    const label = node('label', '');
    const radio = node('input', '');
    radio.type = 'radio';
    radio.name = 'quote-service';
    radio.value = String(i);
    radio.checked = selected === i;
    radio.onchange = () => {
      selected = draft.service = i;
      draft.serviceGoal = key;
      next.disabled = false;
    };
    const copy = node('span', '');
    copy.append(node('strong', service.name), node('small', descriptions[i]));
    label.append(radio, copy);
    group.append(label);
  });
  const details = node('details', '');
  const list = node('ul', '');
  details.append(node('summary', T('Ver detalles de cada servicio', 'View service details')), list);
  for (const service of catalog) {
    list.append(node('li', service.name + ' · ' + service.items.join(', ')));
  }
  inputs.append(details);
  next.disabled = selected < 0;
  next.onclick = () => {
    if (selected < 0) return;
    draft.service = selected;
    draft.serviceGoal = key;
    advance(2);
  };
}

function selectedCurrency() {
  return draft.currency === 'other' ? draft.otherCurrency.trim().toUpperCase() : draft.currency;
}

function showBudget() {
  inputs.append(
    node(
      'p',
      T(
        'Puedes dejar estos campos vacíos. La propuesta se prepara después de revisar tu proyecto.',
        'You can leave these fields blank. We prepare a proposal after reviewing your project.',
      ),
    ),
  );
  const budget = inputField('input', T('Importe o rango (opcional)', 'Amount or range (optional)'), 'budget');
  budget.placeholder = T('Por ejemplo, 2500–3500', 'For example, 2500–3500');
  const budgetError = node('p', '');
  budgetError.id = 'quote-budget-error';
  budgetError.className = 'quote-error';
  budgetError.setAttribute('role', 'alert');
  budget.setAttribute('aria-describedby', budgetError.id);
  inputs.append(budgetError);
  const currency = inputField('select', T('Moneda del importe', 'Currency for the amount'), 'currency');
  const placeholder = new Option(T('Selecciona una moneda', 'Select a currency'), '');
  placeholder.disabled = true;
  currency.add(placeholder);
  for (const [code, name] of commonCurrencies) currency.add(new Option(name, code));
  currency.add(new Option(T('Otra moneda', 'Other currency'), 'other'));
  currency.value = draft.currency;
  const other = inputField('input', T('Código de moneda', 'Currency code'), 'otherCurrency');
  other.placeholder = T('Por ejemplo, MXN o CAD', 'For example, CAD or MXN');
  other.autocapitalize = 'characters';
  other.spellcheck = false;
  const error = node('p', '');
  error.id = 'quote-currency-error';
  error.className = 'quote-error';
  error.setAttribute('role', 'alert');
  currency.setAttribute('aria-describedby', error.id);
  other.setAttribute('aria-describedby', error.id);
  function updateCurrencyFields() {
    const hasBudget = Boolean(budget.value.trim());
    currency.disabled = !hasBudget;
    other.disabled = !hasBudget || currency.value !== 'other';
    other.closest('label').hidden = other.disabled;
    currency.removeAttribute('aria-invalid');
    other.removeAttribute('aria-invalid');
    error.textContent = '';
  }
  budget.addEventListener('input', () => {
    budget.removeAttribute('aria-invalid');
    budgetError.textContent = '';
    updateCurrencyFields();
  });
  currency.addEventListener('input', updateCurrencyFields);
  other.addEventListener('input', updateCurrencyFields);
  inputs.append(error);
  updateCurrencyFields();
  const timing = inputField('input', T('Fecha deseada (opcional)', 'Target date (optional)'), 'when');
  timing.placeholder = T('Por ejemplo, en dos meses', 'For example, in two months');
  next.textContent = T('Ver mensaje', 'Review message');
  next.onclick = () => {
    if (!isValidBudget(budget.value)) {
      budgetError.textContent = T(
        'Escribe un importe mayor que cero o un rango de menor a mayor, como 2500–3500.',
        'Enter an amount greater than zero or an ascending range, such as 2500–3500.',
      );
      budget.setAttribute('aria-invalid', 'true');
      budget.focus();
      budgetError.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (budget.value.trim() && !currencyCodes.has(selectedCurrency())) {
      const invalidField = currency.value === 'other' ? other : currency;
      error.textContent =
        invalidField === other
          ? T(
              'Escribe un código de moneda válido, como MXN o CAD.',
              'Enter a valid currency code, such as CAD or MXN.',
            )
          : T('Selecciona la moneda del importe.', 'Select the currency for the amount.');
      invalidField.setAttribute('aria-invalid', 'true');
      invalidField.focus();
      error.scrollIntoView({ block: 'nearest' });
      return;
    }
    advance(3);
  };
}

function showReview() {
  if (!quoteCompleted) {
    quoteCompleted = true;
    trackAnalytics('quote_complete', { service: catalog[draft.service]?.key });
  }
  const message = [
    T('Hola, Nuvik Labs. Quisiera una cotización.', 'Hi Nuvik Labs, I would like a quote.'),
    T('Servicio: ', 'Service: ') + catalog[draft.service].name,
    draft.context.project && T('Demo de referencia: ', 'Reference demo: ') + draft.context.project,
    T('Necesidad: ', 'Project need: ') + draft.goal.trim(),
    draft.budget.trim() && T('Presupuesto: ', 'Budget: ') + draft.budget.trim() + ' ' + selectedCurrency(),
    draft.when.trim() && T('Fecha deseada: ', 'Target date: ') + draft.when.trim(),
  ]
    .filter(Boolean)
    .join('\n');
  const preview = node('div', message);
  preview.className = 'quote-preview';
  inputs.append(preview);
  const editRow = node('div', '');
  editRow.className = 'quote-edit';
  const sections = [
    [0, T('Editar necesidad', 'Edit need')],
    [1, T('Editar servicio', 'Edit service')],
    [2, T('Editar presupuesto o fecha', 'Edit budget or timing')],
  ];
  for (const [target, label] of sections) {
    editRow.append(
      action(label, () => {
        returnToReview = true;
        step = target;
        showStep();
      }),
    );
  }
  inputs.append(editRow);
  next.hidden = true;
  send.hidden = false;
  sendNote.hidden = false;
  send.href = whatsapp(message);
}

function resetStep(heading) {
  title.textContent = heading;
  inputs.replaceChildren();
  next.hidden = false;
  next.disabled = false;
  next.textContent = T('Continuar', 'Continue');
  prev.hidden = true;
  send.hidden = true;
  sendNote.hidden = true;
  send.removeAttribute('href');
}

function focusTitle() {
  quoteBody.scrollTop = 0;
  title.focus({ preventScroll: true });
}

function advance(target) {
  step = returnToReview ? 3 : target;
  returnToReview = false;
  showStep();
}

function showStep() {
  const headings = [
    draft.context.project
      ? T('¿Qué adaptarías para tu negocio?', 'What would you adapt for your business?')
      : T('¿Qué tarea quieres resolver?', 'What task do you want to solve?'),
    T('Confirma el servicio', 'Confirm the service'),
    T('Presupuesto y plazo', 'Budget and timing'),
    T('Revisa tu mensaje', 'Review your message'),
  ];
  resetStep(headings[step]);
  one('#num').textContent = T('Paso ', 'Step ') + (step + 1) + T(' de 4', ' of 4');
  one('.progress div').style.width = (step + 1) * 25 + '%';
  prev.hidden = step === 0 || returnToReview || step === 3;
  [showGoal, showService, showBudget, showReview][step]();
  if (returnToReview && step !== 0) next.textContent = T('Volver al mensaje', 'Return to message');
  focusTitle();
}

prev.onclick = () => {
  step--;
  showStep();
};
quote.addEventListener('close', () => {
  if (!quote.open) origin?.focus({ preventScroll: true });
});

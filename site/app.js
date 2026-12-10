import { guides } from './guides.js';
import { wallet } from './wallet.js';
import { endpoints } from './game-reference.js';

const groups = {
  guides: { en: 'Getting started', zh: '接入指南' },
  players: { en: 'Members', zh: '会员' },
  wallet: { en: 'Wallet', zh: '钱包' },
  records: { en: 'Records', zh: '记录查询' },
  catalog: { en: 'Game catalog', zh: '游戏目录' },
  management: { en: 'Game management', zh: '游戏管理' },
};

const copy = {
  en: {
    brand: 'Game API Docs', home: 'Overview', skip: 'Skip to content', menu: 'Menu',
    language: 'Documentation language', search: 'Search docs', navigation: 'Documentation',
    noMatches: 'No matching pages.', onPage: 'On this page', copy: 'Copy', copied: 'Copied',
    copyError: 'Could not copy', request: 'Request parameters', requestExample: 'Example request',
    response: 'Response fields', responseExample: 'Example response', field: 'Field',
    type: 'Type', required: 'Required', description: 'Description', yes: 'Yes', no: 'No',
    browse: 'Browse endpoints', quickstart: 'Quickstart', integration: 'Integration guide',
    intro: 'Integrate member accounts, wallet transfers, and game launches. Find request parameters, response fields, and examples for each endpoint.',
    examples: 'Examples use placeholder values.',
    missing: 'Page not found', missingDetail: 'Choose a page from the navigation or return to the overview.',
  },
  zh: {
    brand: '游戏 API 文档', home: '概览', skip: '跳转至正文', menu: '目录',
    language: '文档语言', search: '搜索文档', navigation: '文档目录',
    noMatches: '未找到匹配的页面。', onPage: '本页目录', copy: '复制', copied: '已复制',
    copyError: '无法复制', request: '请求参数', requestExample: '请求示例',
    response: '响应字段', responseExample: '响应示例', field: '字段',
    type: '类型', required: '必填', description: '说明', yes: '是', no: '否',
    browse: '浏览接口', quickstart: '快速开始', integration: '接入流程',
    intro: '接入会员账户、钱包转账和游戏启动功能。每个接口均提供请求参数、响应字段和示例。',
    examples: '示例使用占位值。',
    missing: '页面未找到', missingDetail: '请从目录选择页面，或返回文档概览。',
  },
};

const pages = [...guides, ...wallet, ...endpoints];
const pageById = new Map(pages.map(page => [page.id, page]));
const get = id => document.getElementById(id);
const layout = get('layout');
const sidebar = get('sidebar');
const navigation = get('navigation');
const content = get('content');
const toc = get('toc');
const search = get('search');
const menuToggle = get('menu-toggle');
const languagePicker = get('language');
let route;
let labels;

function element(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

function translated(value) {
  return typeof value === 'string' ? value : value[route.lang];
}

function href(id, lang = route.lang, section = '') {
  return '#/' + lang + '/' + id + (section ? '/' + section : '');
}

function readRoute() {
  const [lang, id, section] = location.hash.slice(2).split('/');
  if (location.hash.startsWith('#/') && Object.hasOwn(copy, lang)) {
    return { lang, id: id || 'home', section: section || '' };
  }
  let saved;
  try { saved = localStorage.getItem('docs-language'); } catch {}
  return { lang: saved === 'zh' ? 'zh' : 'en', id: 'home', section: '' };
}

function navLink(page) {
  const link = element('a', { class: 'nav-item', href: href(page.id) });
  if (page.id === route.id) link.setAttribute('aria-current', 'page');
  if (page.method) link.append(element('span', { class: 'nav-badge' }, page.method));
  link.append(translated(page.title));
  return element('li', {}, link);
}

function matches(page, terms) {
  const values = [page.id, page.path || '', ...Object.values(page.title), ...Object.values(page.description)];
  const haystack = values.join(' ').toLowerCase();
  return terms.every(term => haystack.includes(term));
}

function renderNavigation() {
  const query = search.value.trim().toLowerCase();
  const terms = query ? query.split(/\s+/) : [];
  const sections = [];
  let count = 0;
  for (const [group, heading] of Object.entries(groups)) {
    const items = pages.filter(page => page.group === group && matches(page, terms)).map(navLink);
    count += items.length;
    if (group === 'guides' && !query) items.unshift(navLink({ id: 'home', title: labels.home }));
    if (!items.length) continue;
    sections.push(element('section', { class: 'nav-group' },
      element('h2', {}, translated(heading)),
      element('ul', { class: 'nav-list' }, ...items),
    ));
  }
  if (!sections.length) sections.push(element('p', { class: 'empty' }, labels.noMatches));
  navigation.replaceChildren(...sections);
  get('search-message').textContent = query
    ? route.lang === 'zh' ? '找到 ' + count + ' 个页面。' : count + ' matching pages.'
    : '';
}

function dataTable(headers, rows) {
  return element('div', { class: 'table-wrap' },
    element('table', {},
      element('thead', {}, element('tr', {}, ...headers.map(header => element('th', { scope: 'col' }, header)))),
      element('tbody', {}, ...rows.map(row => element('tr', {}, ...row.map(value => element('td', {}, value))))),
    ),
  );
}

function fieldTable(fields, isRequest) {
  const headers = isRequest ? [labels.field, labels.type, labels.required, labels.description]
    : [labels.field, labels.type, labels.description];
  const rows = fields.map(([name, type, required, zh, en]) => {
    const row = [element('code', {}, name), type];
    if (isRequest) row.push(required ? labels.yes : labels.no);
    row.push(route.lang === 'zh' ? zh : en);
    return row;
  });
  return dataTable(headers, rows);
}

function codeBlock(label, text) {
  const blockLabels = labels;
  const button = element('button', { class: 'copy-button', type: 'button', 'aria-live': 'polite' }, labels.copy);
  let reset;
  button.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = blockLabels.copied;
    } catch {
      button.textContent = blockLabels.copyError;
    }
    reset = setTimeout(() => { button.textContent = blockLabels.copy; }, 1500);
  });
  return element('div', { class: 'codepanel' },
    element('div', { class: 'codebar' }, label, button),
    element('pre', {}, element('code', {}, text)),
  );
}

const exampleValues = {
  account: 'MERCHANT_ID', api_key: 'YOUR_API_KEY', username: 'member_example',
  password: 'MEMBER_PASSWORD', currency: 'USD', api_code: 'PROVIDER_CODE',
  amount: '25', transferno: 'ORDER-EXAMPLE-0001', order: 'ORDER-EXAMPLE-0001', type: 'IN',
};

function requestExample(page) {
  const form = page.request ?? Object.fromEntries(page.fields.filter(field => field[2]).map(([name]) => [
    name, exampleValues[name] ?? 'YOUR_' + name.replace(/([a-z])([A-Z])/g, '$1_$2').toUpperCase(),
  ]));
  return [
    'curl --request ' + page.method + ' "https://api.example.com' + page.path + '"',
    ...Object.entries(form).map(([field, value]) => '  --form "' + field + '=' + value + '"'),
  ].join(' \\' + '\n');
}

function section(id, title, ...children) {
  return element('section', { 'aria-labelledby': id },
    element('h2', { class: 'section-heading', id }, title),
    ...children,
  );
}

function breadcrumbs(page) {
  return element('nav', { class: 'breadcrumbs', 'aria-label': labels.navigation },
    element('a', { href: href('home') }, labels.home),
    element('span', { 'aria-hidden': 'true' }, '/'),
    element('span', {}, translated(groups[page.group])),
  );
}

function overview() {
  const referenceGroups = Object.keys(groups).filter(group => group !== 'guides');
  const cards = referenceGroups.map(group => {
    const items = pages.filter(page => page.group === group);
    return element('section', { class: 'overview-card' },
      element('h3', {}, translated(groups[group])),
      element('ul', { class: 'endpoint-links' }, ...items.map(page => element('li', {},
        element('a', { href: href(page.id) }, translated(page.title)),
      ))),
    );
  });
  return [
    element('div', { class: 'hero' },
      element('h1', {}, labels.brand),
      element('p', { class: 'lede' }, labels.intro),
      element('div', { class: 'hero-actions' },
        element('a', { href: href('quickstart') }, labels.quickstart),
        element('a', { href: href('integration') }, labels.integration),
      ),
    ),
    section('endpoints', labels.browse, element('div', { class: 'overview-grid' }, ...cards)),
  ];
}

function guide(page) {
  return page.sections.map(item => {
    const blocks = (item.paragraphs ?? []).map(paragraph => element('p', {}, translated(paragraph)));
    if (item.table) {
      blocks.push(dataTable(item.table.headers.map(translated), item.table.rows.map(row => row.map(translated))));
    }
    if (item.code) blocks.push(codeBlock(translated(item.code.label), item.code.text));
    return section(item.id, translated(item.title), ...blocks);
  });
}

function endpoint(page) {
  const blocks = [
    element('div', { class: 'endpoint' },
      element('span', { class: 'method' }, page.method),
      element('code', { class: 'endpoint-path' }, page.path),
    ),
    section('request-parameters', labels.request, fieldTable(page.fields, true)),
    section('request-example', labels.requestExample, codeBlock('cURL', requestExample(page))),
  ];
  if (page.responseFields.length) {
    blocks.push(section('response-fields', labels.response, fieldTable(page.responseFields, false)));
  }
  if (page.example !== undefined) {
    blocks.push(section('response-example', labels.responseExample,
      codeBlock('JSON', JSON.stringify(page.example, null, 2))));
  }
  for (const note of page.notes ?? []) {
    blocks.push(element('p', { class: 'callout' }, translated(note)));
  }
  blocks.push(element('footer', { class: 'page-footer' }, labels.examples));
  return blocks;
}

function renderPage() {
  const page = pageById.get(route.id);
  if (page) {
    document.title = translated(page.title) + ' · ' + labels.brand;
    content.replaceChildren(
      breadcrumbs(page),
      element('h1', {}, translated(page.title)),
      element('p', { class: 'lede' }, translated(page.description)),
      ...(page.method ? endpoint(page) : guide(page)),
    );
  } else if (route.id === 'home') {
    document.title = labels.brand;
    content.replaceChildren(...overview());
  } else {
    document.title = labels.missing + ' · ' + labels.brand;
    content.replaceChildren(
      element('h1', {}, labels.missing),
      element('p', { class: 'lede' }, labels.missingDetail),
      element('p', {}, element('a', { href: href('home') }, labels.home)),
    );
  }

  const sections = [...content.querySelectorAll('section > h2[id]')];
  toc.hidden = !sections.length;
  toc.replaceChildren(
    element('h2', {}, labels.onPage),
    element('ul', {}, ...sections.map(heading => {
      const link = element('a', { href: href(route.id, route.lang, heading.id), class: 'toc-link' }, heading.textContent);
      if (heading.id === route.section) link.setAttribute('aria-current', 'location');
      return element('li', {}, link);
    })),
  );
}

function setMenu(open) {
  layout.toggleAttribute('data-menu-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}

function render() {
  const previous = route;
  route = readRoute();
  labels = copy[route.lang];
  document.documentElement.lang = route.lang === 'zh' ? 'zh-CN' : 'en';
  try { localStorage.setItem('docs-language', route.lang); } catch {}
  get('brand').href = href('home');
  get('brand-title').textContent = labels.brand;
  document.querySelector('.skip-link').textContent = labels.skip;
  menuToggle.textContent = labels.menu;
  languagePicker.setAttribute('aria-label', labels.language);
  for (const link of languagePicker.querySelectorAll('a')) {
    link.href = href(route.id, link.dataset.lang, route.section);
    if (link.dataset.lang === route.lang) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  search.placeholder = labels.search;
  get('search-label').textContent = labels.search;
  navigation.setAttribute('aria-label', labels.navigation);
  toc.setAttribute('aria-label', labels.onPage);
  if (previous?.id !== route.id || previous?.lang !== route.lang) search.value = '';
  setMenu(false);
  renderNavigation();
  renderPage();
  const target = route.section && document.getElementById(route.section);
  if (target) target.scrollIntoView();
  else window.scrollTo(0, 0);
}

search.addEventListener('input', renderNavigation);
search.addEventListener('keydown', event => {
  if (event.key === 'Enter') navigation.querySelector('.nav-item')?.click();
});
menuToggle.addEventListener('click', () => setMenu(!layout.hasAttribute('data-menu-open')));
navigation.addEventListener('click', event => {
  const link = event.target.closest('.nav-item');
  if (!link) return;
  setMenu(false);
  requestAnimationFrame(() => content.focus({ preventScroll: true }));
});
document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  content.focus();
  content.scrollIntoView();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && layout.hasAttribute('data-menu-open')) {
    setMenu(false);
    menuToggle.focus();
  }
  const typing = event.target.closest('input, textarea, select, [contenteditable]');
  if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    if (getComputedStyle(sidebar).display === 'none') setMenu(true);
    search.focus();
  }
});
window.addEventListener('hashchange', render);
render();

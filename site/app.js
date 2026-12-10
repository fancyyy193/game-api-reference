import { guides } from './guides.js';
import { wallet } from './wallet.js';
import { endpoints } from './game-reference.js';
import { renderEndpoint } from './endpoint-view.js';

const copy = {
  en: {
    brand: 'Game API Docs', home: 'Home', skip: 'Skip to content', menu: 'Menu',
    language: 'Documentation language', search: 'Search APIs and docs', searchHint: 'Name or URL',
    navigation: 'Documentation', applications: 'Application', api: 'API', guides: 'Docs',
    general: 'General API', opened: 'Open pages', details: 'Details', closeTab: 'Close tab',
    closeTabs: 'Close all detail tabs', clearSearch: 'Reset navigation', expand: 'Expand APIs', collapse: 'Collapse APIs',
    theme: 'Dark theme', noMatches: 'No matching pages.', copy: 'Copy', copied: 'Copied',
    copyError: 'Could not copy', request: 'Request parameters', requestExample: 'Example request',
    response: 'Success response', responseExample: 'Example response', field: 'Field',
    type: 'Type', required: 'Required', description: 'Description', yes: 'Yes', no: 'No',
    examples: 'Examples use placeholder values.', statistics: 'Method statistics',
    tags: 'Tags', authors: 'Authors', groups: 'Groups', name: 'Name', controller: 'Controller', empty: 'No data',
    apiCount: 'API count', appCount: 'Applications', docsCount: 'Documents',
    missing: 'Page not found', missingDetail: 'Choose a page from the navigation or return home.',
  },
  zh: {
    brand: '游戏 API 对接文档', home: '首页', skip: '跳转至正文', menu: '目录',
    language: '文档语言', search: '搜索接口和文档', searchHint: '名称 URL',
    navigation: '文档目录', applications: '应用', api: '接口', guides: '文档',
    general: '通用接口', opened: '打开的页面', details: '详情', closeTab: '关闭标签页',
    closeTabs: '关闭所有详情标签页', clearSearch: '重置导航', expand: '展开接口', collapse: '收起接口',
    theme: '深色主题', noMatches: '未找到匹配的页面。', copy: '复制', copied: '已复制',
    copyError: '无法复制', request: '请求参数', requestExample: '请求示例',
    response: '成功响应', responseExample: '响应示例', field: '字段名',
    type: '类型', required: '必填', description: '说明', yes: '是', no: '否',
    examples: '示例使用占位值。', statistics: '类型统计',
    tags: '标签', authors: '作者', groups: '分组', name: '名称', controller: '控制器', empty: '暂无数据',
    apiCount: 'API数量', appCount: '应用数', docsCount: '文档数量',
    missing: '页面未找到', missingDetail: '请从目录选择页面，或返回首页。',
  },
};

const byId = new Map([...guides, ...wallet, ...endpoints].map(page => [page.id, page]));
const apiPages = [
  'register', 'login', 'balance', 'deposit', 'withdrawal', 'orderstatus', 'orderrecord', 'gamerecord',
  'credit', 'api_code_list', 'api_code_game', 'gamelist', 'get_rtp', 'edit_rtp', 'result',
].map(id => byId.get(id));
const guidePages = [
  'provider-codes', 'currency-codes', 'device-types', 'game-categories', 'language-codes',
  'bet-status', 'quickstart', 'integration',
].map(id => byId.get(id));
const get = id => document.getElementById(id);
const layout = get('layout');
const sidebar = get('sidebar');
const navigation = get('navigation');
const content = get('content');
const search = get('search');
const menuToggle = get('menu-toggle');
const languagePicker = get('language');
const themeToggle = get('theme-toggle');
const pageTabs = get('page-tabs');
const modes = [...document.querySelectorAll('[data-mode]')];
const openPages = new Map();
let mode = 'api';
let apiExpanded = false;
let detailPlaceholder = true;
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

function preference(name, value) {
  try {
    if (value === undefined) return localStorage.getItem(name);
    localStorage.setItem(name, value);
  } catch {
    return null;
  }
}

function href(id, lang = route.lang, section = '') {
  return '#/' + lang + '/' + id + (section ? '/' + section : '');
}

function readRoute() {
  const [lang, id, section] = location.hash.slice(2).split('/');
  if (location.hash.startsWith('#/') && Object.hasOwn(copy, lang)) {
    return { lang, id: id || 'home', section: section || '' };
  }
  return { lang: preference('docs-language') === 'en' ? 'en' : 'zh', id: 'home', section: '' };
}

function navLink(page) {
  const link = element('a', { class: 'nav-item', href: href(page.id) });
  if (page.id === route.id) link.setAttribute('aria-current', 'page');
  if (page.method) link.append(element('span', { class: 'nav-badge' }, page.method));
  else link.append(element('span', { class: 'doc-icon', 'aria-hidden': 'true' }));
  link.append(translated(page.title));
  return element('li', {}, link);
}

function matches(page, terms) {
  const values = [page.id, page.path || '', ...Object.values(page.title), ...Object.values(page.description)];
  const haystack = values.join(' ').toLowerCase();
  return terms.every(term => haystack.includes(term));
}

function menuButton(id, label) {
  const button = get(id);
  button.setAttribute('aria-label', label);
  button.title = label;
}

function apiDirectory(items, query) {
  const group = element('details', { class: 'nav-group' },
    element('summary', {}, element('span', { class: 'group-icon', 'aria-hidden': 'true' }, '©'), labels.general),
    element('ul', { class: 'nav-list' }, ...items.map(navLink)),
  );
  group.open = apiExpanded || Boolean(query);
  group.addEventListener('toggle', () => {
    if (!group.isConnected) return;
    if (!search.value.trim()) apiExpanded = group.open;
    menuButton('toggle-directory', group.open ? labels.collapse : labels.expand);
    get('toggle-directory').firstElementChild.textContent = group.open ? '⌃' : '⌄';
  });
  return group;
}

function renderNavigation() {
  const query = search.value.trim().toLowerCase();
  const terms = query ? query.split(/\s+/) : [];
  const apis = mode === 'api' || query ? apiPages.filter(page => matches(page, terms)) : [];
  const docs = mode === 'guides' || query ? guidePages.filter(page => matches(page, terms)) : [];
  const entries = [];
  if (apis.length) entries.push(apiDirectory(apis, query));
  if (docs.length) entries.push(element('ul', { class: 'nav-list docs-list' }, ...docs.map(navLink)));
  if (!entries.length) entries.push(element('p', { class: 'empty' }, labels.noMatches));
  navigation.replaceChildren(...entries);
  for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  menuButton('toggle-directory', apiExpanded || query ? labels.collapse : labels.expand);
  get('toggle-directory').firstElementChild.textContent = apiExpanded || query ? '⌃' : '⌄';
  get('toggle-directory').hidden = !apis.length || Boolean(query);
  get('reset-search').hidden = mode !== 'api' && !query;
  const count = apis.length + docs.length;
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
  start_at: '1700000000', end_at: '1700003600', rtp: '85', rowid: 'record_example',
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

function changeMode(nextMode, expand = false) {
  mode = nextMode;
  if (expand && nextMode === 'api') apiExpanded = true;
  search.value = '';
  renderNavigation();
}

function statCard(kind, value, title, destination) {
  const card = element(destination ? 'button' : 'div',
    destination ? { class: 'stat-card', type: 'button' } : { class: 'stat-card' },
    element('span', { class: 'stat-badge', 'data-kind': kind }, kind.toUpperCase()),
    element('span', { class: 'stat-data' },
      element('span', { class: 'stat-value' }, value),
      element('span', { class: 'stat-label' }, title),
    ),
  );
  if (destination) card.addEventListener('click', () => {
    changeMode(destination, true);
    if (getComputedStyle(sidebar).display === 'none') setMenu(true);
  });
  return card;
}

function emptyPanel() {
  return element('div', { class: 'dashboard-empty' },
    element('span', { class: 'empty-icon', 'aria-hidden': 'true' }),
    element('span', {}, labels.empty),
  );
}

function dashboardCard(kind, title, body) {
  return element('section', { class: 'dashboard-card dashboard-' + kind }, element('h2', {}, title), body);
}

function overview() {
  const chart = element('div', { class: 'type-chart' },
    element('span', { class: 'type-bar' }, 'POST'),
    element('span', { class: 'type-count' }, String(apiPages.length)),
  );
  const groupTable = element('table', {},
    element('thead', {}, element('tr', {}, ...[labels.name, labels.controller, labels.api]
      .map(label => element('th', { scope: 'col' }, label)))),
    element('tbody', {}, element('tr', {}, element('td', { colspan: '3' }, labels.empty))),
  );
  return [
    element('h1', {}, labels.brand),
    element('div', { class: 'dashboard' },
      element('div', { class: 'dashboard-stats' },
        statCard('app', '1', labels.appCount),
        statCard('api', String(apiPages.length), labels.apiCount, 'api'),
        statCard('docs', String(guides.length), labels.docsCount, 'guides'),
      ),
      dashboardCard('types', labels.statistics, chart),
      dashboardCard('tags', labels.tags, emptyPanel()),
      dashboardCard('authors', labels.authors, emptyPanel()),
      dashboardCard('groups', labels.groups, groupTable),
    ),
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

function renderPage(page) {
  if (page) {
    document.title = translated(page.title) + ' · ' + labels.brand;
    const body = page.method
      ? renderEndpoint(page, { labels, lang: route.lang, element, section, dataTable, codeBlock, requestExample, href })
      : [element('p', { class: 'lede' }, translated(page.description)), ...guide(page)];
    content.dataset.page = page.method ? 'api' : 'guide';
    content.replaceChildren(element('h1', {}, translated(page.title)),
      ...(page.method ? [element('p', { class: 'sr-only' }, translated(page.description))] : []), ...body);
  } else if (route.id === 'home') {
    document.title = labels.brand;
    content.dataset.page = 'home';
    content.replaceChildren(...overview());
  } else {
    document.title = labels.missing + ' · ' + labels.brand;
    content.dataset.page = 'missing';
    content.replaceChildren(
      element('h1', {}, labels.missing),
      element('p', {}, labels.missingDetail),
      element('p', {}, element('a', { href: href('home') }, labels.home)),
    );
  }
}

function tab(id, title, { closable = true, placeholder = false } = {}) {
  const wrapper = element('div', { class: 'page-tab' });
  const link = placeholder
    ? element('span', { class: 'tab-label' }, title)
    : element('a', { class: 'tab-label', href: href(id, route.lang, openPages.get(id) ?? '') }, title);
  if (id === route.id) link.setAttribute('aria-current', 'page');
  wrapper.append(link);
  if (closable) {
    const close = element('button', {
      type: 'button', class: 'tab-close', 'aria-label': labels.closeTab + ' — ' + title, title: labels.closeTab,
    }, '×');
    close.addEventListener('click', () => {
      if (placeholder) detailPlaceholder = false;
      else openPages.delete(id);
      if (id === route.id) navigate([...openPages.keys()].at(-1) ?? 'home');
      else renderPageTabs();
    });
    wrapper.append(close);
  }
  return wrapper;
}

function renderPageTabs() {
  const tabs = [tab('home', labels.home, { closable: false })];
  if (detailPlaceholder) tabs.push(tab('', labels.details, { placeholder: true }));
  for (const id of openPages.keys()) tabs.push(tab(id, translated(byId.get(id).title)));
  pageTabs.replaceChildren(...tabs);
  const activeTab = pageTabs.querySelector('[aria-current]')?.parentElement;
  if (activeTab) activeTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function navigate(id) {
  location.hash = href(id, route.lang, openPages.get(id) ?? '');
}

function setMenu(open) {
  layout.toggleAttribute('data-menu-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}

function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeToggle.setAttribute('aria-pressed', String(dark));
  get('theme-icon').textContent = dark ? '☾' : '☀';
  preference('docs-theme', dark ? 'dark' : 'light');
}

function render() {
  route = readRoute();
  labels = copy[route.lang];
  const page = byId.get(route.id);
  document.documentElement.lang = route.lang === 'zh' ? 'zh-CN' : 'en';
  preference('docs-language', route.lang);
  if (page) {
    mode = page.method ? 'api' : 'guides';
    if (page.method) apiExpanded = true;
    openPages.set(route.id, route.section);
  }
  get('brand').href = href('home');
  get('brand-title').textContent = labels.brand;
  get('project').options[0].textContent = labels.brand;
  get('project').setAttribute('aria-label', labels.applications);
  document.querySelector('.skip-link').textContent = labels.skip;
  menuToggle.setAttribute('aria-label', labels.menu);
  get('language-label').textContent = labels.language;
  languagePicker.value = route.lang;
  themeToggle.setAttribute('aria-label', labels.theme);
  themeToggle.title = labels.theme;
  for (const button of modes) button.textContent = labels[button.dataset.mode];
  navigation.setAttribute('aria-label', labels.navigation);
  pageTabs.setAttribute('aria-label', labels.opened);
  menuButton('close-tabs', labels.closeTabs);
  menuButton('reset-search', labels.clearSearch);
  search.placeholder = labels.searchHint;
  get('search-label').textContent = labels.search;
  search.value = '';
  setMenu(false);
  renderNavigation();
  renderPage(page);
  renderPageTabs();
  const target = route.section && document.getElementById(route.section);
  if (target) target.scrollIntoView({ block: 'start' });
  else window.scrollTo(0, 0);
}

for (const button of modes) button.addEventListener('click', () => changeMode(button.dataset.mode));
get('toggle-directory').addEventListener('click', () => {
  const group = navigation.querySelector('.nav-group');
  if (group) group.open = !group.open;
});
get('close-tabs').addEventListener('click', () => {
  openPages.clear();
  detailPlaceholder = false;
  if (route.id === 'home') renderPageTabs();
  else navigate('home');
});
get('reset-search').addEventListener('click', () => {
  apiExpanded = Boolean(byId.get(route.id)?.method);
  changeMode(mode);
});
languagePicker.addEventListener('change', () => { location.hash = href(route.id, languagePicker.value, route.section); });
themeToggle.addEventListener('click', () => setTheme(themeToggle.getAttribute('aria-pressed') === 'false'));
search.addEventListener('input', renderNavigation);
search.addEventListener('keydown', event => {
  if (event.key === 'Enter') navigation.querySelector('.nav-item')?.click();
});
menuToggle.addEventListener('click', () => setMenu(!layout.hasAttribute('data-menu-open')));
navigation.addEventListener('click', event => {
  if (!event.target.closest('.nav-item') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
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
setTheme(preference('docs-theme') === 'dark');
render();

export function renderEndpoint(page, { labels, lang, element, section, dataTable, codeBlock, requestExample, href }) {
  const local = (zh, en) => lang === 'zh' ? zh : en;
  const request = requestExample(page);
  const response = page.example === undefined ? null : JSON.stringify(page.example, null, 2);
  const copy = element('button', {
    type: 'button', class: 'api-copy', 'aria-label': labels.copy + ' ' + page.path,
    'aria-live': 'polite', title: labels.copy,
  }, '▣');
  let resetCopy;
  copy.addEventListener('click', async () => {
    clearTimeout(resetCopy);
    try {
      await navigator.clipboard.writeText(page.path);
      copy.textContent = '✓';
      copy.title = labels.copied;
    } catch {
      copy.title = labels.copyError;
      copy.textContent = '!';
    }
    resetCopy = setTimeout(() => {
      copy.title = labels.copy;
      copy.textContent = '▣';
    }, 1300);
  });
  const address = element('div', { class: 'api-address' },
    element('span', { class: 'api-method' }, page.method), element('code', {}, page.path), copy);
  const tabs = element('div', { class: 'api-tabs', role: 'tablist', 'aria-label': local('端点视图', 'Endpoint views') });
  const body = element('div', { class: 'api-tab-panel', id: 'endpoint-tab-panel', role: 'tabpanel', tabindex: '0' });

  const errorFields = [
    ['Code', 'int', true, '业务代码，非 0 表示失败', 'Business code. Nonzero indicates failure'],
    ['Message', 'string', true, '业务消息', 'Business message'],
  ];
  const helpPages = {
    api_code: 'provider-codes', currency: 'currency-codes', isMobile: 'device-types',
    gameType: 'game-categories', lang: 'language-codes',
  };

  function table(fields, defaults = {}) {
    const headers = [labels.field, labels.type, labels.required, local('默认值', 'Default'), labels.description];
    const rows = fields.map(([name, type, required, zh, en]) => {
      const description = element('span', {}, local(zh, en));
      const guide = helpPages[name];
      if (guide) description.append(' ', element('a', { class: 'api-help', href: href(guide) }, local('说明', 'Guide')));
      return [
        element('code', {}, name),
        element('code', {}, type),
        element('span', { class: required ? 'api-required' : 'api-optional' }, required ? labels.yes : labels.no),
        defaults[name] ?? '',
        description,
      ];
    });
    return dataTable(headers, rows);
  }

  const successFields = [...(page.responseFields ?? [])];
  if (page.example?.Data && successFields.some(([name]) => name.startsWith('Data.') || name.startsWith('Data['))) {
    const dataType = Array.isArray(page.example.Data) ? 'array' : 'object';
    successFields.splice(2, 0, ['Data', dataType, true, '业务数据', 'Business data']);
  }
  const choices = [
    [local('文档', 'Docs'), () => [
      section('request-parameters', labels.request, table(page.fields)),
      ...(successFields.length ? [section('response-fields', labels.response, table(successFields, {
        Code: '0', Message: local('成功', 'Success'),
      }))] : []),
      section('error-response', local('失败响应', 'Error response'), table(errorFields)),
      section('request-example', labels.requestExample, codeBlock('cURL', request)),
      ...(response === null ? [] : [section('response-example', labels.responseExample, codeBlock('JSON', response))]),
      section('error-example', local('失败响应示例', 'Example error response'), codeBlock('JSON', JSON.stringify({
        Code: -1, Message: '商户不存在',
      }, null, 2)), element('p', {}, local('该示例表示商户不存在。', 'This example indicates the merchant does not exist.'))),
      ...(page.notes ?? []).map(note => element('p', { class: 'callout' }, note[lang])),
    ]],
    ['JSON', () => [codeBlock('JSON', JSON.stringify({
      method: page.method, path: page.path,
      fields: page.fields.map(([name, type, required, zh, en]) => ({ name, type, required, description: local(zh, en) })),
      responseFields: (page.responseFields ?? []).map(([name, type, required, zh, en]) => ({ name, type, required, description: local(zh, en) })),
    }, null, 2))]],
    ['TypeScript', () => [codeBlock('TypeScript', [
      'export interface Request {',
      ...page.fields.map(([name, type, required]) => {
        const fieldType = ({ int: 'number', integer: 'number', float: 'number', double: 'number', array: 'unknown[]', object: 'Record<string, unknown>' })[type] ?? type;
        return '  ' + JSON.stringify(name) + (required ? '' : '?') + ': ' + fieldType + ';';
      }),
      '}',
    ].join('\n'))]],
    [local('本地示例', 'Local example'), () => [
      element('p', { class: 'api-preview-note' }, local('本地预览。使用示例数据，无网络请求。', 'Local preview with sample data. No network requests.')),
      codeBlock('cURL', request),
      ...(response === null ? [] : [codeBlock('JSON', response)]),
    ]],
  ];
  const icons = ['▤', '{···}', 'TS', '▷'];
  const buttons = choices.map(([name], index) => element('button', {
    type: 'button', role: 'tab', id: 'endpoint-tab-' + index, 'aria-controls': body.id,
  }, element('span', { class: 'api-tab-icon', 'aria-hidden': 'true' }, icons[index]), name));
  function select(index) {
    buttons.forEach((button, position) => {
      button.setAttribute('aria-selected', String(index === position));
      button.tabIndex = index === position ? 0 : -1;
    });
    body.setAttribute('aria-labelledby', buttons[index].id);
    body.replaceChildren(...choices[index][1]());
  }
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => select(index));
    button.addEventListener('keydown', event => {
      const last = buttons.length - 1;
      const target = ({
        ArrowLeft: (index + last) % buttons.length,
        ArrowRight: (index + 1) % buttons.length,
        Home: 0, End: last,
      })[event.key];
      if (target === undefined) return;
      event.preventDefault();
      select(target);
      buttons[target].focus();
    });
  });
  const refresh = element('button', { class: 'api-refresh', type: 'button' },
    element('span', { 'aria-hidden': 'true' }, '↻'), local('刷新', 'Refresh'));
  refresh.addEventListener('click', () => select(0));
  tabs.append(...buttons);
  select(0);
  return [refresh, address, tabs, body];
}

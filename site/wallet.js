const account = ['account', 'string', true, '商户号', 'Merchant account identifier'];
const key = ['api_key', 'string', true, '商户密钥', 'Merchant API key'];
const username = ['username', 'string', true, '会员账号', 'Member username'];
const password = ['password', 'string', true, '会员密码', 'Member password'];
const provider = ['api_code', 'string', true, '接口代码', 'Game provider code'];
const currency = ['currency', 'string', true, '货币代码', 'Currency code'];
const ip = ['ip', 'string', false, '会员客户端 IP', 'Member client IP address'];
const merchant = [account, key];
const member = [...merchant, username, password, provider];
const transfer = [
  ...member,
  ['amount', 'int', true, '转账金额，整数且至少为 1', 'Transfer amount as a whole number, minimum 1'],
  ['transferno', 'string', true, '16 至 32 个字符的订单号', 'Order number of 16 to 32 characters'],
  currency,
  ip,
];
const envelope = [
  ['Code', 'int', true, '业务代码，0 表示成功', 'Business code. Zero indicates success'],
  ['Message', 'string', true, '业务消息', 'Business message'],
];

export const wallet = [
  {
    id: 'register', group: 'players', method: 'POST', path: '/ley/register',
    title: { zh: '注册会员', en: 'Register member' },
    description: { zh: '在指定游戏接口和货币下注册会员。', en: 'Register a member for the selected game provider and currency.' },
    fields: [...member, currency, ['url', 'string', false, '注册 URL', 'Registration URL'], ip],
    responseFields: [...envelope, ['Data.username', 'string', true, '注册成功的会员账号', 'Registered username']],
    example: { Code: 0, Message: 'Success', Data: { username: 'member_example' } },
  },
  {
    id: 'login', group: 'players', method: 'POST', path: '/ley/login',
    title: { zh: '登录游戏', en: 'Launch game' },
    description: { zh: '为指定会员获取游戏启动链接。', en: 'Get a game launch URL for a member.' },
    fields: [
      ...member,
      ['isMobile', 'int', false, '终端类型，0 为桌面端（默认），1 为移动端', 'Device type. 0 for desktop (default), 1 for mobile'],
      ['gameType', 'int', false, '游戏类型，默认值为 1', 'Game category. Defaults to 1'],
      ['gameCode', 'string', false, '子游戏代码，默认 0 表示大厅', 'Subgame code. The default of 0 opens the lobby'],
      ['lang', 'string', false, '语言代码，部分接口根据货币选择语言', 'Language code. Some providers select the language based on currency'],
      currency, ip,
      ['returnurl', 'string', false, '游戏返回地址，部分游戏支持', 'Return URL supported by some games'],
    ],
    responseFields: [...envelope, ['Data.url', 'string', true, '游戏启动链接', 'Game launch URL']],
    example: { Code: 0, Message: 'Success', Data: { url: 'https://game.example/launch' } },
  },
  {
    id: 'balance', group: 'wallet', method: 'POST', path: '/ley/balance',
    title: { zh: '查询会员余额', en: 'Get member balance' },
    description: { zh: '查询指定会员的游戏余额。', en: 'Read the selected member’s game balance.' },
    fields: [...member, currency, ip],
    responseFields: [...envelope, ['Data.balance', 'string', true, '会员游戏余额', 'Member game balance']],
    example: { Code: 0, Message: 'Success', Data: { balance: '125.00' } },
  },
  {
    id: 'deposit', group: 'wallet', method: 'POST', path: '/ley/deposit',
    title: { zh: '转入游戏分数', en: 'Transfer game credits in' },
    description: { zh: '将游戏分数转入指定会员账户。', en: 'Transfer game credits into the selected member account.' },
    fields: transfer,
    responseFields: [...envelope, ['Data.deposit', 'string', true, '成功转入的分数', 'Amount transferred in']],
    example: { Code: 0, Message: 'Success', Data: { deposit: '25' } },
  },
  {
    id: 'withdrawal', group: 'wallet', method: 'POST', path: '/ley/withdrawal',
    title: { zh: '转出游戏分数', en: 'Transfer game credits out' },
    description: { zh: '将游戏分数从指定会员账户转出。', en: 'Transfer game credits out of the selected member account.' },
    fields: transfer,
    responseFields: [...envelope, ['Data.withdrawal', 'string', true, '成功转出的分数', 'Amount transferred out']],
    example: { Code: 0, Message: 'Success', Data: { withdrawal: '25' } },
  },
  {
    id: 'orderstatus', group: 'records', method: 'POST', path: '/ley/orderstatus',
    title: { zh: '查询转账订单状态', en: 'Get transfer status' },
    description: { zh: '按订单号查询单笔转账。', en: 'Look up a transfer by its order number.' },
    fields: [
      ...merchant,
      ['order', 'string', true, '转账订单号', 'Transfer order number'],
      username,
      ['type', 'string', true, 'IN 表示转入，OUT 表示转出', 'IN for transfers in, OUT for transfers out'],
      provider,
      currency,
    ],
    responseFields: [...envelope, ['Data.status', 'string', true, 'success 成功，fail 失败，error 表示订单不存在', 'success, fail, or error when the order is missing']],
    example: { Code: 0, Message: 'Success', Data: { status: 'success' } },
  },
  {
    id: 'orderrecord', group: 'records', method: 'POST', path: '/ley/orderrecord',
    title: { zh: '获取转账记录', en: 'List transfer records' },
    description: { zh: '分页查询商户的转账记录，可按时间、会员或订单号筛选。', en: 'Page through merchant transfers with filters such as time, member, and order number.' },
    fields: [
      ['start_at', 'int', false, '开始时间，10 位 Unix 秒级时间戳', 'Start time as a 10-digit Unix timestamp in seconds'],
      ['end_at', 'int', false, '结束时间，10 位 Unix 秒级时间戳', 'End time as a 10-digit Unix timestamp in seconds'],
      ...merchant,
      ['currency', 'string', false, '货币代码', 'Currency code'],
      ['username', 'string', false, '会员账号，省略时返回所有会员的记录', 'Member username. Omit to include all members'],
      ['api_code', 'string', false, '接口代码，省略时返回所有接口的记录', 'Provider code. Omit to include all providers'],
      ['status', 'string', false, 'success 成功，fail 失败', 'success or fail'],
      ['type', 'string', false, 'IN 转入，OUT 转出', 'IN for transfers in, OUT for transfers out'],
      ['transferno', 'string', false, '订单号', 'Transfer order number'],
      ['page', 'int', false, '页码，默认为 1', 'Page number. Defaults to 1'],
      ['pageSize', 'int', false, '每页条数，默认为 100，最大 100', 'Page size. Defaults to 100 with a maximum of 100'],
    ],
    responseFields: [
      ...envelope,
      ['Data.total_count', 'int', true, '总条数', 'Total number of records'],
      ['Data.lastPage', 'int', true, '最后页码', 'Last page number'],
      ['Data.pageSize', 'int', true, '每页条数', 'Page size'],
      ['Data.page', 'int', true, '当前页码', 'Current page number'],
      ['Data.data', 'array', true, '转账记录', 'Transfer records'],
      ['Data.data[].transferno', 'string', true, '订单号', 'Transfer order number'],
      ['Data.data[].username', 'string', true, '会员账号', 'Member username'],
      ['Data.data[].amount', 'string', true, '转账金额', 'Transfer amount'],
      ['Data.data[].status', 'string', true, '转账状态', 'Transfer status'],
      ['Data.data[].currency', 'string', true, '货币代码', 'Currency code'],
      ['Data.data[].type', 'int', true, '转账方向，见下方说明', 'Transfer direction. See note below'],
      ['Data.data[].api_code', 'string', true, '接口代码', 'Game provider code'],
      ['Data.data[].time', 'string', true, '转账时间', 'Transfer time'],
    ],
    notes: [{
      zh: '参考资料将返回的 type 声明为整数，但用 IN 和 OUT 描述其含义。返回值编码需以实际接口为准。',
      en: 'The reference declares the returned type as an integer and describes its directions as IN and OUT. Verify the response encoding with your provider.',
    }],
    example: { Code: 0, Message: 'Success', Data: { total_count: 0, lastPage: 1, pageSize: 100, page: 1, data: [] } },
  },
  {
    id: 'credit', group: 'wallet', method: 'POST', path: '/ley/credit',
    title: { zh: '获取商户接口余额', en: 'Get merchant credit' },
    description: { zh: '按货币查询商户通用或指定接口的余额。', en: 'Read general or provider-specific merchant balances for a currency.' },
    fields: [
      ...merchant,
      ['api_code', 'string', false, 'CURRENCY 仅查通用余额。指定其他接口代码查询对应余额。省略则返回通用和接口余额。', 'Use CURRENCY for general credit, a provider code for a single balance, or omit it for both general and provider balances'],
      currency,
    ],
    responseFields: [
      ...envelope,
      ['Data[].name', 'string', true, '接口名称', 'Provider name'],
      ['Data[].code', 'string', true, '接口代码', 'Provider code'],
      ['Data[].money', 'string', true, '接口余额', 'Provider balance'],
    ],
    example: { Code: 0, Message: 'Success', Data: [{ name: 'General credit', code: 'CURRENCY', money: '250.00' }] },
  },
];

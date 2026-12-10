const merchant = [
  ['account', 'string', true, '商户号', 'Merchant account identifier'],
  ['api_key', 'string', true, '商户密钥', 'Merchant API key'],
];
const provider = ['api_code', 'string', false, '接口代码，省略时包含所有接口', 'Provider code. Omit to include all providers'];
const currency = ['currency', 'string', false, '货币代码，省略时包含所有货币', 'Currency code. Omit to include all currencies'];
const requiredCurrency = ['currency', 'string', true, '货币代码', 'Currency code'];
const paging = (size) => [
  ['page', 'int', false, '页码，默认为 1', 'Page number. Defaults to 1'],
  ['pageSize', 'int', false, '每页默认和最大条数为 ' + size, 'Default and maximum page size are ' + size],
];
const catalogFilters = [
  ...merchant,
  ['status', 'int', false, '1 正常，0 关闭', '1 active, 0 disabled'],
  currency,
  provider,
];
const gameFilters = [
  ...catalogFilters,
  ['gameType', 'int', false, '游戏类型', 'Game category'],
  ['maintenance', 'int', false, '0 维护中，1 未维护', '0 in maintenance, 1 not in maintenance'],
];
const envelope = [
  ['Code', 'int', true, '业务代码，0 表示成功', 'Business code. Zero indicates success'],
  ['Message', 'string', true, '业务信息', 'Business message'],
];
const pageResponse = [
  ...envelope,
  ['Data.total_count', 'int', true, '总条数', 'Total records'],
  ['Data.lastPage', 'int', true, '总页码', 'Last page number'],
  ['Data.pageSize', 'int', true, '每页条数', 'Page size'],
  ['Data.page', 'int', true, '当前页码', 'Current page'],
  ['Data.data', 'array', true, '记录列表', 'Records'],
];
const recordField = (name, type, zh, en) => ['Data.data[].' + name, type, true, zh, en];
const pageExample = (record, pageSize = 100) => ({
  Code: 0, Message: 'Success', Data: { total_count: 1, lastPage: 1, pageSize, page: 1, data: [record] },
});
const catalogResponse = [
  ...pageResponse,
  recordField('id', 'int', '唯一数据 ID', 'Unique record ID'),
  recordField('title', 'string', '默认名称', 'Default display name'),
  recordField('code', 'string', '接口代码', 'Provider code'),
  recordField('gameType', 'int', '游戏类型', 'Game category'),
];
const localizedGameFields = [
  recordField('lang_params', 'array', '多语言列表', 'Localized names'),
  recordField('lang_params[].code', 'string', '语言代码', 'Language code'),
  recordField('lang_params[].name', 'string', '语言名称', 'Language name'),
  recordField('lang_params[].title', 'string', '对应语言的名称', 'Localized display title'),
  recordField('currency_list', 'array', '支持的货币', 'Supported currency codes'),
  recordField('maintenance', 'int', '0 维护中，1 未维护', '0 in maintenance, 1 not in maintenance'),
  recordField('status', 'int', '1 正常，0 关闭', '1 active, 0 disabled'),
];
const catalogExample = {
  id: 100, title: 'Example game', code: 'AG', gameType: 1, gameCode: '0',
  lang_params: [{ code: 'EN', name: 'English', title: 'Example game' }],
  currency_list: ['USD'], maintenance: 1, status: 1,
};
const rtpFields = [
  ...merchant,
  ['username', 'string', true, '会员账号', 'Member username'],
  ['password', 'string', true, '会员密码', 'Member password'],
  ['api_code', 'string', true, '支持 PGS、FCS、CQ9S、JILIS、JDBS、WGS、PPS', 'One of PGS, FCS, CQ9S, JILIS, JDBS, WGS, PPS'],
  ['currency', 'string', true, '支持 CNY、HKD、IDR、JPY、NGN、THB、USD、VND', 'One of CNY, HKD, IDR, JPY, NGN, THB, USD, VND'],
];
const rtpResponse = [...envelope, ['Data.rtp', 'string', true, '玩家 RTP 值', 'Player RTP value']];

export const endpoints = [
  {
    id: 'gamerecord', group: 'records', method: 'POST', path: '/ley/gamerecord',
    title: { zh: '获取游戏记录', en: 'List game records' },
    description: { zh: '按时间段查询游戏注单，可筛选会员、接口和注单状态。', en: 'Page through game records for a time range with optional member, provider, and bet status filters.' },
    fields: [
      ['start_at', 'int', true, '开始时间，10 位 Unix 秒级时间戳', 'Start time as a 10-digit Unix timestamp in seconds'],
      ['end_at', 'int', true, '结束时间，10 位 Unix 秒级时间戳', 'End time as a 10-digit Unix timestamp in seconds'],
      ...merchant, requiredCurrency,
      ['username', 'string', false, '会员账号，省略时包含所有会员', 'Member username. Omit to include all members'],
      provider,
      ['status', 'int', false, '1 已结算，2 未结算，3 无效注单，4 已退款', '1 settled, 2 unsettled, 3 invalid, 4 refunded'],
      ...paging(500),
    ],
    responseFields: [
      ...pageResponse,
      recordField('rowid', 'string', '唯一注单号', 'Unique bet identifier'),
      recordField('billNo', 'string', '注单流水号', 'Bet transaction number'),
      recordField('code', 'string', '接口代码', 'Provider code'),
      recordField('username', 'string', '会员账号', 'Member username'),
      recordField('playName', 'string', '游戏账号', 'Game account'),
      recordField('gameType', 'int', '游戏类型', 'Game category'),
      recordField('playType', 'string', '游戏名称', 'Game name'),
      recordField('xzhm', 'string', '下注号码，部分接口返回', 'Bet selection, populated by some providers'),
      recordField('Odds', 'string', '赔率，部分接口返回', 'Odds, populated by some providers'),
      recordField('tableCode', 'string', '桌号，部分接口返回', 'Table number, populated by some providers'),
      recordField('roundNo', 'string', '局号或期号，部分接口返回', 'Round or draw number, populated by some providers'),
      recordField('betAmount', 'string', '投注金额', 'Wagered amount'),
      recordField('validBetAmount', 'string', '有效投注额', 'Valid wagered amount'),
      recordField('netAmount', 'string', '输赢金额，不含本金', 'Net win or loss excluding stake'),
      recordField('status', 'int', '注单状态', 'Bet status'),
      recordField('Lottery_results', 'string', '开奖结果，部分接口返回', 'Draw result, populated by some providers'),
      recordField('betTime', 'int', '10 位 Unix 秒级投注时间戳', 'Bet time as a 10-digit Unix timestamp in seconds'),
    ],
    example: pageExample({
      rowid: 'record_example', billNo: 'bill_example', code: 'AG', username: 'member_example',
      playName: 'game_member_example', gameType: 1, playType: 'Example game', xzhm: '',
      Odds: '', tableCode: '', roundNo: '', betAmount: '10.00', validBetAmount: '10.00',
      netAmount: '-10.00', status: 1, Lottery_results: '', betTime: 1700000000,
    }, 500),
  },
  {
    id: 'api_code_list', group: 'catalog', method: 'POST', path: '/ley/api_code/list',
    title: { zh: '获取接口列表', en: 'List game providers' },
    description: { zh: '返回接口目录，也包含商户尚未开通的接口。', en: 'List the provider catalog, including providers that the merchant has not activated.' },
    fields: [...catalogFilters, ...paging(100)],
    responseFields: [
      ...pageResponse,
      recordField('name', 'string', '接口名称', 'Provider name'),
      recordField('code', 'string', '接口代码', 'Provider code'),
      recordField('status', 'int', '1 正常，0 关闭或维护', '1 active, 0 disabled or in maintenance'),
      recordField('currency', 'string', '货币代码', 'Currency code'),
    ],
    example: pageExample({ name: 'Example provider', code: 'AG', status: 1, currency: 'USD' }),
  },
  {
    id: 'api_code_game', group: 'catalog', method: 'POST', path: '/ley/api_code/game',
    title: { zh: '获取游戏列表', en: 'List games and lobbies' },
    description: { zh: '返回游戏目录，也包含商户尚未开通的游戏。', en: 'List the game catalog, including games that the merchant has not activated.' },
    fields: [...gameFilters, ...paging(100)],
    responseFields: [
      ...catalogResponse,
      recordField('gameCode', 'string', '游戏代码，0 表示支持大厅', 'Game code. A value of 0 indicates lobby support'),
      ...localizedGameFields,
    ],
    example: pageExample(catalogExample),
  },
  {
    id: 'gamelist', group: 'catalog', method: 'POST', path: '/ley/gamelist',
    title: { zh: '获取子游戏列表', en: 'List subgames' },
    description: { zh: '返回子游戏列表，包括图标、多语言名称和推荐标签。', en: 'List subgames with icons, localized names, and catalog labels.' },
    fields: [
      ...gameFilters,
      ['terminal', 'int', false, '1 全部，2 H5，3 网页端', '1 all, 2 H5, 3 web'],
      ['label', 'string', false, 'new 最新，hot 热门，reco 推荐', 'new for latest, hot for popular, reco for recommended'],
      ...paging(100),
    ],
    responseFields: [
      ...catalogResponse,
      recordField('gameCode', 'string', '子游戏代码', 'Subgame code'),
      ...localizedGameFields,
      recordField('img', 'string', '默认图标', 'Default icon URL'),
      recordField('img_en', 'string', '英文图标', 'English icon URL'),
      recordField('sort', 'int', '数字越大越靠前', 'Larger values appear first'),
      recordField('label', 'array', 'new 最新，hot 热门，reco 推荐', 'Catalog labels: new, hot, reco'),
    ],
    example: pageExample({
      ...catalogExample, gameCode: 'example_game', img: 'https://game.example/icon.png',
      img_en: 'https://game.example/icon-en.png', sort: 100, label: ['new'],
    }),
  },
  {
    id: 'get_rtp', group: 'management', method: 'POST', path: '/ley/get_rtp',
    title: { zh: '获取玩家 RTP', en: 'Get player RTP' },
    description: { zh: '查询会员的 RTP，仅星汇支持。', en: 'Read the member’s RTP on supported Xinghui providers.' },
    fields: rtpFields,
    responseFields: rtpResponse,
    example: { Code: 0, Message: 'Success', Data: { rtp: '85' } },
  },
  {
    id: 'edit_rtp', group: 'management', method: 'POST', path: '/ley/edit_rtp',
    title: { zh: '修改玩家 RTP', en: 'Update player RTP' },
    description: { zh: '设置会员的 RTP，仅星汇支持。', en: 'Update the member’s RTP on supported Xinghui providers.' },
    fields: [...rtpFields, ['rtp', 'int', true, '允许范围为 30 至 90', 'Accepted range is 30 through 90']],
    responseFields: rtpResponse,
    example: { Code: 0, Message: 'Success', Data: { rtp: '85' } },
  },
  {
    id: 'result', group: 'management', method: 'POST', path: '/ley/result',
    title: { zh: '查询开奖结果', en: 'Get game result' },
    description: { zh: '按游戏单号获取结果链接，目前仅支持 AG。', en: 'Get the result URL for a game record. Currently supported by AG.' },
    fields: [
      ...merchant,
      ['api_code', 'string', true, '接口代码，目前仅支持 AG', 'Provider code. Currently AG only'],
      ['rowid', 'string', true, '游戏单号', 'Game record identifier'],
      requiredCurrency,
    ],
    responseFields: [...envelope, ['Data.url', 'string', true, '结果链接', 'Result URL']],
    example: { Code: 0, Message: 'Success', Data: { url: 'https://game.example/result' } },
  },
];

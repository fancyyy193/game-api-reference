const bilingual = (en, zh) => ({ en, zh });

export const guides = [
  {
    id: 'quickstart',
    group: 'guides',
    title: bilingual('Quickstart', '快速开始'),
    description: bilingual('Send your first form-encoded API request from your server.', '从服务端发送第一条表单 API 请求。'),
    sections: [
      {
        id: 'credentials',
        title: bilingual('Prepare your credentials', '准备接入参数'),
        paragraphs: [
          bilingual('Obtain the API base URL, merchant account (account), and merchant key (api_key) from your service contact. Keep the key on your server and use it over HTTPS.', '向服务方获取 API 基础地址、商户号（account）和商户密钥（api_key）。将密钥保存在服务端，并通过 HTTPS 发送请求。'),
        ],
      },
      {
        id: 'first-request',
        title: bilingual('Register a test member', '注册测试会员'),
        paragraphs: [
          bilingual('Use POST /ley/register with the account credentials, member credentials, and the provider code. The address and values below are placeholders.', '使用 POST /ley/register，并提交商户参数、会员参数和接口代码。以下地址及参数值均为占位内容。'),
        ],
        code: {
          label: bilingual('cURL example', 'cURL 示例'),
          text: [
            'curl --request POST "https://api.example.com/ley/register"',
            '  --form "account=MERCHANT_ID"',
            '  --form "api_key=YOUR_API_KEY"',
            '  --form "username=member_example"',
            '  --form "password=MEMBER_PASSWORD"',
            '  --form "api_code=PROVIDER_CODE"',
            '  --form "currency=USD"',
          ].join(' \\\n'),
        },
      },
      {
        id: 'check-response',
        title: bilingual('Check the business result', '检查业务结果'),
        paragraphs: [
          bilingual('After checking the HTTP status, read the response fields described for the endpoint. In the common response envelope, Code 0 indicates success and Message describes the outcome.', '检查 HTTP 状态后，按接口文档读取响应字段。通用响应结构中，Code 为 0 表示成功，Message 描述处理结果。'),
        ],
      },
    ],
  },
  {
    id: 'integration',
    group: 'guides',
    title: bilingual('Integration guide', '接入流程'),
    description: bilingual('Connect member registration, game launch, wallet transfers, and record reconciliation.', '对接会员注册、游戏启动、钱包转账及记录对账。'),
    sections: [
      {
        id: 'member-and-launch',
        title: bilingual('Member and game launch', '会员与游戏启动'),
        paragraphs: [
          bilingual('Register the member for the chosen provider. Confirm the provider, currency, language, and device parameters required by the launch endpoint before requesting a game URL.', '为选定接口注册会员。请求游戏地址前，核对启动接口要求的接口代码、货币、语系和终端类型参数。'),
        ],
      },
      {
        id: 'wallet-reconciliation',
        title: bilingual('Wallet and reconciliation', '钱包与对账'),
        paragraphs: [
          bilingual('Record the transfer order number before sending a transfer. If the outcome is unclear, query its status with that order number before attempting another transfer.', '发起转账前记录订单号。若结果不明确，先使用原订单号查询转账状态，再决定后续操作。'),
          bilingual('Reconcile transfers against wallet balances and the records returned by the relevant endpoints. For game records, preserve the query time window and page through the available results.', '使用钱包余额及相关接口返回的记录进行对账。查询游戏注单时，保留查询时间范围并逐页获取可用数据。'),
        ],
      },
    ],
  },
  {
    id: 'provider-codes',
    group: 'guides',
    title: bilingual('Provider codes', '接口代码'),
    description: bilingual('Look up public api_code values and confirm supported currencies for your integration.', '查询公开的 api_code 值并核对接入所需的货币支持。'),
    sections: [
      {
        id: 'providers',
        title: bilingual('Provider code reference', '接口代码参考'),
        paragraphs: [
          bilingual('Pass the exact code in api_code. Currency support varies by provider and endpoint. Check the game catalog for your merchant account before enabling a combination.', '在 api_code 中传入准确的代码。不同接口和 API 对货币的支持有所不同。启用组合前，请查询商户账号的游戏目录。'),
        ],
        table: {
          headers: [bilingual('Code', '接口代码'), bilingual('Provider or product', '接口或产品')],
          rows: [
            ['AG', bilingual('AG Live', 'AG视讯')], ['AGDZ', bilingual('AG Slots', 'AG电子')],
            ['DG', bilingual('DG Live', 'DG视讯')], ['LEG', bilingual('Leyou Cards', '乐游棋牌')],
            ['IBC', bilingual('Saba Sports', '沙巴体育')], ['SS', bilingual('SS Sports', '三晟体育')],
            ['TFG', bilingual('Thunder Fire Esports', '雷火电竞')], ['BSQP', bilingual('BSQP Cards', '百盛棋牌')],
            ['KX', bilingual('KX Cards', '凯旋棋牌')], ['AB', bilingual('Allbet Live', '欧博视讯')],
          ],
        },
      },
    ],
  },
  {
    id: 'currency-codes',
    group: 'guides',
    title: bilingual('Currency codes', '货币代码'),
    description: bilingual('Look up the public currency reference values.', '查询公开的 currency 参考值。'),
    sections: [
      {
        id: 'currencies',
        title: bilingual('Currency code reference', '货币代码参考'),
        paragraphs: [
          bilingual('Use the currency codes accepted by the selected endpoint and provider.', '请使用所选 API 和接口均支持的货币代码。'),
        ],
        table: {
          headers: [bilingual('Code', '货币代码'), bilingual('Currency', '货币')],
          rows: [
            ['CNY', bilingual('Chinese yuan', '人民币')], ['HKD', bilingual('Hong Kong dollar', '港元')],
            ['USD', bilingual('US dollar', '美元')], ['JPY', bilingual('Japanese yen', '日元')],
            ['KRW', bilingual('South Korean won', '韩元')], ['VND', bilingual('Vietnamese đồng', '越南盾')],
            ['THB', bilingual('Thai baht', '泰铢')], ['BRL', bilingual('Brazilian real', '巴西雷亚尔')],
            ['KHR', bilingual('Cambodian riel', '柬埔寨瑞尔')], ['IDR', bilingual('Indonesian rupiah', '印度尼西亚卢比')],
            ['EUR', bilingual('Euro', '欧元')], ['MMK', bilingual('Myanmar kyat', '缅甸缅元')],
            ['NGN', bilingual('Nigerian naira', '尼日利亚奈拉')],
          ],
        },
      },
    ],
  },
  {
    id: 'bet-status',
    group: 'guides',
    title: bilingual('Bet record status', '注单状态'),
    description: bilingual('Interpret the status field on a game record.', '查询游戏注单中 status 字段的含义。'),
    sections: [
      {
        id: 'statuses',
        title: bilingual('Status values', '状态参考值'),
        paragraphs: [],
        table: {
          headers: [bilingual('Value', '值'), bilingual('Bet record status', '注单状态')],
          rows: [
            ['1', bilingual('Settled', '已结算')], ['2', bilingual('Unsettled', '未结算')],
            ['3', bilingual('Invalid bet', '无效注单')], ['4', bilingual('Refunded', '已退款')],
          ],
        },
      },
    ],
  },
  {
    id: 'device-types',
    group: 'guides',
    title: bilingual('Device types', '终端类型'),
    description: bilingual('Choose the isMobile value for the game launch.', '为游戏启动选择 isMobile 参数值。'),
    sections: [{
      id: 'devices',
      title: bilingual('Device type values', '终端类型参考值'),
      paragraphs: [],
      table: {
        headers: [bilingual('Value', '值'), bilingual('Device', '终端')],
        rows: [
          ['0', bilingual('Desktop (default)', '电脑（默认）')],
          ['1', bilingual('Mobile', '手机')],
        ],
      },
    }],
  },
  {
    id: 'game-categories',
    group: 'guides',
    title: bilingual('Game categories', '游戏类型'),
    description: bilingual('Look up supported gameType values.', '查询 gameType 参考值。'),
    sections: [{
      id: 'categories',
      title: bilingual('Game category values', '游戏类型参考值'),
      paragraphs: [],
      table: {
        headers: [bilingual('Value', '值'), bilingual('Category', '类型')],
        rows: [
          ['1', bilingual('Live dealer (default)', '真人（默认）')],
          ['2', bilingual('Fishing games', '捕鱼')], ['3', bilingual('Slots', '电子')],
          ['4', bilingual('Lottery', '彩票')], ['5', bilingual('Sports', '体育')],
          ['6', bilingual('Table and card games', '棋牌')], ['7', bilingual('Esports', '电竞')],
        ],
      },
    }],
  },
  {
    id: 'language-codes',
    group: 'guides',
    title: bilingual('Game language codes', '语系'),
    description: bilingual('Look up lang values for the game interface.', '查询游戏界面的 lang 参考值。'),
    sections: [{
      id: 'languages',
      title: bilingual('Language code reference', '语系参考值'),
      paragraphs: [
        bilingual('You can omit lang if you have no specific language requirement. Some providers derive the display language from currency.', '没有特定语系要求时可省略 lang。部分接口根据 currency 决定显示语系。'),
      ],
      table: {
        headers: [bilingual('Value', '值'), bilingual('Language', '语系')],
        rows: [
          ['CN', bilingual('Simplified Chinese (default)', '中文简体（默认）')],
          ['TW', bilingual('Traditional Chinese', '中文繁体')], ['EN', bilingual('English', '英文')],
          ['JP', bilingual('Japanese', '日语')], ['KR', bilingual('Korean', '韩语')],
          ['VI', bilingual('Vietnamese', '越南语')], ['TH', bilingual('Thai', '泰语')],
          ['BR', bilingual('Brazilian Portuguese', '葡萄牙语（巴西）')],
          ['KH', bilingual('Khmer', '高棉语')], ['ID', bilingual('Indonesian', '印度尼西亚语')],
        ],
      },
    }],
  },
];

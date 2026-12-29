import { useEffect, useMemo, useRef, useState } from "react"
import { ChevronDown, ChevronLeft, ChevronRight, ListTree, MapPin, Search } from "lucide-react"
import { Device, Footer, Header } from "@/components/site/Shell"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { MAIL, screen, useLang } from "@/lib/i18n"
import * as F from "@/components/guide/figures"

/**
 * 使用手册：左侧按大类分组、可展开收起的目录，右侧一次只显示一篇（分页，`#slug` 可直接分享）。
 * 思路取自少数派长文《记了 10 年账，我还是决定自己 Vibe Coding 一款记账 App》：
 * 先讲记账的终点（FIRE），再是「概念词典」（一个概念一篇：定义 / 怎么算 / App 里在哪 / 相关概念），
 * 然后是和常见记账 App 的区别、记账方法、各页面功能。
 * 语气是引导式的；能画成图的尽量画（components/guide/figures.tsx），文字只讲「为什么」。
 * 功能名、路径、公式、免费 / Pro 划分都按 FIRE 仓库里的 App 文案、MetricExplainer 和 Entitlement 核对过，
 * App 改了这里跟着改。
 */

type L = [string, string]
type Block =
  | { p: L }
  | { tip: L }
  | { list: L[] }
  | { steps: L[] }
  | { table: { headers: L[]; rows: L[][] } }
  | { img: string; cap: L }
  | { fig: React.ComponentType }
  | { def: L }
  | { formula: L }
  | { where: [L, L][] }
  | { related: string[] }
  | { index: true }
  | { cardmap: [L, L, string][] }
/** short / loc 只有概念页有：给「概念索引」那张表用 */
/** isNew：最近一个版本新上的功能，目录和标题旁挂「New」（下个版本发布时摘掉旧的） */
type Page = { slug: string; title: L; lead: L; blocks: Block[]; short?: L; loc?: L; isNew?: boolean }
type Group = { id: string; title: L; pages: Page[] }

const MORE_INFO: L = ["点开 FIRE 页的指标卡片，可看完整解释：它是什么、为什么重要、怎么改善。", "Open a card on the FIRE tab for the full explanation: what it is, why it matters, how to improve it."]

const GROUPS: Group[] = [
{
  "id": "v1-1-1",
  "title": [
    "v1.1.1 新功能",
    "v1.1.1 features"
  ],
  "pages": [
    {
      "slug": "v1-1-1",
      "title": [
        "v1.1.1：从这里开始",
        "v1.1.1: start here"
      ],
      "lead": [
        "把新功能放进日常记账：选好周期、处理到期计划，再给账单留下完整记录。",
        "Put the updates into everyday use: choose a cycle, review due plans and keep complete bill records."
      ],
      "blocks": [
        {
          "cardmap": [
            [
              [
                "记账周期与日历",
                "Cycles and calendar"
              ],
              [
                "按自己的起始日看账",
                "Track using your own start day"
              ],
              "accounting-period"
            ],
            [
              [
                "月、季、年预算",
                "Period budgets"
              ],
              [
                "总额、分类和智能预算",
                "Totals, categories and Smart Budget"
              ],
              "budget"
            ],
            [
              [
                "计划入账与识别待办",
                "Booking and capture inbox"
              ],
              [
                "到期后确认，异常时处理",
                "Review due entries and resolve issues"
              ],
              "booking-confirmation"
            ],
            [
              [
                "账单笔记",
                "Bill notes"
              ],
              [
                "文字和照片与简短备注分开",
                "Keep text and photos separate from short notes"
              ],
              "bill-notes"
            ],
            [
              [
                "记账偏好与草稿",
                "Preferences and drafts"
              ],
              [
                "键盘、快捷操作和历史备注",
                "Keypad, quick actions and previous notes"
              ],
              "entry-preferences"
            ],
            [
              [
                "账户与校准",
                "Accounts and reconciliation"
              ],
              [
                "从账户记账，看清余额依据",
                "Add from accounts and understand balances"
              ],
              "reconciliation"
            ]
          ]
        },
        {
          "p": [
            "日常记账、账单笔记、账户基础操作继续免费。自定义每月起始日属于 Pro；预算仍是总预算免费、分类预算与配速推演属于 Pro。",
            "Everyday entries, bill notes and basic account actions remain free. A custom accounting start day requires Pro; total budgets are free, while category budgets and pace projections require Pro."
          ]
        },
        {
          "related": [
            "home",
            "entry",
            "account-detail",
            "pro"
          ]
        }
      ]
    },
    {
      "slug": "accounting-period",
      "title": [
        "记账周期：按自己的节奏",
        "Accounting cycles: your own rhythm"
      ],
      "lead": [
        "发薪日不是月初，也可以让账单、统计和预算按同一个周期看。",
        "If payday is not the first, your ledger, statistics and budgets can still share one cycle."
      ],
      "blocks": [
        {
          "where": [
            [
              [
                "设置 → 记账偏好 → 记账周期",
                "Settings → Entry Preferences → Accounting Cycle"
              ],
              [
                "选择每月起始日并应用",
                "Choose and apply a monthly start day"
              ]
            ]
          ]
        },
        {
          "steps": [
            [
              "默认每月 1 日免费。Pro 可选择 1—31 日，确认应用后，相关页面按新周期重新归组。",
              "The default start on day 1 is free. Pro lets you choose days 1–31; apply it to regroup the relevant views."
            ],
            [
              "账单页右上角「⋯」选择月、季、半年或年；左右箭头翻到相邻周期，点击标题可选择具体月份、季度、半年或年份。",
              "On Entries, use the top-right menu to choose month, quarter, half-year or year. Arrows move between periods; tap the title to choose a specific one."
            ],
            [
              "预算页分别选择月、季或年。账单展示的半年视图不创建半年预算，也不会自动放大已有预算。",
              "Choose month, quarter or year separately on Budget. The half-year ledger view does not create a half-year budget or scale an existing limit."
            ]
          ]
        },
        {
          "table": {
            "headers": [
              [
                "设置与名称",
                "Setting and label"
              ],
              [
                "包含的日期",
                "Dates included"
              ]
            ],
            "rows": [
              [
                [
                  "每月 5 日起 · 2026 年 10 月",
                  "Start day 5 · October 2026"
                ],
                [
                  "10 月 5 日—11 月 4 日",
                  "October 5–November 4"
                ]
              ],
              [
                [
                  "每月 31 日起 · 2026 年 11 月",
                  "Start day 31 · November 2026"
                ],
                [
                  "10 月 31 日—11 月 29 日",
                  "October 31–November 29"
                ]
              ]
            ]
          }
        },
        {
          "p": [
            "1—15 日起算按开始月命名，16—31 日起算按次月命名。遇到二月等短月，当期起始日落在月末，下个长月再恢复你选的日期。",
            "Cycles starting on days 1–15 use the starting month name; days 16–31 use the following month. A short month uses its last day, then the chosen day returns in a longer month."
          ]
        },
        {
          "p": [
            "修改起始日只改变归组范围，不改真实账单日期、账户余额或计划扣款日。Pro 到期后保留已生效的周期；免费用户也可以恢复每月 1 日。",
            "Changing the start day changes grouping, not entry dates, account balances or scheduled payment dates. An existing custom cycle stays in effect after Pro expires; free users can return to day 1."
          ]
        },
        {
          "related": [
            "calendar",
            "budget",
            "home",
            "data",
            "pro"
          ]
        }
      ]
    },
    {
      "slug": "calendar",
      "title": [
        "日历：选好一天再记",
        "Calendar: choose a day, then log"
      ],
      "lead": [
        "在日期上看消费，也从日期上开始记账。",
        "Read spending by date, and start an entry from that date."
      ],
      "blocks": [
        {
          "steps": [
            [
              "先把账单页切到「月」，再打开收支日历。季、半年和年视图不提供日历；切回月后可重新开启。",
              "Switch Entries to Month, then open the spending calendar. Calendar is unavailable in quarter, half-year and year views; return to Month to use it again."
            ],
            [
              "在日历卡头分别切换分类图标和金额显示。分类图标表示当天有效金额最大的分类，没有有效收支的日期仍显示日期。",
              "Use the calendar header controls for category icons and amounts. The icon represents the largest effective category total for that day; dates without effective income or spending keep their day number."
            ],
            [
              "选择日期后，再打开普通记账、AA 或模板入口；新账沿用所选日期。已有草稿改过日期后，不会在重新打开时被覆盖。",
              "Select a date before opening an entry, split or template. The new entry uses that date; a date already changed in the draft is preserved on reopening."
            ]
          ]
        },
        {
          "p": [
            "纯待报销和转账等只有资金发生、没有净支出的日期，不显示成一笔零元消费。退出日历后，或从其他页面开始记账，不会继续沿用日历选中的日期。",
            "Days containing only pending reimbursement or transfers are not shown as zero-cost purchases. Leaving Calendar or starting from another tab stops carrying its selected date."
          ]
        },
        {
          "related": [
            "accounting-period",
            "entry",
            "receipts-transfers"
          ]
        }
      ]
    },
    {
      "slug": "booking-confirmation",
      "title": [
        "计划入账与识别待办",
        "Plan booking and capture inbox"
      ],
      "lead": [
        "计划到期、付款识别有了结果，都在首页接着处理。",
        "Continue on Home when a plan comes due or a payment capture needs attention."
      ],
      "blocks": [
{"where": [[["计划中心 → 新建或打开计划 → 入账方式", "Plan Center → Create or open a plan → Booking mode"], ["选择自动入账或手动确认", "Choose automatic booking or manual confirmation"]], [["首页 → 入账确认", "Home → Booking confirmation"], ["处理到期计划、异常或识别结果", "Review due plans, issues or captured results"]]]},
        {
          "steps": [
            [
              "新建或编辑贷款、分期、周期账单时，选择自动入账或手动确认，设定几点入账，并核对账户与日期。周期账单可以每天、每周、每月、每年一笔，也可以自定义。用 iCloud 同步的话，请先把所有设备更新到 1.1.9，再用「每天」和入账时间。",
              "When creating or editing a loan, installment or recurring plan, choose automatic booking or manual confirmation, set a posting time, and check its account and date. Recurring plans can repeat daily, weekly, monthly, yearly or on a custom schedule. If you use iCloud sync, update every device to 1.1.9 before using daily plans or posting times."
            ],
            [
              "打开首页待办卡：手动确认的到期期数先检查再入账；自动入账异常先处理原因，新的自动入账记录可查看对应账单。",
              "Open the inbox card on Home. Review due manual periods before booking, resolve automatic-booking issues, and open the bills created by new automatic entries."
            ],
            [
              "「已查看」只移除提醒，不删除账单、不再记一笔。已经入账的期数再次确认不会重复写入。",
              "Marking a notice as read only clears the reminder. It neither deletes a bill nor adds another one; confirming a booked period again does not duplicate it."
            ]
          ]
        },
        {
          "p": [
            "计划入账会在 App 启动、回到前台和相关数据变化时检查；App 被系统终止后，不保证仍能在后台准时执行。待确认的到期计划仍按预算规则预留，入账后移除对应预留，避免重复计算。",
            "Plan booking is checked on launch, foregrounding and relevant data changes. It is not guaranteed to execute on time while the app is terminated. Due pending periods remain reserved under budget rules; booking removes their corresponding reserve to avoid double counting."
          ]
        },
        {
          "p": [
            "如果旧贷款缺少负债账户，按提示明确选择原账户后再处理，不会猜测账户或自动补记全部逾期期数。",
            "If an older loan lacks its liability account, explicitly select the original account when prompted. Coast does not guess it or automatically book every overdue period."
          ]
        },
        {
          "steps": [
            [
              "识别结果需要继续处理时，从首页打开对应草稿，核对金额、币种、分类和账户后保存。",
              "When a captured result needs attention, open its draft from Home and check the amount, currency, category and account before saving."
            ],
            [
              "关闭识别草稿会保留在本机待办队列；已识别入账的内容可以打开原账单查看或修改。",
              "Closing a captured draft keeps it in the on-device inbox. Open a saved captured entry to view or edit its original bill."
            ]
          ]
        },
        {
          "related": [
            "entry",
            "quick-capture",
            "budget",
            "account-detail"
          ]
        }
      ]
    },
    {
      "slug": "bill-notes",
      "title": [
        "账单笔记：给一笔钱留个记录",
        "Bill notes: keep the story"
      ],
      "lead": [
        "简短备注用来快速识别，账单笔记留给更完整的文字和照片。",
        "Use a short note for identification, and bill notes for richer text and photos."
      ],
      "blocks": [
        {
          "steps": [
            [
              "在记账功能行里打开「笔记」，或进入已有账单详情打开笔记操作。收入和转账也可以添加。",
              "Open Notes in the entry options row, or use the note action in an existing bill’s details. Income and transfer entries can have notes too."
            ],
            [
              "填写详细文字、选择照片，确认后保存。没有完成保存前仍是草稿；取消或放弃不会覆盖原内容。",
              "Write the longer text and choose photos, then save. Until saved, changes stay in the draft; canceling or discarding them leaves the original content intact."
            ],
            [
              "回到账单详情查看笔记，点击照片放大。短备注和笔记分别保留，不用把所有信息都挤在账单列表的一行里。",
              "Read the note in bill details and tap a photo to enlarge it. Short notes and bill notes remain separate."
            ]
          ]
        },
        {
          "p": [
            "笔记入口可在记账功能行的自定义里排序或隐藏；已使用的笔记仍会显示。模板不携带账单笔记；分期记账时，笔记附在当场生成的首笔账单上。",
            "Reorder or hide Notes through the entry options customization; an active note remains visible. Templates do not carry bill notes. For an installment entry, the note belongs to the first bill created immediately."
          ]
        },
        {
          "p": [
            "文字纳入备份导出与恢复；照片沿用账单照片的 iCloud 资产同步，JSON 快照不包含照片。需要保留照片时，不要只依赖 JSON 备份。",
            "Note text is included in backup export and restore. Photos use the bill-photo iCloud asset sync and are not included in JSON snapshots; do not rely solely on JSON backup to retain photos."
          ]
        },
        {
          "related": [
            "entry",
            "receipts-transfers",
            "sync"
          ]
        }
      ]
    },
    {
      "slug": "entry-preferences",
      "title": [
        "快捷操作、键盘与草稿",
        "Quick actions, keypad and drafts"
      ],
      "lead": [
        "让最常用的入口顺手，也让还没输完的内容留得住。",
        "Keep common actions within reach and unfinished input intact."
      ],
      "blocks": [
        {
          "steps": [
            [
              "从加号附近展开常用操作，选择支出、收入或转账。不同点按与长按偏好继续由设置控制，入口复用原来的记账面板。",
              "Expand common actions beside Add and choose expense, income or transfer. Settings retain control of tap and long-press behavior; the actions reuse the entry panel."
            ],
            [
              "设置 → 记账偏好 → 数字键盘首行，选择 789 或 123。共用金额键盘统一使用该排列，删除和运算列位置不变。",
              "Go to Settings → Entry Preferences → Keypad first row and choose 789 or 123. Shared amount keypads use that arrangement without moving the delete or operator columns."
            ],
            [
              "输入金额时临时切到后台再回来，未完成的金额和首次覆盖状态会保留。只有完成才写回，取消不覆盖原值。",
              "When returning from the background, the unfinished amount and initial replacement state are preserved. Completing commits the change; canceling keeps the original value."
            ],
            [
              "记账时按住账户按钮上下滑，松手就换好账户；列出哪些账户在「设置 → 记账面板 → 快速切换账户」里选。",
              "While adding an entry, hold the account button, slide to an account and let go to switch. Choose which ones appear in Settings → Entry Panel → Quick Account Switch."
            ],
            [
              "长按一笔账单：「再记一笔（现在）」用现在的时间直接存一笔一样的；「复制并编辑」先打开记账面板，改完再存成新的一笔。",
              "Touch and hold an entry: Add Another (Now) saves an identical entry at the current time; Duplicate & Edit opens the entry panel so you can change it before saving a new one."
            ]
          ]
        },
        {
          "p": [
            "备注建议按当前分类和输入内容查找历史，较早使用的名称也能检索；尚未用过的新名称会以不同样式显示，确认后再使用。",
            "Note suggestions search history within the current category using your input, including older names. A new name is styled distinctly so you can confirm it before use."
          ]
        },
        {
          "related": [
            "entry",
            "account-detail",
            "bill-notes",
            "personalize"
          ]
        }
      ]
    },
    {
      "slug": "reconciliation",
      "title": [
        "余额校准：把现在对准",
        "Reconciliation: align the present"
      ],
      "lead": [
        "账户能展示已保存的未来账单，对账时却要和银行此刻的余额比较。",
        "An account can include saved future entries, while reconciliation compares the bank’s balance right now."
      ],
      "blocks": [
        {
          "steps": [
            [
              "在资产页的账户菜单进入批量对账，或打开对应账户的校准入口，核对币种与实际余额。",
              "Open Batch Reconcile from the account menu on Assets, or the account’s reconciliation action, and check the currency and real balance."
            ],
            [
              "「App 推算」及快捷填入只使用截至当前的流水。填入银行当前余额后，校准差额独立留痕，避免把未来扣款混入校准后再次扣减。",
              "The expected balance and quick fill use entries up to the current time. Enter the current bank balance; the adjustment is recorded separately so a future charge is not counted in reconciliation and then deducted again."
            ],
            [
              "投资账户可选择把差额记为收益或亏损；普通校准只改余额。缺少必要汇率或读取失败时，先补齐或重试，再保存。",
              "For an investment account, you can choose to record the difference as a gain or loss. Ordinary reconciliation only adjusts the balance. Resolve missing rates or retry failed loading before saving."
            ]
          ]
        },
        {
          "p": [
            "账户首页的当前余额仍包含已保存的未来账单；历史趋势按对应截止时点展示。这与用于核对银行此刻余额的「App 推算」不是同一个时间范围。",
            "The account’s current balance still includes saved future entries; historical trends use their own cutoff. This is a different time scope from the expected balance used to reconcile against the bank right now."
          ]
        },
        {
          "p": [
            "投资校准的收益或亏损不当成消费、预算支出或每月新增本金；不要把普通余额差额直接视作真实现金收入。",
            "An investment reconciliation gain or loss is not spending, budget expense or new monthly principal. An ordinary balance difference is not automatically cash income."
          ]
        },
        {
          "related": [
            "account-detail",
            "assets",
            "holdings",
            "diff-assets",
            "c-net-worth"
          ]
        }
      ]
    }
  ]
},
{
  "id": "v1-1",
  "title": [
    "资产与进阶功能",
    "Assets and advanced tools"
  ],
  "pages": [
    {
      "slug": "asset-weather",
      "title": [
        "个人资产晴雨表",
        "Personal asset weather"
      ],
      "lead": [
        "五个指标分别看，不用一个总分代替你的财务状况。",
        "Five separate metrics, rather than one score for your finances."
      ],
      "blocks": [
        {
          "img": "assets",
          "cap": [
            "资产概览下方的个人资产晴雨表",
            "Personal asset weather below the asset overview"
          ]
        },
        {
          "list": [
            [
              "资产页查看应急金、负债率、月供比、储蓄率和投资占比；点开任一项，查看计算公式、数据范围和判断区间。",
              "On Assets, review runway, debt ratio, debt payments, savings rate and invested share. Open a metric for its formula, data scope and bands."
            ],
            [
              "缺少相关账单、汇率、还款期表或有效分母时，该项显示待评估；其他资料齐全的指标仍独立计算。",
              "A metric is Unrated when its entries, rates, repayment schedule or denominator are missing. Other metrics with complete inputs are still calculated separately."
            ],
            [
              "投资占比是投资账户的配置观察，不等于稳定被动收入。点卡头右侧的样式按钮，可选默认天气、小火人、3D、Emoji、Solar 或自定义图标。",
              "Invested share describes investment-account allocation, not stable passive income. The header style button offers default weather, Flame, 3D, Emoji, Solar or your own icons."
            ]
          ]
        },
        {
          "tip": [
            "资产晴雨表及样式切换免费。中、大尺寸桌面小组件可以显示晴雨表；锁屏应急金显示的是应急金月数，不是综合天气评分。",
            "Asset weather and style choices are free. Medium / large Home Screen widgets show asset weather; Lock Screen runway shows reserve months, not an overall weather score."
          ]
        },
        {
          "related": [
            "assets",
            "widgets",
            "pro"
          ]
        }
      ]
    },
    {
      "slug": "holdings",
      "isNew": true,
      "title": [
        "投资持仓与收益（Pro）",
        "Holdings and returns (Pro)"
      ],
      "lead": [
        "照着券商 App 逐笔记买卖，持仓、成本和收益由 Coast 推算。",
        "Record trades as your broker shows them; Coast works out positions, cost and returns."
      ],
      "blocks": [
        {
          "img": "invest",
          "cap": [
            "投资账户详情：总资产拆成持仓市值和可用资金，下面是每只持仓的盈亏",
            "Investment account: total assets split into holdings and available cash, with gain or loss for each holding"
          ]
        },
        {
          "steps": [
            [
              "新建投资账户时先定「投什么」：A 股、港股、美股、场外基金、期权或其他。一个账户只记一类，港股、美股都有的券商建两个账户。",
              "When creating an investment account, choose what it holds: China A-shares, Hong Kong, US, mutual funds, options or other. One account holds one kind; a broker with both Hong Kong and US stocks needs two accounts."
            ],
            [
              "券商里本来就有的仓位，用「已有持仓」录进来：从可用资金里扣出它的市值，总资产不变。",
              "Add positions you already own with Existing holding: its market value moves out of available cash, so total assets stay the same."
            ],
            [
              "之后照券商成交单逐笔记：买入、卖出、现金分红、分红再投资、送转 / 拆股。买入时可以顺手从银行卡转钱进来，卖出时可以顺手转回别的账户。",
              "Then record each trade from the broker's confirmation: buy, sell, cash dividend, reinvested dividend, bonus shares / split. When buying you can move cash in from a bank card; when selling you can move it out to another account."
            ],
            [
              "隔一段时间点「和券商对账」，照券商显示的份额、成本和可用资金核一遍。",
              "Every so often, use Reconcile with Brokerage to check units, cost and available cash against your broker."
            ]
          ]
        },
        {
          "list": [
            [
              "持仓、成本和收益都是从交易记录重放推算出来的，不是手填的结果：录错一笔，能在交易记录里找到是哪一笔。",
              "Positions, cost and returns are replayed from your trade records rather than typed in, so a wrong entry can be found in the trade history."
            ],
            [
              "有代码的 A 股、港股、美股和基金，每天第一次打开 App 时自动查一次现价；也可以在「更新价格」页按代码查一遍，或照券商 App 手填。期权和没有代码的只能手填。差 30% 以上的价格保存前会再确认。",
              "A-shares, Hong Kong and US stocks and funds with a symbol are priced automatically once a day when you first open the app. You can also look prices up on the Update Price page or type them from your broker. Options and holdings without a symbol are manual. A change of more than 30% asks for confirmation before saving."
            ],
            [
              "账户概览按券商的叫法写：总资产 = 持仓市值 + 可用资金。余额走势换成收益走势：总值和本金两条线，中间的差就是赚的。",
              "The overview uses brokerage terms: total assets = market value + available cash. The balance chart becomes a returns chart, with total value and contributions as two lines; the gap is your gain."
            ],
            [
              "对不上时提示「账实不符」，差额可以拆成几笔真实账单；对账校正记在交易记录里、不计收支，记错了删掉就行。",
              "A mismatch is flagged, and the difference can be split into real entries. Reconciliation corrections appear in the trade history, are not income or spending, and can simply be deleted if wrong."
            ],
            [
              "场外基金买了还没确认份额时先按金额记，净值出来后一次确认；设了定投，到期一键记成待确认。",
              "A fund purchase can be recorded by amount until units are confirmed, then confirmed in one go. With an investment plan, a due installment can be recorded as pending with one tap."
            ],
            [
              "数据页的「投资」卡汇总几个投资账户的占比和持仓结构。",
              "The Investments card on the Data tab summarises your investment accounts and their allocation."
            ]
          ]
        },
        {
          "tip": [
            "股票涨跌不算收入，也不进储蓄率；现金分红单独算 FIRE 的被动收入。Coast 只记账，不连接券商、不能交易，买卖要去券商 App 操作。",
            "Price gains are not income and do not affect your savings rate; cash dividends count as FIRE passive income. Coast only keeps records: it does not connect to brokers or place trades."
          ]
        },
        {
          "p": [
            "持仓、查价、收益走势和对账属于 Pro。没记过买卖的投资账户仍可按普通账户记账、看余额走势，这部分免费。",
            "Holdings, price lookup, the returns chart and broker reconciliation require Pro. An investment account without trades still works as an ordinary account with balance history for free."
          ]
        },
        {
          "related": [
            "account-detail",
            "assets",
            "reconciliation",
            "pro"
          ]
        }
      ]
    },
    {
      "slug": "custom-categories",
      "title": [
        "自定义一级分类（Pro）",
        "Custom top-level categories (Pro)"
      ],
      "lead": [
        "显示可以按你的习惯分，FIRE 仍按分类角色计算。",
        "Organize the display your way; FI roles still drive the calculations."
      ],
      "blocks": [
        {
          "list": [
            [
              "设置 → 分类管理，在顶部切换「按 FI 分组（默认）」与「我的分组」。FI 分类免费；自定义一级分类需要 Pro。",
              "In Settings → Manage Categories, switch between FI categories and My Groups at the top. FI categories are free; custom top-level categories require Pro."
            ],
            [
              "在自定义模式里新建一级分类，把二级分类归进去；可以批量归组，尚未分配的二级保留在未分组中。记账面板和数据页可按你的分类显示。",
              "Create top-level categories in custom mode and assign subcategories, including in batches. Unassigned subcategories stay in Ungrouped. Entry and Data views can follow your categories."
            ],
            [
              "一级显示分组和 FI 角色是两件事。每个分类仍保留原有 FI 角色，决定怎样进入支出、储蓄率和 FIRE；改分组不会把所有账单改成同一种 FI 性质。",
              "Display groups and FI roles are separate. Each category keeps the role that determines its treatment in spending, savings rate and FIRE. Regrouping does not give every entry the same FI role."
            ]
          ]
        },
        {
          "tip": [
            "账户的「我的分组」免费，分类的自定义一级分组属于 Pro；两处同名但作用不同。",
            "Custom account groups are free; custom top-level entry categories require Pro. Similar names serve different purposes."
          ]
        },
        {
          "related": [
            "categories",
            "account-detail",
            "pro"
          ]
        }
      ]
    },
    {
      "slug": "spending",
      "title": [
        "消费模拟：花之前先算一笔",
        "Spending simulator: before you buy"
      ],
      "lead": [
        "一次买入还是每月都付，先看对自由日和工作时间的影响。",
        "A one-off purchase or monthly payment: see its impact on your freedom date and work time."
      ],
      "blocks": [
        {
          "list": [
            [
              "从 FIRE 页的「消费模拟」进入，新增想买的东西，填写金额、币种、分类，并选一次性或每月支出。调整试算价格，下面的结果随之变化。",
              "Open Spending Simulation from FIRE. Add an item, amount, currency and category, and choose a one-off or monthly cost. Adjust the trial price to update the results."
            ],
            [
              "免费可看自由日推迟多久、要工作多久。Pro 继续看预算、储蓄率、资产等完整影响，并设置冷静期提醒。",
              "Free shows the freedom-date delay and work hours. Pro adds full budget, savings-rate and asset impacts, plus a cooling-off reminder."
            ],
            [
              "Pro 的三张清单是「冷静期」「忍住了」「入手了」。决定后保存当时的分析；入手时如需记账，按面板确认，不会因反复点入手重复记账。",
              "The Pro lists are Cooling Off, Skipped and Bought. A decision keeps the analysis from that moment. If recording a purchase, confirm through the panel; marking it Bought again does not duplicate the entry."
            ],
            [
              "模拟需要足够的历史收支资料。尚不能推演自由日时会说明原因，不把缺数据显示成零影响。",
              "Simulation needs sufficient income and spending history. If a freedom date cannot be projected, Coast explains why rather than showing zero impact."
            ]
          ]
        },
        {
          "related": [
            "scenarios",
            "work-hours",
            "pro"
          ]
        }
      ]
    },
    {
      "slug": "receipts-transfers",
      "title": [
        "到账、转账与组合付款",
        "Receipts, transfers and combined payments"
      ],
      "lead": [
        "分清原来的消费、钱回来的日子，以及账户之间的流转。",
        "Keep the original purchase, the received date and account transfers distinct."
      ],
      "blocks": [
        {
          "list": [
            [
              "退款和报销在实际到账当天也显示一行，可在账单、日历、搜索和收款账户里找到。批量报销可合并显示，点开核对明细；这些到账行不是重复收入。",
              "Refunds and reimbursements also appear on the received date in Entries, Calendar, Search and the receiving account. Batch reimbursements can be shown together with inspectable details; these rows are not duplicate income."
            ],
            [
              "报销登记可以填写实际到账日期。账单仍关联原消费和退款 / 报销记录，核对支出与余额时注意各自的日期和账户。",
              "Set the actual received date when registering a reimbursement. The original purchase remains linked to its refund / claim records; check dates and accounts when reconciling spending and balances."
            ],
            [
              "记一笔可以不选账户；它仍是账单，但不会改变任何账户余额。组合付款则把同一笔实际付款分配给多个账户，小票详情显示分配和合计。",
              "An entry can have no account: it remains an entry without changing any account balance. Combined payments allocate one purchase across accounts, with allocations and totals in the receipt details."
            ],
            [
              "转账先确认转出、转入账户。可用余额旁的「全部」按手续费和币种精度带入可转金额；跨币种时核对实际到账，不把它当成新增收入或支出。",
              "For transfers, confirm source and destination. All fills the transferable balance with fees and currency precision taken into account. Check the actual received amount for cross-currency transfers; transfers are not new income or spending."
            ]
          ]
        },
        {
          "tip": [
            "以上日常记账功能免费。校准余额时，差额记账开关决定是否另记差额账单，保存前先确认。",
            "These everyday logging tools are free. When reconciling a balance, check the adjustment-entry switch before saving to choose whether the difference becomes an entry."
          ]
        },
        {
          "related": [
            "entry",
            "assets",
            "currency",
            "pro"
          ]
        }
      ]
    },
    {
      "slug": "widgets",
      "title": [
        "桌面与锁屏小组件",
        "Home and Lock Screen widgets"
      ],
      "lead": [
        "用真实账本快照看支出、预算、资产和 FIRE。",
        "See spending, budgets, assets and FIRE from your ledger snapshot."
      ],
      "blocks": [
        {
          "list": [
            [
              "桌面可添加今日支出、本月预算、净资产、自由倒计时、花费日历、本月花在哪、财务总览和资产晴雨表。花费日历用颜色深浅标出每天花了多少，本月花在哪列出支出最多的几类。晴雨表提供中、大尺寸，大尺寸补充各指标的计算数据。",
              "Home Screen choices include today’s spending, monthly budget, net worth, Freedom Countdown, a spending calendar, top categories this month, overview and asset weather. The calendar shades each day by how much you spent; top categories shows where most of the month went. Asset weather has medium / large sizes, with calculation data in the large layout."
            ],
            [
              "锁屏可放应急金和记一笔入口。应急金显示真实月数；记一笔只打开记账面板，等确认后才保存。",
              "Lock Screen choices include runway and quick entry. Runway shows actual reserve months; quick entry opens the panel and saves only after confirmation."
            ],
            [
              "App 在数据变化后生成新快照，并处理跨天和跨月；系统决定何时实际刷新小组件，因此不能保证每笔记完都立即更新。",
              "Coast generates new snapshots after data changes and handles day / month changes. The system schedules actual widget refreshes, so an instant refresh after every entry is not guaranteed."
            ],
            [
              "金额遵循对应的隐私设置。缺数据、缺汇率或尚未评估时展示占位与原因，不拿演示值当你的真实数据。",
              "Amounts follow the relevant privacy settings. Missing data, rates or an unrated metric use placeholders / explanations rather than demo values."
            ]
          ]
        },
        {
          "tip": [
            "小组件免费；支持的尺寸和锁屏样式受设备与系统版本限制。",
            "Widgets are free; available sizes and Lock Screen styles depend on device and OS version."
          ]
        },
        {
          "related": [
            "asset-weather",
            "sync",
            "pro"
          ]
        }
      ]
    }
  ]
},
  {
    id: "idea",
    title: ["理念", "The idea"],
    pages: [
      {
        slug: "fire",
        title: ["记账的终点：FIRE", "Where tracking leads: FIRE"],
        lead: ["很多人记账记了好几年，最后只剩一句「这个月又花了这么多」。不是记得不够细，是记账缺一个终点。", "Plenty of people track spending for years and end up with one sentence: \"I spent a lot again this month.\" The problem isn't detail. Tracking has no destination."],
        blocks: [
          { p: ["Coast 给的终点是 FIRE：攒到一笔钱，它产生的收益足够覆盖开销，工作就从「必须」变成「可选」。多少钱才够？一年的开销 ÷ 4%，也就是年支出的 25 倍。", "Coast's destination is FIRE: enough savings that the returns cover your spending, so work becomes optional. How much is enough? A year of spending ÷ 4%, or 25× your annual spending."] },
          { fig: F.FiFormula },
          { p: ["这个公式里只有两样东西是你能动的：攒下的钱和花掉的钱。少花一点，既多攒了，要攒的目标也变小了——所以储蓄率对「还有多久」的影响，比大多数人想的要大得多。", "Only two things in that formula are yours to move: what you save and what you spend. Spending less saves more and shrinks the target at the same time — which is why your savings rate matters far more than most people expect."] },
          { fig: F.SavingsRateYears },
          { tip: ["这里出现的每个词——FI 数字、4% 提取率、储蓄率——在「概念词典」里都有单独一篇，讲清楚怎么算、在 App 哪里能看到。", "Every term here — FI number, 4% withdrawal rate, savings rate — has its own page in the Glossary, with how it's calculated and where to find it in the app."] },
          { related: ["c-index", "c-fi-number", "c-savings-rate"] },
        ],
      },
      {
        slug: "fire-types",
        title: ["几条不同的自由线", "Several freedom lines"],
        lead: ["「财务自由」不是一个点，而是几条由近到远的线。越过第一条，你就已经换了一种活法。", "Financial freedom isn't one point but several lines, near to far. Crossing the first already changes how you can live."],
        blocks: [
          { fig: F.FireLadder },
          { p: ["四条线各有一篇详细的解释，点下面的链接直接跳过去。它们在 App 里都在 FIRE 页，各是一张卡片。", "Each line has its own page — follow the links below. In the app, each is a card on the FIRE tab."] },
          { related: ["c-coast", "c-lean", "c-barista", "c-standard"] },
        ],
      },
    ],
  },
  {
    id: "glossary",
    title: ["概念词典", "Glossary"],
    pages: [
      {
        slug: "c-index",
        title: ["概念索引", "Index of terms"],
        lead: ["每个概念一句话，以及它在 App 里的位置。点名字进去看详细的：定义、怎么算、配图和相关概念。", "One line per term, plus where it lives in the app. Tap a name for the full page: definition, formula, a chart and related terms."],
        blocks: [{ index: true }, { tip: MORE_INFO }],
      },
      {
        slug: "c-fire",
        title: ["FIRE", "FIRE"],
        short: ["财务独立、提前退休：资产收益覆盖开销，工作变成可选", "Financial independence, retire early: returns cover spending; work becomes optional"],
        loc: ["FIRE 页", "FIRE tab"],
        lead: ["Financial Independence, Retire Early——财务独立、提前退休。", "Financial Independence, Retire Early."],
        blocks: [
          { def: ["攒到一笔钱，它每年产生的收益足够覆盖你的开销。到那时工作就从「必须」变成「可选」——可以继续做，也可以不做。", "Enough savings that the yearly returns cover your spending. From then on work is optional — you can keep going, or not."] },
          { p: ["「退休」在这里不是躺平，而是选择权：换一份喜欢但钱少的工作、休一年、只做兼职，都算。所以 FIRE 有好几个层级，见「几条不同的自由线」。", "\"Retire\" here means having the choice, not doing nothing: a lower-paid job you love, a year off, part-time only. That's why there are several levels — see Several freedom lines."] },
          { where: [[["FIRE 页", "FIRE tab"], ["整页都在回答「离 FIRE 还有多远」", "The whole tab answers \"how far from FIRE?\""]], [["账单页顶部卡片左滑", "Swipe the top card on Entries"], ["「财富自由目标」，记账时随手看一眼", "Your freedom goal, visible while you log"]]] },
          { related: ["c-fi-number", "c-countdown", "fire-types"] },
        ],
      },
      {
        slug: "c-countdown",
        title: ["自由倒计时", "Freedom countdown"],
        short: ["照现在的收支，还要多久到标准 FI", "How long until Standard FI at your current pace"],
        loc: ["FIRE 页顶部 · 账单页顶部卡片", "Top of FIRE · top card on Entries"],
        lead: ["FIRE 页最大的那个数字：还有几年几个月。", "The biggest number on the FIRE tab: years and months to go."],
        blocks: [
          { def: ["按你现在的净资产、月均储蓄和一个中性的收益假设往后推，净资产涨到标准 FI 数字那天，就是你的自由日。", "Project your net worth forward with your average monthly savings and a neutral return; the day it reaches your Standard FI number is your freedom date."] },
          { formula: ["净资产 × (1 + 中性收益) + 每月储蓄 → 逐月推到 ≥ 标准 FI", "net worth × (1 + neutral return) + monthly savings → month by month until ≥ Standard FI"] },
          { fig: F.WhatIf },
          { where: [[["FIRE 页顶部", "Top of the FIRE tab"], ["倒计时本身，下面一行是悲观到乐观的年份区间（Pro）", "The countdown; below it, the pessimistic-to-optimistic range (Pro)"]], [["FIRE 页 · 试算", "FIRE tab · What-If"], ["拖动每月花费、每月收入，倒计时实时变化", "Drag monthly spending and income; the countdown updates live"]], [["账单页顶部卡片左滑", "Swipe the top card on Entries"], ["记完一笔回来看它动了多少", "See how much it moved after you log"]]] },
          { related: ["c-standard", "c-return", "c-savings-rate"] },
        ],
      },
      {
        slug: "c-fi-number",
        title: ["FI 数字", "FI number"],
        short: ["够你「不上班也能活」的那笔钱：年支出 ÷ 提取率", "The amount that lets you stop working: annual spending ÷ withdrawal rate"],
        loc: ["FIRE 页 · FI 进度卡", "FIRE tab · FI Progress"],
        lead: ["要攒到多少才算够？就是这个数。", "How much is enough? This number."],
        blocks: [
          { def: ["年化支出 ÷ 提取率。提取率默认 4%，所以 FI 数字就是年支出的 25 倍。", "Annual spending ÷ withdrawal rate. At the default 4%, it's 25× your annual spending."] },
          { formula: ["FI 数字 = 年化支出 ÷ 提取率", "FI number = annual spending ÷ withdrawal rate"] },
          { fig: F.FiFormula },
          { list: [
            ["年化支出取近 12 个自然月里有账单的月份的平均值 × 12。记账不足 12 个月时按已有月份算，不会拿 0 去凑。", "Annual spending is the average of months with entries over the last 12, × 12. With less than a year of data it uses what you have — no zeros padding it out."],
            ["只算哪些支出，决定了是哪条线：只算固定 + 必要是 Lean FI，算全部（默认不含「其他」）是标准 FI。", "Which spending counts decides the line: fixed + essential only is Lean FI; everything (excluding Other by default) is Standard FI."],
            ["降支出比涨收入更快：4% 提取率下，年支出每少 1 万，FI 数字就少 25 万。", "Cutting spending moves it fastest: at 4%, every ¥10k less a year lowers the number by ¥250k."],
          ] },
          { where: [[["FIRE 页 · FI 进度卡", "FIRE tab · FI Progress"], ["右上角「FI 本金」和两条线各自的目标金额", "\"FI principal\" and each line's target"]], [["设置 → FI 参数", "Settings → FI Parameters"], ["有一张「年支出 ÷ 提取率」的公式示意", "Shows the annual spending ÷ withdrawal rate formula"]]] },
          { related: ["c-withdrawal", "c-lean", "c-standard"] },
        ],
      },
      {
        slug: "c-withdrawal",
        title: ["提取率（4% 法则）", "Withdrawal rate (the 4% rule)"],
        short: ["退休后每年从资产里取出多少比例来生活", "The share of your assets you draw each year in retirement"],
        loc: ["设置 → FI 参数", "Settings → FI Parameters"],
        lead: ["FI 数字里那个「÷ 4%」，就是它。", "The \"÷ 4%\" in the FI number."],
        blocks: [
          { def: ["退休后每年从资产中取出多少比例生活。4% 来自对历史市场的研究（常被称为 Trinity 研究）：按这个比例取，30 年的退休期里本金大概率花不完。", "How much of your assets you draw each year once retired. 4% comes from research on historical markets (often called the Trinity study): at that rate, savings very likely last a 30-year retirement."] },
          { fig: F.WithdrawalMultiples },
          { tip: ["打算 40 岁前退休？退休期可能有 50 年，比 30 年长得多。在「设置 → FI 参数」里把提取率调到 3.5% 左右，结果更稳妥（FI 数字会涨约 14%）。", "Planning to stop before 40? Retirement could last 50 years, not 30. Lower the rate to about 3.5% in Settings → FI Parameters for a safer estimate (the FI number rises about 14%)."] },
          { where: [[["设置 → FI 参数", "Settings → FI Parameters"], ["调提取率，旁边有公式示意", "Change the rate; a formula preview sits alongside"]]] },
          { related: ["c-fi-number", "c-return"] },
        ],
      },
      {
        slug: "c-return",
        title: ["年化收益假设", "Return assumption"],
        short: ["对资产未来增长速度的假设，分悲观 / 中性 / 乐观三档", "What you assume your assets grow by: pessimistic, neutral, optimistic"],
        loc: ["设置 → FI 参数", "Settings → FI Parameters"],
        lead: ["倒计时要往后推，就得假设钱每年能长多少。Coast 给了三档。", "Projecting forward means assuming a growth rate. Coast uses three."],
        blocks: [
          { def: ["对净资产未来增长的假设。倒计时用中性档；FIRE 页数字下面那行年份区间，由悲观档和乐观档围成。", "An assumption about how your net worth grows. The countdown uses Neutral; the year range under it spans Pessimistic to Optimistic."] },
          { fig: F.ReturnTiers },
          { p: ["它只是假设，不是承诺。设得太乐观，倒计时会好看但不可信；拿不准时，就参考你实际持有的资产长期大概能拿到多少。", "It's an assumption, not a promise. Too optimistic and the countdown looks great but means little; when unsure, go with what your actual holdings have returned over the long run."] },
          { where: [[["设置 → FI 参数 → 年化收益率三档", "Settings → FI Parameters → three return rates"], ["三档分别可调", "Each tier is adjustable"]], [["FIRE 页倒计时下方", "Under the FIRE countdown"], ["悲观～乐观的达成年份区间（Pro）", "The pessimistic–optimistic range (Pro)"]]] },
          { related: ["c-countdown", "c-coast"] },
        ],
      },
      {
        slug: "c-savings-rate",
        title: ["储蓄率", "Savings rate"],
        short: ["收入里留下来的比例；唯一「这个月就能改」的指标", "The share of income you keep — the one number you can change this month"],
        loc: ["FIRE 页 · 本月储蓄率卡", "FIRE tab · Savings Rate"],
        lead: ["对「还有多久」影响最大的一个数。", "The number that moves \"how long\" the most."],
        blocks: [
          { def: ["（收入 − 支出）÷ 收入。它同时动 FI 的两头：省下的钱进净资产，少花的钱让目标变小。", "(Income − spending) ÷ income. It moves both sides at once: what you save grows net worth, what you don't spend shrinks the target."] },
          { formula: ["储蓄率 = (本月总收入 − 本月总支出) ÷ 本月总收入", "Savings rate = (income − spending) ÷ income"] },
          { fig: F.SavingsRateYears },
          { list: [
            ["转账不算收支；支出按退款和报销之后的净额算。", "Transfers aren't counted; spending is net of refunds and reimbursements."],
            ["「12 月均」是近 12 个月合计收入减合计支出、再除以合计收入，不是 12 个月的储蓄率取平均——年终奖那种大月不会被稀释。", "The 12-month figure is total income minus total spending over total income — not an average of monthly rates — so a bonus month isn't diluted."],
            ["50% 是 FIRE 社区的常用参照，从零开始大约十六七年到 FI。", "50% is the community's common benchmark — roughly 16–17 years to FI from zero."],
          ] },
          { where: [[["FIRE 页 · 本月储蓄率卡", "FIRE tab · Savings Rate"], ["本月的数、12 月均和每月的柱子", "This month, the 12-month figure and monthly bars"]], [["数据页 · 月度回顾", "Data tab · Monthly Review"], ["每月总结里会写这个月的储蓄率", "The monthly summary includes it"]]] },
          { related: ["c-fi-number", "c-countdown", "c-roles"] },
        ],
      },
      {
        slug: "c-lean",
        title: ["Lean FI", "Lean FI"],
        short: ["只算停不下来的开销（固定 + 必要）的 FI 数字", "The FI number counting only spending you can't stop (fixed + essential)"],
        loc: ["FIRE 页 · FI 进度卡", "FIRE tab · FI Progress"],
        lead: ["「活下去」的那条线，通常比你想的近。", "The \"I'd be fine\" line — usually closer than you think."],
        blocks: [
          { def: ["只拿固定和必要两类支出算出来的 FI 数字：房租、水电、吃饭、通勤这些停不下来的开销。到了这条线，即使不再工作，基本生活也有保障。", "The FI number using only fixed and essential spending — rent, utilities, meals, commute. Reach it and the basics are covered even without a paycheck."] },
          { formula: ["Lean FI = (固定 + 必要) 年化支出 ÷ 提取率", "Lean FI = (fixed + essential) annual spending ÷ withdrawal rate"] },
          { fig: F.FireLadder },
          { tip: ["把真停不下来的开销记成「弹性」，会让这条线偏低、看起来更近。分类归属直接决定这条线的位置，值得偶尔回头核一遍。", "Logging unavoidable costs as Flexible makes this line look closer than it is. Category roles set its position, so check them now and then."] },
          { where: [[["FIRE 页 · FI 进度卡", "FIRE tab · FI Progress"], ["「Lean FI」那一行：目标金额和进度百分比", "The Lean FI row: target and progress"]]] },
          { related: ["c-standard", "c-roles", "c-passive"] },
        ],
      },
      {
        slug: "c-standard",
        title: ["标准 FI", "Standard FI"],
        short: ["按现在的生活方式算全部开销的 FI 数字", "The FI number for your current lifestyle, all spending included"],
        loc: ["FIRE 页 · FI 进度卡 · 倒计时", "FIRE tab · FI Progress · countdown"],
        lead: ["「照现在这样活」的那条线，也是倒计时的终点。", "The \"live like I do now\" line — and where the countdown ends."],
        blocks: [
          { def: ["用全部支出算出来的 FI 数字；「其他」这类一次性大额默认不算（在 FI 参数里可以打开）。它和 Lean FI 之间的差额，就是你现在这种生活方式的价钱。", "The FI number from all your spending; one-off Other spending is excluded by default (you can include it in FI Parameters). The gap between it and Lean FI is the price of your lifestyle."] },
          { formula: ["标准 FI = 全部年化支出（默认不含「其他」）÷ 提取率", "Standard FI = all annual spending (excluding Other by default) ÷ withdrawal rate"] },
          { where: [[["FIRE 页 · FI 进度卡", "FIRE tab · FI Progress"], ["「标准 FI」那一行", "The Standard FI row"]], [["FIRE 页顶部倒计时", "The FIRE countdown"], ["倒计时算的就是到这条线的时间", "The countdown measures time to this line"]]] },
          { related: ["c-lean", "c-countdown", "c-coast"] },
        ],
      },
      {
        slug: "c-coast",
        title: ["Coast FIRE", "Coast FIRE"],
        short: ["不再存一分钱、靠复利也能在退休时达到标准 FI 的那个数", "The amount that compounds into Standard FI by retirement with no more saving"],
        loc: ["FIRE 页 · Coast FIRE 线卡（Pro）", "FIRE tab · Coast FIRE line (Pro)"],
        lead: ["App 的名字就来自它：越过这条线，就可以「滑行」到退休。", "The app is named after it: past this line, you can coast to retirement."],
        blocks: [
          { def: ["已有的资产光靠复利增长，到你设定的退休那年正好长到标准 FI。越过它，就不必再为退休额外存钱，工作只要覆盖当期开销就行。", "What your assets need to be today to compound into Standard FI by your chosen retirement year. Past it, you no longer need to save for retirement — work only has to cover today's spending."] },
          { formula: ["Coast 线 = 标准 FI ÷ (1 + 年化收益)^距退休年数", "Coast line = Standard FI ÷ (1 + return)^years to retirement"] },
          { fig: F.CoastCurve },
          { tip: ["在卡片上动一动「距目标退休」的年数：晚退两年，这条线能降不少——时间是它最大的杠杆。卡片里的进度条是净资产对这条线的比值，不是对标准 FI 的。", "Nudge Until Target Retirement on the card: two more years lowers the line a lot — time is its biggest lever. The card's bar is net worth against this line, not against Standard FI."] },
          { where: [[["FIRE 页 · Coast FIRE 线卡", "FIRE tab · Coast FIRE line"], ["线的金额、进度，以及「距目标退休」的加减按钮（Pro）", "The line, your progress and the Until Target Retirement stepper (Pro)"]]] },
          { related: ["c-standard", "c-return", "c-barista"] },
        ],
      },
      {
        slug: "c-barista",
        title: ["Barista FIRE", "Barista FIRE"],
        short: ["有一份兼职托底时，还需要多少资产", "How much you need if a part-time job covers some spending"],
        loc: ["FIRE 页 · Barista FIRE 目标卡（Pro）", "FIRE tab · Barista FIRE Goal (Pro)"],
        lead: ["半退休：不当全职上班族，最少要攒到多少？", "Semi-retirement: how much do you need to stop working full-time?"],
        blocks: [
          { def: ["一份愿意长期做的兼职把开销托住一部分，资产只需要覆盖剩下那截。兼职收入能全覆盖支出时，所需资产就是 0。", "A part-time job you'd keep covers part of your spending, so assets only cover the rest. If it covers everything, you need nothing more."] },
          { formula: ["Barista 目标 = (年化支出 − 兼职年收入) ÷ 提取率", "Barista goal = (annual spending − part-time income) ÷ withdrawal rate"] },
          { fig: F.BaristaBars },
          { tip: ["填一个现实的兼职收入——你真愿意干十年的那种，别拿理想值骗自己。", "Enter a realistic part-time income — one you'd actually keep for ten years."] },
          { where: [[["FIRE 页 · Barista FIRE 目标卡", "FIRE tab · Barista FIRE Goal"], ["输入兼职月收入，目标金额和进度跟着变（Pro）", "Enter part-time income; the target and progress update (Pro)"]]] },
          { related: ["c-coast", "c-standard"] },
        ],
      },
      {
        slug: "c-passive",
        title: ["被动收入覆盖率", "Passive income coverage"],
        short: ["被动收入能覆盖多少停不下来的开销", "How much of your unavoidable spending passive income already covers"],
        loc: ["FIRE 页 · 被动收入覆盖率卡", "FIRE tab · Passive Income Coverage"],
        lead: ["唯一一个「已经发生」的自由证据：钱不靠你上班也在进来。", "The one piece of freedom that's already real: money arriving without a paycheck."],
        blocks: [
          { def: ["近 12 个月的被动收入（股息、利息、租金、分红）÷ 近 12 个月的固定 + 必要支出。到 100%，就是不上班也付得起停不下来的开销，也就是 Lean FIRE。", "Passive income over the last 12 months (dividends, interest, rent) ÷ fixed + essential spending over the same period. At 100%, the unavoidable costs are covered without a paycheck — that's Lean FIRE."] },
          { formula: ["覆盖率 = 近 12 月被动收入 ÷ 近 12 月（固定 + 必要）支出", "Coverage = 12-month passive income ÷ 12-month (fixed + essential) spending"] },
          { fig: F.PassiveGauge },
          { tip: ["先把已有的收益如实记下来：股息留在券商账户里不记，这个数会一直是 0，而资产其实早就在生息了。", "Record the returns you already get: dividends left unrecorded in a brokerage account keep this at 0 even though your assets are earning."] },
          { where: [[["FIRE 页 · 被动收入覆盖率卡", "FIRE tab · Passive Income Coverage"], ["百分比、历史曲线和还差多少生息资产", "The percentage, its history and how much income-producing assets you still need"]]] },
          { related: ["c-lean", "c-roles"] },
        ],
      },
      {
        slug: "c-net-worth",
        title: ["净资产与校准", "Net worth and calibration"],
        short: ["总资产减总负债；以对账为锚、叠加之后的流水", "Assets minus liabilities, anchored by reconciling plus later entries"],
        loc: ["资产页顶部 · FIRE 页 FI 本金", "Top of Assets · FI principal on FIRE"],
        lead: ["所有 FIRE 数字的分子。它准不准，决定了倒计时可不可信。", "The numerator of every FIRE number. Its accuracy decides whether the countdown means anything."],
        blocks: [
          { def: ["各账户余额加起来减去负债，再加上借出未收回、减去借入未还。余额以你最近一次对账为锚，叠加之后的全部流水；对账时的差额自动记为一笔「校准」。", "Account balances minus liabilities, plus money lent and not yet repaid, minus money borrowed. Balances start from your last reconcile and add every entry after it; any gap at reconcile time is recorded as a calibration."] },
          { fig: F.ReconcileFlow },
          { where: [[["资产页顶部", "Top of the Assets tab"], ["净资产与走势，点开查看资产变化和组成", "Net worth and trend; open for changes and breakdown"]], [["资产 → 右上角账户菜单 → 批量对账", "Assets → account menu at top right → Batch Reconcile"], ["一次填完所有账户的真实余额", "Enter all real balances at once"]], [["FIRE 页 · FI 进度卡", "FIRE tab · FI Progress"], ["「FI 本金」就是这个数，两页同源", "\"FI principal\" is the same number"]]] },
          { related: ["diff-assets", "assets", "c-countdown"] },
        ],
      },
      {
        slug: "c-roles",
        title: ["支出的四个角色", "The four spending roles"],
        short: ["固定、必要、弹性、其他：每个分类在 FIRE 计算里算什么", "Fixed, essential, flexible, other: what each category counts as"],
        loc: ["设置 → 分类管理", "Settings → Manage Categories"],
        lead: ["分类的名字你随便起，角色决定它在自由计算里的位置。", "Name categories however you like; the role decides where they sit in the math."],
        blocks: [
          { def: ["每个一级支出分类都属于四个角色之一：固定（房租、订阅）、必要（吃饭、通勤）、弹性（聚餐、打车、购物）、其他（一次性大事）。", "Every top-level expense category has one of four roles: Fixed (rent, subscriptions), Essential (meals, commute), Flexible (eating out, taxis, shopping) and Other (one-offs)."] },
          { fig: F.RolesMap },
          { where: [[["设置 → 分类管理", "Settings → Manage Categories"], ["新建或修改一级分类时选角色", "Pick a role when you create or edit a top-level category"]]] },
          { related: ["categories", "c-lean", "c-standard"] },
        ],
      },
    ],
  },
  {
    id: "diff",
    title: ["和常见记账 App 的不同", "How Coast is different"],
    pages: [
      {
        slug: "diff-overview",
        title: ["一张表看区别", "The differences at a glance"],
        lead: ["大多数记账 App 回答的是「钱花在哪了」。Coast 想回答的是下一个问题：「照这样下去，我还要工作多久」。出发点不一样，分类、资产、口径就都跟着不一样。", "Most budgeting apps answer \"where did the money go?\" Coast is after the next question: \"at this rate, how long do I keep working?\" A different starting point changes categories, assets and the math."],
        blocks: [
          { fig: F.DiffOverview },
          { tip: ["如果你已经在用别的 App，不用急着换掉习惯：先把旧账导进来（见「从其他 App 搬过来」），再按下面三篇把分类和账户理一遍。", "Already using another app? Import your history first (see Move in from another app), then tidy categories and accounts using the next three pages."] },
        ],
      },
      {
        slug: "diff-categories",
        title: ["分类：不只是「花在哪」", "Categories: more than \"where\""],
        lead: ["常见 App 的分类树按消费类型长：餐饮下面早中晚，交通下面地铁公交打车。分得越细，越说不清哪一块能省。", "Typical category trees grow by type of purchase: meals under food, rides under transport. The finer they get, the less they say about what you could cut."],
        blocks: [
          { fig: F.DiffCategories },
          { p: ["在 Coast 里，一级分类的名字你随便起，但它必须回答一个问题：这类钱在你的自由计算里算什么？", "In Coast you name top-level categories however you like, but each must answer one question: what does this money count as in your freedom math?"] },
          { related: ["c-roles", "categories"] },
        ],
      },
      {
        slug: "diff-assets",
        title: ["资产：对账定锚", "Assets: anchored by reconciling"],
        lead: ["资产余额怎么来，决定了净资产曲线可不可信——而 FIRE 倒计时就是建在这条曲线上的。", "How balances are computed decides whether the net worth curve can be trusted — and the FIRE countdown is built on that curve."],
        blocks: [{ fig: F.DiffAssets }, { related: ["c-net-worth", "assets"] },
{"p": ["用于对照银行此刻余额的推算只取截至当前的流水；账户首页则仍可包含已保存的未来账单。了解这两个时间范围，避免把未来扣款重复算进校准。", "The expected bank balance uses entries up to now, while the account’s current balance can include saved future entries. Keeping these scopes distinct avoids double-counting future charges in reconciliation."]},
{"related": ["reconciliation"]}],
      },
      {
        slug: "diff-numbers",
        title: ["统计口径：按真实的钱算", "The math: real money, net"],
        lead: ["同样几笔账，不同的算法会得出完全不同的储蓄率。Coast 的原则只有一条：只算真正离开你口袋、不会回来的钱。", "The same entries can produce very different savings rates. Coast has one rule: count only money that truly left your pocket and isn't coming back."],
        blocks: [{ fig: F.DiffNumbers }, { related: ["c-savings-rate", "split"] }],
      },
    ],
  },
  {
    id: "habits",
    title: ["记账方法", "How to record"],
    pages: [
      {
        slug: "accounts",
        title: ["少建几个账户", "Keep accounts few"],
        lead: ["事无巨细地记，数据看着完整，复盘时却特别琐碎。与其记得多，不如记得有用——先从账户做减法。", "Recording everything looks thorough but makes reviews tedious. Useful beats complete — and accounts are the first place to cut."],
        blocks: [
          { fig: F.AccountsMerge },
          { p: ["每张信用卡单独建账，往往永远对不上银行，而最终的还款额反正以银行 App 为准。可以把几张信用卡合成一个，把常用的支付钱包合成一个，日常只在三四个账户之间选。", "A separate account per credit card rarely matches the bank, and the bank's number wins anyway. Merge the cards into one and your payment wallets into one, so day to day you pick from three or four."] },
          { tip: ["已经有一堆碎账户？在资产页长按某个账户，把它合并到另一个账户，流水会一起搬过去。", "Already have scattered accounts? Long-press one on the Assets tab and merge it into another — its entries move with it."] },
        ],
      },
      {
        slug: "merge",
        title: ["能合并的合成一笔", "Merge what you can"],
        lead: ["你关心的是一件事花了多少，而不是每一杯多少。", "What matters is what the thing cost, not every cup along the way."],
        blocks: [
          { fig: F.MergeEntries },
          { list: [
            ["交通卡充值记一笔，而不是每次刷卡。", "Log the transit top-up, not every ride."],
            ["咖啡店、食堂能储值的就储值，之后天天消费都不用再记。", "Prepay the coffee shop or canteen, then stop logging every visit."],
            ["旅行里零零碎碎的花费，最后合成一笔「旅行」；要 AA 的部分单独算。", "Roll the small stuff on a trip into one Travel entry; handle the shared parts as splits."],
            ["春节红包来来往往不逐笔记，过完年对一下余额，就知道今年是赚了还是亏了。", "Holiday red envelopes? Don't log each one — reconcile afterwards and see whether you came out ahead."],
          ] },
          { tip: ["合并记之后，余额和实际对不上很正常。每月对一次账就好。", "Merged entries mean balances drift a little — that's fine. Reconcile once a month."] },
          { related: ["c-net-worth", "assets"] },
        ],
      },
      {
        slug: "categories",
        title: ["按性质分类", "Categorize by nature"],
        lead: ["分类方式决定了复盘时你能回答什么问题。真正想知道的只有一个：如果要省钱，哪些能砍？", "How you categorize decides what questions your data can answer. The one that matters: if I had to cut back, what could go?"],
        blocks: [
          { fig: F.CategoryEvolution },
          { p: ["所以「吃饭」和「聚餐」要分开，「交通」和「打车」要分开，因为后一个是可以选择不花的。在 Coast 里，这体现为每个分类的「角色」。", "So keep meals apart from eating out and transit apart from taxis — the second of each is optional. In Coast, that's each category's role."] },
          { tip: ["想按旅行、学习等自己的分法看账，可以使用 Pro 的自定义一级分类；FI 角色仍保留原有性质。", "For your own grouping, such as travel or learning, use Pro custom top-level categories; keep the original FI roles."] },
          { related: ["c-roles", "diff-categories"] },
        ],
      },
      {
        slug: "tags",
        title: ["标签与分组", "Tags and tag groups"],
        lead: ["分类回答「钱花在什么上」，标签回答「为了什么事花的」。一笔账只有一个分类，但可以打好几个标签。", "Categories answer what the money went on; tags answer what it was for. An entry has one category but can carry several tags."],
        blocks: [
          { p: ["适合打标签的是跨分类的一件事：一次出差、一趟旅行、装修、孩子、某个副业。机票是交通、酒店是住宿、吃饭是餐饮，打上同一个「出差」标签，事后就能看这件事一共花了多少。", "Tags suit things that cut across categories: a business trip, a holiday, a renovation, a kid, a side project. Flights are transport, the hotel is lodging, meals are dining — tag them all Business Trip and you can see what the whole thing cost."] },
          { list: [
            ["标签多了就分组：设置 → 标签管理，点右上「编辑」，「＋」里选「新建分组」，起个名字、勾上要放进去的标签，一步完成。", "When tags pile up, group them: Settings → Manage Tags, tap Edit, then + → New group, name it and tick the tags to include."],
            ["编辑状态下，每个标签右边写着它在哪个组，点一下就能换组；组名旁边的 ↑ ↓ 调整分组顺序，也能改名或解散分组。", "In edit mode, each tag shows its group on the right — tap to move it. Use ↑ ↓ next to a group name to reorder groups, or rename and dissolve them."],
            ["记账时选标签：最上面是搜索和最近用过的，下面按组排成一个个小胶囊，点哪个选哪个。搜不到就地新建，顺手指定放进哪个组。", "Picking tags while logging: search and recent tags are on top, then chips by group — tap to select. If it doesn't exist, create it right there and choose its group."],
            ["数据页的标签卡点进去，能看到一个标签在这段时间里花了多少、花在哪些分类上。", "On the Data tab, open a tag to see how much went to it over the period and across which categories."],
          ] },
          { tip: ["别把标签当第二套分类用。「餐饮」「交通」已经是分类了，再打一遍同名标签只会让记账变慢。", "Don't use tags as a second set of categories. Dining and Transport are already categories; tagging them again just slows you down."] },
          { related: ["categories", "data"] },
{"p": ["分类管理和标签管理在设置中分别进入。筛选、预算与账单详情沿用你设置的分类名称和图标；删除有历史引用的分类或标签时，按提示处理引用，不会把内部图标编码当作名称。", "Open category and tag management separately in Settings. Filters, budgets and bill details use your category names and icons. Follow the reference-handling prompts when deleting an item used by history."]},
{"related": ["custom-categories"]}],
      },
    ],
  },
  {
    id: "record",
    title: ["记账", "Logging"],
    pages: [
      {
        slug: "entry",
        title: ["记一笔", "Log an entry"],
        lead: ["越常见的账，越该用越快的方式记。", "The more often you log something, the faster the method should be."],
        blocks: [
          { fig: F.EntryWays },
          { img: "templates", cap: ["模板：把常记的条目存下来，从加号快捷入口选用", "Templates: save frequent entries and use one from the Add actions"] },
          { list: [
            ["记账面板的金额一上来是 0，你按多少就显示多少，键盘自带加减乘除。", "The amount starts at 0 and shows exactly what you type; the keypad does arithmetic."],
            ["付完款不想打开 App？用快捷记账：截一张付款成功页、或者让付款通知自己记（见「快捷记账」那一篇）。", "Don't want to open the app after paying? Use Quick Capture — a screenshot of the payment screen, or let the payment notification record itself (see Quick Capture)."],
            ["金额下面那一行左右滑：账户、报销、AA 分账、分期、组合支付、小费、服务费……开着的会换成对号并写上状态（「AA·4人」「12 期」「小费 ¥15」），长按可以直接移除；最后的「自定义」决定显示哪些、什么顺序。", "Swipe the row under the amount: account, Reimburse, Split Bill, Installments, Combined Payment, tip, service charge… Active ones turn into a check with their status (\"Split · 4 people\", \"12 payments\", \"Tip ¥15\"); long-press to remove. Custom at the end picks which show and in what order."],
            ["有些账不该算进「我花的」：功能行里的「统计范围」可以把这一笔设成不计收支、不计预算或不计 FIRE，三个开关互相独立。替朋友垫的钱不计收支；年缴保险不计预算、但照常进 FIRE 的年支出；一次性的大件可以不计 FIRE。账户余额照常变。", "Some entries shouldn't count as \"what I spent\": Stats scope in the option row can leave an entry out of totals, out of the budget, or out of FIRE — three independent switches. Money fronted for a friend stays out of totals; a yearly premium stays out of the budget but still counts toward annual spending for FIRE; a one-off big purchase can stay out of FIRE. Account balances change as usual."],
            ["一笔钱里有别人的份，点「AA 分账」就地分；要报销的点「报销」标成待报销，钱回来之后核销，净支出自动变小。不报了也能在报销中心一键「不报销」，几秒内可撤销。", "Part of it someone else's? Tap Split Bill right there. Work expense? Tap Reimburse to mark it To Claim and settle it when the money comes back — or mark it Don't Reimburse in the Reimbursement Center, with a few seconds to undo."],
            ["小费、服务费、税费有常用比例一点即得；组合支付只列用到的账户，差额一键补齐。金额框都能直接写算式，比如 88+45。", "Tip, service charge and tax have one-tap common percentages; Combined Payment lists only the accounts you use and fills the remainder in one tap. Every amount field takes arithmetic, like 88+45."],
          ] },
          { fig: F.ExtrasLabel },
{"p": ["v1.1.1 的加号快捷入口、金额键盘和历史备注用法见「快捷操作、键盘与草稿」；图文说明放在独立的账单笔记里。周期和还款计划可选择自动入账或到期后确认。", "For v1.1.1 Add actions, keypad and previous-note suggestions, see Quick actions, keypad and drafts. Keep richer text and photos in bill notes. Recurring and repayment plans support automatic booking or confirmation when due."]},
{"related": ["entry-preferences", "bill-notes", "booking-confirmation", "calendar"]}],
      },
      {
        slug: "quick-capture",
        title: ["快捷记账：付完款不打开 App", "Quick Capture: log without opening the app"],
        lead: ["记账最难的一步是「打开 App」。这一篇把这一步拿掉。", "The hardest part of tracking is opening the app. This removes that step."],
        blocks: [
          { p: ["设置 → 快捷记账里有三种方式：截图记账（所有系统都能用）、通知记账（iOS 27 起）和一步步问的快捷记账。记成什么样，都由同一页下面的设置决定。", "Settings → Quick Capture offers three ways: Screenshot Capture (any iOS version), Notification Capture (iOS 27 and later) and a step-by-step Quick Capture shortcut. How entries are recorded is controlled by the same settings below them."] },
          { list: [
            ["截图记账：进「截图记账」，点最上面的按钮一键装好快捷指令；再到 设置 → 辅助功能 → 触控 → 轻点背面，选「Coast 截图记账」。以后停在支付宝、微信、云闪付的付款成功页，轻点两下背面就记好了。也可以绑到操作按钮或控制中心。", "Screenshot Capture: open Screenshot Capture and tap the button at the top to install the shortcut, then go to Settings → Accessibility → Touch → Back Tap and choose \"Coast Screenshot Capture\". From then on, double-tap the back of your phone on a payment success screen in Alipay, WeChat or UnionPay. The Action button or Control Center work too."],
            ["通知记账（iOS 27）：付款通知一到就自动记一笔，不用截屏。进「通知记账」点「一键添加」，做好的快捷指令和自动化一起加进来；再在自动化里勾上你用的支付宝、微信、银行 App 就行。页面下方还有「识别测试」，贴一段通知文字看它会记成什么。", "Notification Capture (iOS 27): a payment notification records itself, no screenshot needed. Open Notification Capture and tap One-Tap Install — the ready-made shortcut and its automation are added together; then tick Alipay, WeChat and your bank apps in the automation. Try It at the bottom lets you paste a notification and see how it would be recorded."],
            ["快捷记账（一步步问）：进「快捷记账」点「一键添加」，绑到操作按钮、主屏幕或 Siri。它会依次问金额、支出还是收入、分类、账户、日期、备注——每一项都能在这一页单独关掉，比如只问金额和分类。记完弹一条通知，点开直接进这一笔的编辑。", "Quick Capture (step by step): open Quick Capture and tap One-Tap Install, then bind it to the Action button, Home Screen or Siri. It asks for the amount, expense or income, category, account, date and note in turn — each question can be switched off on that page, so it can ask for just the amount and category. A notification follows; tap it to edit that entry."],
            ["记之前当场改：iOS 26 上会弹一张卡片，点常用分类、点账户、点「加备注」，确认无误点「添加」；要改日期、加标签，点「在 Coast 里改」交给记账面板，金额分类都已经填好。iOS 18 上先选分类，再选账户，最后选「直接记下」或「加备注再记…」。", "Adjust before it's saved: on iOS 26 a card appears — tap a frequent category, an account, or Add Note, then Add. To change the date or add tags, tap Edit in Coast and finish in the entry panel with everything prefilled. On iOS 18 you pick the category, then the account, then Save now or Add a note first…"],
            ["不想每次都问？可以改成只确认金额、直接打开记账面板，或者不问直接记。", "Don't want to be asked every time? Switch to confirm-only, open the entry panel, or record without asking."],
            ["分类先按你教过的分类规则认商户（「瑞幸 = 咖啡饮品」这里也生效），认不出来记到你选的默认分类；账户按卡号尾号自动认，「零钱」「花呗」这类叫法在「账户匹配词」里补一个，都认不出时用你在设置里固定的账户。卡片上的账户按最近用过的排，上一笔用的就在最前面。", "Merchants are matched with your category rules first (\"Luckin = Coffee\" applies here too), otherwise your default category is used. Accounts are matched by card number; add words like \"Balance\" under Account Match Words, and if nothing matches, the account you set in Settings is used. On the card, accounts are ordered by recent use, so the last one is first."],
          ] },
          { tip: ["认不出金额时不会记——宁可漏一笔，也不悄悄记错一笔。验证码、快递、促销这些不是付款的通知会静默跳过；识别出的币种按原币保留，金额、币种或账户不确定时请先核对。识别全在手机本地完成，截图和通知内容不上传。", "If the amount can't be read, nothing is recorded — better to miss one than to quietly get one wrong. Verification codes, deliveries and promotions are skipped, recognized currencies are preserved, and uncertain amounts, currencies or accounts should be checked before saving. Recognition is entirely on your iPhone; nothing is uploaded."] },
          { list: [
            ["v1.1 快捷指令支持转账：分别确认转出和转入账户，跨币种时核对到账金额。截图识别到提现会打开面板确认双方账户，不直接当支出保存。", "v1.1 Shortcuts support transfers: confirm source and destination, and check the received amount across currencies. A recognized withdrawal opens the panel to confirm both accounts rather than saving it as spending."],
            ["识别出的优惠作为附加项保留，实付金额仍是账单金额；余额、未完成付款、营销数字不会直接当作消费金额。原币金额也会传到确认流程中。", "Recognized discounts are kept as extras while the paid amount remains the entry amount. Balances, incomplete payments and promotional figures are not used directly as purchase amounts. Original currencies are carried into confirmation."],
          ] },
          { p: ["想折腾的话：在快捷指令里点开 Coast 的记账动作 →「显示更多」，可以给某一条快捷指令单独指定收支方向、分类、账户、标签和备注，比如「公司卡」那条固定记到公司卡、打上「报销」标签。", "For tinkerers: in Shortcuts, open Coast's capture action → Show More to set direction, category, account, tags and note for that one shortcut — say, a Company Card shortcut that always uses that card and tags it Reimbursable."] },
{"img": "capture", "cap": ["截图记账：添加快捷指令并选择触发方式", "Screenshot Capture: install the shortcut and choose a trigger"]},
{"p": ["识别结果需要继续处理时，会保留为本机待办草稿；从首页打开后核对再保存。SGD / S$、英文付款信息和支付时间有补充处理，字段不明确时仍应核对。", "Captured results needing attention remain as on-device inbox drafts; open them from Home and review before saving. SGD / S$, English payment fields and payment times have improved handling, but ambiguous fields still need review."]},
{"related": ["booking-confirmation", "bill-notes"]}],
      },
      {
        slug: "batch",
        title: ["批量修改账单", "Batch edit"],
        lead: ["导入完一看分类全乱了？多选，一次改完。", "Imported and the categories are a mess? Select them all and fix them at once."],
        blocks: [
          { list: [
            ["账单页右上「⋯」→ 选择，勾上要改的几笔，底部可以一次改分类、账户、标签、备注、日期，或者标成待报销。", "On the entry list, tap ⋯ → Select, tick the entries, then change category, account, tags, note or date — or mark them to claim — in one go."],
            ["不动钱的改动（分类、标签、备注、日期）几秒内可以撤销；改账户、改报销会先确认一次，因为它们会动到余额。", "Changes that don't move money (category, tags, note, date) can be undone for a few seconds; account and reimbursement changes ask first, since they affect balances."],
            ["转账、AA、组合支付这类改不得的账单会自动跳过，并告诉你跳过了几笔、为什么。", "Transfers, splits and combined payments that can't be changed this way are skipped, and you're told how many and why."],
          ] },
          { tip: ["配合「从其他 App 搬过来」：先导入，再用批量修改把分类和账户一次理顺。", "Pairs well with importing: bring the data in, then batch-edit categories and accounts into shape."] },
          { related: ["import", "accounts"] },
        ],
      },
      {
        slug: "import",
        title: ["从其他 App 搬过来", "Move in from another app"],
        lead: ["多年的旧账不用丢。三步搬过来，之后就在 Coast 里接着记。", "Keep your years of history. Three steps and you're recording in Coast."],
        blocks: [
          { fig: F.ImportFlow },
          { p: ["大多数记账 App 和支付平台导出的 CSV / Excel 都能直接导入，中英文表头和编码自动识别，一个 Excel 里分多张工作表也会一起读完。只要有「日期」和「金额」两列就行，有类型、分类、账户、备注会认得更准。", "CSV and Excel exports from most budgeting apps and payment platforms import directly, with Chinese or English headers detected automatically. If an Excel file has several sheets, they’re all read. Date and Amount are all you need; Type, Category, Account and Note make it more accurate."] },
          { p: ["主流支付平台里导出的官方账单文件可以直接选，不用先整理：收支方向、支付方式、交易状态都认得，已关闭、已全额退款的订单不会被记成支出。", "The official statement files exported from major payment platforms can be chosen as they are: direction, payment method and order status are understood, and closed or fully refunded orders are not recorded as spending."] },
          { p: ["部分银行的交易明细也能选，CSV、Excel 和文字版 PDF 都行；扫描件和带密码的 PDF 读不了。各家银行格式不同，导入前请在预览里核对收支方向和金额。导入其他记账 App 的账单时，能对上的退款和报销会关联到原来那一笔。", "Transaction lists from some banks work too, as CSV, Excel or a text-based PDF; scanned and password-protected PDFs don’t. Formats vary, so check directions and amounts in the preview. When you import from another budgeting app, refunds and reimbursements that match are linked to the original entry."] },
          { p: ["写入之前有一页对账：导入后的净资产和每个账户的余额摆在那里，跟原来那个 App 首页的数比一下。对不上的账户可以逐个「以原 App 为准」；确实不想对，也要点一次「跳过对账」。导错了，设置里可以整批撤销。", "Before anything is saved there's a reconcile page: the net worth and per-account balances you would end up with, to compare with your old app. Accounts that differ can be set to Use original value one by one; if you'd rather not, you tap Skip reconciling explicitly. And if an import went wrong, Settings can undo the whole batch."] },
          { p: ["格式对不上也不要紧。导入页里有一张「导入模板」，列出 Coast 一定认得的十列（日期、类型、金额、一级分类、二级分类、账户、转入账户、币种、备注、标签），可以存成文件自己照着填。", "If the format doesn't match, the import page has an Import Template listing the ten columns Coast always recognizes (date, type, amount, category, subcategory, account, transfer-in account, currency, note, tags). Save it as a file and fill it in."] },
          { list: [
            ["让 AI 帮你转：在导入页点「复制提示词」，把它和原始账单（PDF、截图、表格都行）一起发给你常用的 AI 助手。", "Let AI convert it: tap Copy Prompt on the import page and send it, along with your original statement (PDF, screenshot or spreadsheet), to the AI assistant you use."],
            ["AI 会按模板的格式输出一份 CSV，存成 .csv 文件，回到导入页选择它。", "It returns CSV in the template's format — save it as a .csv file and choose it on the import page."],
            ["导入前会先预览，分类和账户都要你确认一遍，AI 转错了也能在这一步发现。", "You'll preview everything and confirm categories and accounts before importing, so any AI mistakes show up here."],
          ] },
          { tip: ["账单会发给你选的 AI 服务，介意的话先删掉卡号这类敏感信息；Coast 自己不上传任何数据。", "Your statement goes to whichever AI service you choose — remove card numbers and other sensitive details first if you prefer. Coast itself uploads nothing."] },
          { tip: ["导入后顺手把碎账户合并一下，再把分类归到四个角色里，FIRE 页的数字就准了。", "After importing, merge scattered accounts and give categories their roles — then the FIRE numbers are right."] },
          { related: ["accounts", "c-roles"] },
        ],
      },
      {
        slug: "split",
        title: ["AA 分账", "Split Bills"],
        lead: ["和朋友吃饭、合租、一起旅行——人情账也能算得清清楚楚，还不影响你的预算和自由日。", "Dinners, shared flats, group trips — keep track of who owes whom without muddying your budget or freedom date."],
        blocks: [
          { fig: F.SplitDiagram },
          { list: [
            ["记一笔时点功能行里的「AA 分账」（长按「＋」选 AA 也是打开同一个地方）：平均、各付各的、按百分比都行；你付了等别人还，或别人付了你来还，两个方向都能记。金额、币种、分类都跟着这一笔走，出国聚餐按外币记。", "While logging, tap Split Bill in the option row (long-press + → Split Bill opens the same place): evenly, by what each person had, or by percentage — whether you paid or someone else did. Amount, currency and category come from the entry, so dinners abroad stay in their currency."],
            ["还不知道总额？直接每人填自己点了多少，合计自动填回金额；服务费、税费按各人点的多少比例摊进去，零头算你的。", "No total yet? Enter what each person had and the sum becomes the amount; service charge and tax are shared in proportion, and leftover cents go to you."],
            ["分账中心按人列出谁欠你、你欠谁，钱到了点一下结清，或一键全部结算，账户余额跟着变。「已结清」里能回看，标错了可以只撤销那一个人。设一个默认收款账户，之后结算直接入账。", "The Split Bill center lists who owes you and whom you owe, by person. Settle one or all and balances follow. The Settled tab keeps the history, and you can undo just one person. Set a default receiving account and settlements go straight there."],
            ["只想按人头分？直接加减人数——「4 个人 AA」不用先把三个朋友建成联系人。要记谁还了、谁没还，再换成具体的人。", "Just splitting by head count? Set the number of people — \"four of us\" doesn't need three contacts created first. Switch to named people when you want to track who has paid back."],
            ["常一起分账的人会被记住，下次直接选。", "People you split with are remembered for next time."],
          ] },
        ],
      },
    ],
  },
  {
    id: "review",
    title: ["看账", "Reviewing"],
    pages: [
      {
        slug: "home",
        title: ["首页：每一笔都有代价", "Home: every entry has a price"],
        lead: ["钱已经花了，但换算成「晚自由几天」，下一次花钱之前你会多想一秒。", "The money's spent, but seen as days of freedom, the next purchase gets a second thought."],
        blocks: [
          { fig: F.EntryPrice },
          { img: "ledger", cap: ["账单页顶部的卡片左右滑：本月支出 ⇄ 财务自由目标", "Swipe the top card on Entries: spent this month ⇄ Financial Freedom Goal"] },
          { p: ["卡片下面的快速入口是「有就看一眼」的地方：待报销、AA 分账、计划、转账、退款，显示哪些、用卡片还是胶囊样式，都能在设置里改。", "Below it are shortcuts worth a glance: To Claim, Split Bills, Plans, Transfers, Refunds. Pick which show, and card or chip style, in Settings."] },
          { related: ["c-countdown"] },
{"p": ["右上角「⋯」可选择月、季、半年或年；点击周期标题选择具体时间。月视图可开启日历，从选中日期继续记账；其他跨度不提供日历。展示周期与预算配置各自独立。", "Choose month, quarter, half-year or year from the top-right menu; tap the period title to select a date range. Month view supports the calendar and entries from its selected day. Display periods and budget configuration are independent."]},
{"p": ["首页待办集中展示到期计划、自动入账异常、新入账记录和需要继续处理的识别草稿；按条目核对并处理，「已查看」只清除提醒。", "Home’s inbox brings due plans, booking issues, new entries and captured drafts together. Review each item; marking it as read only clears its reminder."]},
{"related": ["accounting-period", "calendar", "booking-confirmation", "bill-notes"]}],
      },
      {
        slug: "budget",
        title: ["预算：先定总额，再分到各类", "Budgets: set a total, then split it"],
        lead: ["拉表格手动算预算，大多坚持不了几个月。在 Coast 里设一次就一直有效，分到各类时还能照着过去的花销来，你只需要决定要不要再收紧一点。", "Budget spreadsheets rarely survive a few months. In Coast you set a budget once and it keeps going, and splitting it can follow your past spending; you just decide how much tighter to go."],
        blocks: [
{"p": ["在预算页切换月、季或年。思路是「先定总额，再分到各类」：总预算是上限，各类从里面分，没分出去的自动归「其他」，总额和分类合计永远对得上。总预算免费；分类预算和配速推演属于 Pro。", "Switch between month, quarter and year on Budget. Set a total first, then split it: the total budget is the ceiling, categories are carved out of it, and whatever is left unassigned goes to Other, so the total and the categories always add up. Total budgets are free; category budgets and pace projections require Pro."]},
{"steps": [["先定总额，再点「分到各类」：每类一根滑杆，多出或不够的钱从「其他」里进出，总额不变。也可以一键按近 3 期花销或平均分；只设过分类预算的，可以直接用分类合计当总预算。", "Set the total, then tap Split by category: each category gets a slider, and money moves in and out of Other while the total stays the same. Or split in one tap by the last 3 periods or equally. If you only have category budgets, use their sum as the total."], ["改额度默认「从本期起都用」，设一次以后每期都有效；只想改某一期，在分配页点那一类的名字，只改这一期。上期设了、本期还空着时，会提示沿用上期。", "Changing an amount applies from this period on by default, so you set it once. To change just one period, tap the category name in the split view. If last period had a budget and this one is empty, you'll be offered to carry it over."], ["默认额度集中在「预算设置」里管，单独改过的那几期也列在这里，左滑可以恢复默认。智能预算按最近 3 个完整周期的实际花销给一版建议，参考基准可选平均、中位数或最省的一期，还能再收紧一些；先预览，确认后才写入。", "Default amounts live in Budget Settings, along with the periods you changed individually — swipe left to restore the default. Smart Budget suggests amounts from the last 3 completed periods, based on the Average, the Median or the Lowest period, with an option to go leaner than history. You preview first; nothing is saved until you confirm."]]},
{"p": ["预算详情一屏只讲这一期：花了多少、还剩多少、超在哪一类。结余结转开启后，上一期结余累加到本期，超支从下一期额度扣除；负可用额不会显示成「预算内」。", "The budget detail focuses on this period: what you've spent, what's left and which category is over. With carryover on, last period's surplus adds to this one and overspending comes out of the next; a negative available amount is never shown as within budget."]},
{"p": ["未入账计划按真实排期预留，暂停、结束日期、单期调整和不计预算标记会影响预留；贷款只把利息计入支出。到期等待确认的计划仍会预留，入账后移除对应预留。", "Unbooked plans reserve amounts according to their schedules, pauses, end dates, period overrides and budget exclusions. Only loan interest counts as spending. Due pending periods remain reserved until their entry replaces the reserve."]},
{"p": ["批量应用遇到缺失汇率时，先补齐再应用，不会只改一半。保存失败时保留草稿，修正问题后可以重试。账单页的半年展示独立于预算，不会生成半年额度。", "Complete missing exchange rates before a bulk apply; it does not apply only part of the changes. Failed saves keep the draft for retry. The ledger’s half-year display does not create a half-year budget."]},
{"related": ["accounting-period", "booking-confirmation", "home", "pro"]},
{ fig: F.PaceChart }
],
      },
      {
        slug: "data",
        title: ["数据页：回头看", "Data: looking back"],
        lead: ["按月、年、全部三个维度看收支。每个月初花一分钟，比年底一次性复盘有用得多。", "Income and spending by month, year or all time. A minute at the start of each month beats one big review at year's end."],
        blocks: [
          { list: [
            ["「月度回顾」用几句话告诉你：这个月结余多少、比上个月多花还是少花、变化最大的是哪一类、最大的一笔是什么。", "The Monthly Review sums it up in a few lines: what you saved, more or less than last month, which category moved most, the biggest single expense."],
            ["「分类构成」可以一路点进二级分类，看钱具体去了哪里。", "Category Breakdown drills into subcategories to show where the money actually went."],
          ] },
          { p: ["「常买」会把同一样东西的历次价格收在一起：买了几次、通常多少钱、最低最高多少。", "Repeat Buys gathers every price you've paid for the same thing: how often, the usual price, the lowest and highest."] },
          { fig: F.RepeatBuyDots },
{"p": ["统计归组沿用当前记账起始日；切换周期前，先核对自己查看的是哪个记账月份。默认每月 1 日免费，自定义起始日属于 Pro。", "Statistics follow the accounting start day. Check which accounting month you are viewing. Day 1 is free; a custom start day requires Pro."]},
{"related": ["accounting-period"]}],
      },
      {
        slug: "work-hours",
        title: ["时薪换算：它值我几个小时", "Hours of Work: what it costs in time"],
        lead: ["钱花出去之后还能再挣，时间不行。把每笔花销换算成要上多久的班，下一次花钱之前你会多想一秒。", "Money can be earned again; time can't. See each expense as hours of work, and the next purchase gets a second thought."],
        blocks: [
          { fig: F.WorkHoursPrice },
          { p: ["在数据页打开「时薪换算」，只需要告诉它你每月上几天班、每天几小时（也可以直接填每月总时长）。时薪不用自己算：按你记过的工资自动得出。", "Turn on Hours of Work on the Data tab and tell it your working days and hours (or a monthly total). No need to work out your rate — it comes from the pay you've recorded."] },
          { list: [
            ["时薪 = 近一年的工作收入按月平均 ÷ 每月工时。工作收入是固定收入 + 其他收入，利息、分红这类被动收入不算。", "Hourly rate = your average monthly work income over the past year ÷ monthly hours. Work income is fixed plus other income; passive income like interest and dividends doesn't count."],
            ["用一年平均而不是当月：发年终奖那个月时薪会翻倍，外套不该突然「便宜一半」。逐月的起伏在看板的柱状图里看。本月还没过完，不算进平均。", "It's a yearly average, not this month's: a bonus month would double your rate and make everything look half-price. The monthly ups and downs are in the card's bar chart. The current month joins once it ends."],
            ["账本里收入记得不全，或想按合同工资算？在设置里改成「自己填」每月到手收入。", "Income not fully recorded, or want to use your contract salary? Switch to Enter Manually in settings."],
          ] },
          { p: ["看板上会告诉你：这段时间的支出折合几个工作日、占了多少工作时间。每笔支出的详情页也会写「≈ 3.5 小时工作」；AA 的账只算你那份。", "The card shows how many workdays your spending took and its share of your working time. Every expense's detail page reads \"≈ 3.5 hours of work\" too — for splits, just your share."] },
          { p: ["消费模拟器的自由日和工时试算免费；完整分析、冷静期与「忍住了 / 入手了」清单属于 Pro。「记账时看工时」也属于 Pro，时薪看板和账单详情里的工时仍免费。", "The spending simulator shows freedom-date impact and work hours for free. Full analysis, cooling-off periods and Skipped / Bought lists require Pro. Hours While Adding also requires Pro; the hourly-rate dashboard and hours on entry details remain free."] },
          { tip: ["想算「真实时薪」，把通勤、下班后回消息这些为工作花掉的时间也算进每月工时。算出来的数通常比你以为的低——这正是它有用的地方。", "For your real hourly rate, count commuting and after-hours messages as working time too. The number is usually lower than you'd think — which is exactly why it's useful."] },
          { related: ["data", "c-savings-rate"] },
        ],
      },
      {
        slug: "assets",
        title: ["资产页：每月对一次账", "Assets: reconcile monthly"],
        lead: ["FIRE 页的倒计时准不准，取决于净资产准不准。好在只需要每月一分钟。", "The countdown is only as good as your net worth. Luckily that takes a minute a month."],
        blocks: [
          { img: "assets", cap: ["资产页：净资产走势、资产晴雨表与账户列表", "Assets: net worth trend, financial weather and accounts"] },
          { p: ["v1.1 新增个人资产晴雨表：在资产页查看各项财务指标，点开了解数值与计算依据。数据不足会显示待评估，不会当成风险结果；卡头可切换天气样式。也可以把晴雨表放到桌面小组件。", "v1.1 adds Personal Asset Weather: review financial metrics on Assets and open them for values and calculation details. Missing data is shown as unrated rather than a risk result. Change weather styles from the card header, or add an asset weather widget to your Home Screen."] },
          { p: ["转账时先看转出账户的可用余额，点「全部」带入金额；有手续费或跨币种转账时，核对手续费与实际到账金额后再保存。组合付款可以把同一笔账分配给多个账户。", "When transferring, check the source account's available balance and tap All to fill the amount. Check fees and the actual amount received for cross-currency transfers before saving. Combined payments allocate one entry across multiple accounts."] },
          { fig: F.ReconcileFlow },
          { tip: ["对账入口在「资产 → 右上角账户菜单 → 批量对账」。合并记账、漏记几笔都没关系，填一遍真实余额，差额自动记为校准。", "Reconcile from Assets → account menu at top right → Batch Reconcile. Merged or missed entries don't matter — enter real balances and the gap is recorded as a calibration."] },
          { related: ["c-net-worth", "diff-assets"] },
{"related": ["reconciliation", "account-detail"]}],
      },
      {
        slug: "account-detail",
        title: ["整理账户与账户详情", "Organizing and inspecting accounts"],
        lead: ["账户多了要排个顺序；某个账户的余额不对，要能看出它是怎么变成现在这个数的。", "With more accounts you'll want them in order — and when a balance looks off, you'll want to see how it got there."],
        blocks: [
          { list: [
            ["资产页右上角菜单 →「整理账户」：拖动调整同一类里账户的顺序，类型标题旁的 ↑ ↓ 调整现金、投资、不动产、应收、负债的先后。账户拖不出自己的类型——类型决定了它怎么算进净资产。", "Assets tab → menu at top right → Arrange Accounts: drag to reorder accounts within a type, and use ↑ ↓ on the type headers to reorder cash, investments, property, receivables and liabilities. Accounts stay within their type, since the type decides how they count toward net worth."],
            ["记账时选账户也按这个顺序、按类型分段排，常用的放前面就好找。", "When you pick an account while logging, it follows the same order, grouped by type — put the ones you use most first."],
            ["「不计入净资产」：编辑账户里打开这个开关，比如替家人管的卡、公司的备用金。余额照常显示、照常记账，但不进净资产、资产走势和 FIRE 的计算。钱在你手上，不等于是你的。", "Exclude from Net Worth: turn it on in Edit Account for things like a card you manage for family or petty cash from work. The balance still shows and you can still log to it, but it stays out of net worth, asset trends and FIRE. Money you hold isn't always money you own."],
          ] },
          { list: [
            ["账户分组免费：在 FI 分组（默认）和我的分组间切换，进入账户分组管理可新建、归组和排序。显示分组不改变账户的 FI 属性。", "Account groups are free: switch between FI groups (default) and My Groups, then create, assign and order groups in account-group management. Display groups do not change FI account properties."],
            ["信用卡概览免费：设置额度、账单日和还款日，查看可用额度、本期已刷与还款相关信息；这不是银行自动扣款或自动还款。", "Credit-card overviews are free: set a limit, statement day and due day, then review available credit, cycle spending and repayment information. This does not initiate bank payments or automatic repayment."],
            ["投资账户的持仓、查价、本金与收益需要 Pro；普通账户的每月进出、余额走势和备注免费。", "Holdings, price lookup, contributions and investment returns require Pro; monthly account flows, balance history and notes are free."],
          ] },
          { p: ["点进一个账户，下面分「账单 / 概览 / 备注」三个页签；概览按账户类型提供信息：", "An account has Entries / Overview / Notes tabs, with an overview tailored to its type:"] },
          { list: [
            ["余额走势：近 12 个月每月月底的余额，按账户自己的币种画，不折算——美元账户折成人民币，就会混进汇率的涨跌。", "Balance Trend: the month-end balance for the last 12 months, in the account's own currency — converting a USD account to CNY would mix in exchange-rate swings."],
            ["校准记录：每次对账的日期、对账后的余额、对账前算出来的余额，以及差了多少。差得多的那几次，往往就是漏记的那几个月。长按可以删除一次校准（会改变余额，先确认）。", "Reconciliations: the date of each one, the balance you set, what Coast expected beforehand, and the difference. The big gaps usually mark the months you missed entries. Long-press to delete a reconciliation (it changes the balance, so you'll be asked first)."],
          ] },
          { related: ["assets", "accounts", "c-net-worth"] },
{"steps": [["在账户详情使用记账或转账入口；信用卡还款预选当前卡片为转入方，付款账户由你确认。明确的账户上下文优先于默认账户，「保存再记」沿用当前账户。", "Use entry or transfer actions in account details. A card repayment preselects that card as destination; confirm the paying account yourself. Explicit account context takes priority over defaults, and Save and add another keeps that account."], ["新建或编辑负债账户时，直接设置额度、账单日和还款日；只填写还款日，也能在概览中查看。归档账户不提供新增入口，实物资产不提供付款入口。", "Set limits, statement days and due days when creating or editing liabilities. A due date alone is also shown in Overview. Archived accounts have no add action; physical assets have no payment action."]]},
{"p": ["大账本按完整活动日分批加载。近期退款、报销或 AA 到账会显示，即使原消费发生得较早；逐步加载不改变完整余额、趋势或每月进出。读取失败可以重试。", "Large ledgers load by complete activity days. Recent refunds, reimbursements or split receipts appear even when the original purchase is older. Progressive loading does not change the full balance, trends or monthly flows; retry after a loading failure."]},
{"related": ["reconciliation", "entry-preferences", "booking-confirmation"]}],
      },
    ],
  },
  {
    id: "fire-tab",
    title: ["FIRE 页", "The FIRE tab"],
    pages: [
      {
        slug: "fire-cards",
        title: ["FIRE 页上的每张卡", "Every card on the FIRE tab"],
        lead: ["FIRE 页从上到下是一叠卡片，每张回答一个问题。下面按顺序列出来，点名字就能跳到对应概念的详细解释。", "The FIRE tab is a stack of cards, each answering one question. Here they are in order — tap a name for the full explanation."],
        blocks: [
          { img: "fire", cap: ["FIRE 页：距离财务自由（标准 FI）", "The FIRE tab: time to financial independence (standard FI)"] },
          { cardmap: [
            [["自由倒计时", "Freedom countdown"], ["免费显示中性倒计时；三档区间属于 Pro", "Neutral countdown is free; forecast ranges require Pro"], "c-countdown"],
            [["试算", "What-If"], ["少花多少、多赚多少，自由日怎么动（Pro）", "What if you spent less or earned more? (Pro)"], "countdown"],
            [["FI 进度", "FI Progress"], ["Lean FI 和标准 FI 两条线，已经走了多远", "How far along the Lean and Standard lines"], "c-lean"],
            [["Coast FIRE 线", "Coast FIRE line"], ["还需不需要为退休继续存钱（Pro）", "Do you still need to save for retirement? (Pro)"], "c-coast"],
            [["Barista FIRE 目标", "Barista FIRE Goal"], ["有兼职托底时要攒多少（Pro）", "How much with a part-time job (Pro)"], "c-barista"],
            [["场景模拟", "Scenarios"], ["大决定并排比一比（Pro）", "Compare big decisions side by side (Pro)"], "scenarios"],
            [["本月储蓄率", "Savings Rate"], ["近 12 月平均储蓄率与本月值", "Trailing 12-month average and current-month value"], "c-savings-rate"],
            [["被动收入覆盖率", "Passive Income Coverage"], ["不上班，钱还在不在进来", "Is money coming in without work?"], "c-passive"],
          ] },
          { p: ["页面顶部是一轮日出：离目标越近，太阳越大，天也越亮；拖动试算时会跟着变。它只是把倒计时画出来，不参与任何计算。", "At the top of the page is a sunrise: the closer you are to your goal, the bigger the sun and the brighter the sky, and it changes as you drag the What-If sliders. It only illustrates the countdown and isn’t used in any calculation."] },
          { tip: ["卡片的顺序和显示与否可以在「设置 → 模块与排序」里调；点开卡片可看完整指标、计算依据与图解。", "Reorder or hide cards in Settings → Modules & Order; open a card for full metrics, calculations and diagrams."] },
        ],
      },
      {
        slug: "countdown",
        title: ["倒计时与试算", "Countdown and What-If"],
        lead: ["最大的数字不是余额，是「还有几年几个月」。更好玩的是：它会跟着你的手指动。", "The biggest number isn't a balance; it's years and months to go. Better still, it moves under your finger."],
        blocks: [
          { p: ["App 的收支试算滑杆属于 Pro，中性倒计时免费。以下网页演示用于理解影响方向，不会修改你的账本。", "In the app, What-If sliders require Pro; the neutral countdown is free. The web demo below explains the effect without changing your ledger."] },
          { p: ["拖一拖「试算」的两个滑块：每月少花 1000 能提前多久？收入涨两成呢？", "Drag the two What-If sliders: how much sooner if you spend ¥1,000 less a month? What about a 20% raise?"] },
          { fig: F.WhatIf },
          { tip: ["同样拖 10%，试试「少花」和「多赚」哪个让自由日提前得更多。", "Drag both by 10% and see which moves the date more — spending less or earning more."] },
          { related: ["c-countdown", "c-savings-rate", "c-return", "pro"] },
        ],
      },
      {
        slug: "scenarios",
        title: ["场景模拟：把不同方案并排比", "Scenarios: compare different paths"],
        lead: ["买车、换城市、跳槽、买房——把它们加成场景，和现状并排比一比。", "A car, a move, a new job, a home — add them as scenarios and compare side by side."],
        blocks: [
          { fig: F.ScenarioCompare },
          { related: ["spending", "pro"] },
          { p: ["场景模拟属于 Pro：填写具体的收入、支出和资产变动金额，保存方案并排比较。单件商品或每月订阅的试算与冷静期清单，请使用独立的消费模拟器。", "Scenario simulation requires Pro: enter actual income, spending and asset changes, then save and compare scenarios. Use the separate spending simulator for purchases, monthly subscriptions and cooling-off lists."] },
        ],
      },
    ],
  },
  {
    id: "more",
    title: ["更多", "More"],
    pages: [
      {
        slug: "sync",
        title: ["同步、备份与隐私", "Sync, backups and privacy"],
        lead: ["无需另建 Coast 账号，账本在设备与私人 iCloud 中。公开数据查询和购买验证的联网范围见隐私政策。", "No separate Coast account. Your ledger stays on device and in private iCloud; see the Privacy Policy for public-data requests and purchase validation."],
        blocks: [
          { fig: F.PrivacyDiagram },
          { list: [
            ["开启 iCloud 同步后，iPhone、iPad、Mac 之间自动同步，数据会自动同步，无需靠重启触发；具体到达时间受网络、iCloud 和系统调度影响（设置 → 数据与备份 → iCloud 同步详情里能看到「实时推送」是否已开启）。iPad 和 Mac 上是铺满全屏的大屏布局，见「在 iPad 上用」。", "With iCloud sync on, iPhone, iPad and Mac stay in step — entries sync without relaunching; timing depends on the network, iCloud and system scheduling (Settings → Data & Backup → iCloud Sync Details shows whether Live Push is on). iPad and Mac use a full-screen layout — see Using Coast on iPad."],
            ["在别人面前打开 App？点眼睛图标隐藏金额；或者在设置里打开「后台模糊」，切到多任务界面时整屏糊掉。", "Around other people? Tap the eye to hide amounts, or turn on Blur in background so the app switcher shows nothing."],
          ] },
{"p": ["每日快照保留最近 10 份，未变化的内容复用已有快照；恢复前选择对应文件，读写或删除失败会提示。账单笔记文字包含在 JSON 中，照片通过账单的 iCloud 资产同步，不包含在 JSON 快照中。", "Keep the latest 10 daily snapshots, reusing an existing snapshot when content is unchanged. Choose the desired file to restore; read, write and delete failures give feedback. Bill-note text is in JSON, while photos sync as bill iCloud assets and are not in JSON snapshots."]},
{"related": ["bill-notes"]}],
      },
      {
        slug: "ipad",
        title: ["在 iPad 上用", "Using Coast on iPad"],
        lead: ["iPad 上 Coast 用满整块屏：左边一条窄图标栏，右边按页面分成两栏或几列。", "On iPad, Coast uses the whole screen: a slim icon bar on the left, and each tab split into panes or columns."],
        blocks: [
          { list: [
            ["左边的图标栏切换账单、资产、数据、FIRE 四页，最下面的「＋」记一笔，点按和长按跟手机上那颗加号一样。", "The icon bar switches between Entries, Assets, Data and FIRE; the + at the bottom adds an entry, with the same tap and long-press as on iPhone."],
            ["账单页：左边是本月预算、财务自由目标、分类构成和快速入口，右边是账单流。点一笔账单，详情弹出来看，不再铺满整屏。", "Entries: this month's budget, freedom goal, category breakdown and shortcuts on the left, your entries on the right. Tap an entry and its details open in a sheet instead of filling the screen."],
            ["资产页：左边是净资产总览和账户列表，点一个账户，右边就是它的详情；没选的时候右边空着。", "Assets: the net-worth overview and account list on the left; tap an account to see its details on the right."],
            ["数据页、FIRE 页：卡片按屏幕宽度排成两列或三列，iPad mini 竖屏两列、横屏三列；数据页的「月 / 年 / 全部」和时段翻页并成一行。", "Data and FIRE: cards flow into two or three columns depending on width — two on an iPad mini in portrait, three in landscape — and Data's Month / Year / All and period controls sit on one line."],
          ] },
          { tip: ["分屏或者把 Coast 拉成窄窗口时，会自动换回手机的单列布局。", "In Split View or a narrow window, Coast switches back to the single-column iPhone layout automatically."] },
          { related: ["sync"] },
        ],
      },
      {
        slug: "currency",
        title: ["多币种与汇率", "Currencies and exchange rates"],
        lead: ["出国、外币账户、海外订阅，都按真实汇率折算，而且算不出来时会告诉你。", "Travel, foreign accounts, overseas subscriptions — all converted at real rates, and you're told when a rate is missing."],
        blocks: [
          { list: [
            ["全部币种都能搜到。设置 → 多币种与汇率里加你的常用币种，选币种时它们排最前面。汇率每天自动更新，也可以手动填。", "Every currency is searchable. Add your frequent ones in Settings → Currencies & Exchange Rates and they appear first in pickers. Rates update daily, or set your own."],
            ["每笔外币账单记下当时的汇率，之后汇率变了，这笔不跟着漂；点账单详情里的汇率可以改成你实际扣的金额。", "Each foreign entry keeps the rate from when it was recorded, so it doesn't drift later; tap the rate in its details to match what you were actually charged."],
            ["新加的币种还没拉到汇率时，它的账单先不计入合计。首页、数据、FIRE、预算、资产页会写明缺哪几种币、几笔没算进去，点一下就能补。", "Until a new currency has a rate, its entries are left out of totals. Home, Data, FIRE, Budget and Assets say which currencies and how many entries are missing, with one tap to fix it."],
            ["跨币种转账（比如人民币转进美元账户）：记账面板的转入卡下面有「实际到账」，填银行实际到的数。以后汇率怎么变，转入账户的历史余额都不跟着漂，跟银行流水对得上；不填就按当时的汇率算好记下来。在美元账户里看这笔转账，金额写的是到账的美元，小字是转出的人民币。", "Cross-currency transfers (say CNY into a USD account): under the incoming card in the entry panel, fill in Actually received with what the bank shows. That account's history then never drifts with exchange rates and matches your statement; leave it blank and the rate at the time is used and saved. Seen from the USD account, the transfer shows the dollars received, with the CNY sent underneath."],
            ["预算也可以用外币设：在预算编辑器里选币种，比如每月 10 万日元。存的就是日元，汇率变了预算本身不变，跟支出比较时再按当前汇率折算。", "Budgets can be set in another currency too: pick it in the budget editor — e.g. ¥100,000 JPY a month. The budget stays in yen and is converted at the current rate when compared with spending."],
          ] },
          { tip: ["为什么不先按 1:1 算？因为那个数字看起来正常、没人会怀疑：100 万越南盾会被算成 100 万元。数字可以暂时不全，但不能错。", "Why not count it 1:1 meanwhile? Because the number would look normal and nobody would question it — ₫1,000,000 would count as ¥1,000,000. A total can be incomplete for a while; it can't be wrong."] },
        ],
      },
      {
        slug: "personalize",
        title: ["设置与个性化", "Settings and personalization"],
        lead: ["设置找得到，App 也可以长成你喜欢的样子。", "Find any setting fast, and make the app look the way you like."],
        blocks: [
          { list: [
            ["v1.1 可在 App 内调字号，并在主导航设置里调整账单、资产、数据、FIRE 的顺序。账户图标可搜索 App 图标，这些功能免费。", "v1.1 adds in-app text sizing, ordering of Entries / Assets / Data / FIRE in navigation settings, and app-icon search for account icons. These are free."],
            ["FIRE 进度和空状态新增小火人反馈；首次引导展示记账、资产与 FIRE 的关系。老用户升级可看到更新介绍，在设置里也能重看。", "New Flame feedback appears with FIRE progress and empty states. Onboarding connects entries, assets and FIRE; returning users can revisit the update introduction in Settings."],
            ["设置按记账、分类与币种、预算与目标、外观、通用、帮助与反馈、关于分组，还能直接搜索：搜「汇率」「默认账户」「图标」都能直达那一页。", "Settings is grouped into Entries, Categories & Currencies, Budget & Goals, Appearance, General, Help & Feedback and About Coast, and you can search it — try \"exchange rate\", \"default account\" or \"icons\" to jump straight there."],
            ["设置 → 数字与字号：数字有圆润、标准、衬线、等宽、窄体五款字体，金额、统计数字、记账键盘和小组件一起换；App 内的字号也在这里调。", "Settings → Numbers & Text Size: choose from five number fonts — Rounded, Standard, Serif, Monospaced and Condensed — for amounts, statistics, the keypad and widgets. In-app text size is here too."],
            ["设置 → 图标：分类图标的底座可以换成圆形、圆角方形、叶片、水滴或花朵；「我的图标」上传自己的图片，相册里一次最多选 30 张；有整套图标就用「从文件夹导入」，文件名直接当图标名，一次最多 200 张。", "Settings → Icons: give category icons a circle, rounded square, leaf, drop or flower backing; upload your own images under My Icons, up to 30 at a time from Photos — or use Import from Folder for a whole icon set, named after each file, up to 200 at a time."],
            ["设置 → 账单列表显示：分割线、图标大小、图标底色和形状都能调，也可以直接套 5 套预设（简洁、清单、圆形徽章、彩色方块、紧凑）；每行显示时间、账户、分类还是备注也能自己开关。预览钉在页面顶上，改一下马上看到；首页、日历、搜索、账户详情等所有列出账单的地方一起变。", "Settings → Entry List Display: adjust dividers, icon size, icon background and shape, or apply one of 5 presets (Clean, List, Badges, Color Tiles, Compact). You can also choose whether each row shows the time, account, category or note. A pinned preview at the top shows every change right away, and every list of entries — Home, calendar, search, account details — follows the same style."],
            ["App 图标可以换：珊瑚、丁香、极光、线稿；11 月 4 日前买过会员或用兑换码领过会员的老用户，另有专属的「元老」图标。", "Change the app icon: Coral, Lilac, Aurora or Outline. If you bought Pro or redeemed a code before November 4, there's also the exclusive OG icon."],
            ["记账偏好里可以分别设支出、收入的默认账户；切到「收入」时，记账面板会换成收入的那个。", "In Entry Preferences, set separate default accounts for spending and income; switching to Income in the entry panel uses the income one."],
            ["还没决定要不要会员？设置里「用示例数据体验」：演示账本里全部会员功能都打开，并标着「会员」，退出后你的真实数据不受影响。", "Not sure about Pro yet? Settings → Try with sample data: every Pro feature is open in the demo ledger, marked Pro, and your real data isn't touched."],
            ["有问题或想要的功能：设置 → 关于 → 联系我，邮箱、X、小红书都在那里。", "Questions or feature ideas: Settings → About → Get in Touch has email, X and Xiaohongshu."],
          ] },
{"related": ["entry-preferences", "accounting-period"]}],
      },
      {
        slug: "pro",
        title: ["免费与 Pro", "Free and Pro"],
        lead: ["记账、看账、自由倒计时都免费。Pro 解锁的是更深一层的推演和个性化。", "Logging, reviewing and the freedom countdown are free. Pro adds deeper projections and personalization."],
        blocks: [{ fig: F.ProTable },
{"p": ["自定义记账周期属于 Pro：默认每月 1 日免费，Pro 可自选 1—31 日。已经应用的自定义周期在会员到期后保留，也可恢复每月 1 日。", "Custom accounting cycles require Pro: day 1 is free, and Pro allows days 1–31. An applied custom cycle remains after expiry; you can also return to day 1."]},
{"related": ["accounting-period", "budget"]}],
      },
    ],
  },
]

const PAGES = GROUPS.flatMap((g) => g.pages.map((p) => ({ ...p, group: g.id })))
const BY_SLUG = new Map(PAGES.map((p) => [p.slug, p]))
const slugFromHash = () => {
  const h = decodeURIComponent(window.location.hash.slice(1))
  return BY_SLUG.has(h) ? h : "v1-1-1"
}


function GuideSteps({ items }: { items: L[] }) {
  const { lang } = useLang()
  return <ol className="guide-steps">{items.map((item,i) => <li key={i}><span aria-hidden="true">{String(i+1).padStart(2,"0")}</span><p>{item[lang === "zh" ? 0 : 1]}</p></li>)}</ol>
}
function GuideTable({ data }: { data: { headers: L[]; rows: L[][] } }) {
  const { lang } = useLang(); const pick = (item: L) => item[lang === "zh" ? 0 : 1]
  return <div className="guide-table"><table><thead><tr>{data.headers.map((item,i) => <th key={i} scope="col">{pick(item)}</th>)}</tr></thead><tbody>{data.rows.map((row,i) => <tr key={i}>{row.map((item,j) => <td key={j}>{pick(item)}</td>)}</tr>)}</tbody></table></div>
}

function Nav({ current, open, toggle, onPick, query = "" }: { current: string; open: Set<string>; toggle: (id: string) => void; onPick?: () => void; query?: string }) {
  const { lang } = useLang()
  const pick = (x: L) => (lang === "zh" ? x[0] : x[1])
  if (query.trim()) {
    const terms = query.trim().toLocaleLowerCase().split(/\s+/)
    const results = PAGES.filter(page => terms.every(term => `${pick(page.title)} ${pick(page.lead)} ${JSON.stringify(page.blocks)}`.toLocaleLowerCase().includes(term))).sort((a,b) => Number(terms.every(term => pick(b.title).toLocaleLowerCase().includes(term))) - Number(terms.every(term => pick(a.title).toLocaleLowerCase().includes(term))))
    return <nav className="manual-search-results" aria-label={lang === "zh" ? "搜索结果" : "Search results"}><p role="status">{lang === "zh" ? `${results.length} 篇内容` : `${results.length} topics`}</p>{results.map(page => <a href={`#${page.slug}`} key={page.slug} aria-current={page.slug === current ? "page" : undefined} onClick={onPick}>{pick(page.title)}<ChevronRight size={14} /></a>)}{results.length === 0 && <p>{lang === "zh" ? "换个词试试，如「预算」「退款」或「同步」。" : "Try a word like budget, refund or sync."}</p>}</nav>
  }
  return (
    <nav className="space-y-1">
      {GROUPS.map((g) => {
        const isOpen = open.has(g.id)
        return (
          <div key={g.id}>
            <button onClick={() => toggle(g.id)} className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm font-semibold hover:bg-muted/60" aria-expanded={isOpen}>
              <span>{pick(g.title)}<span className="ml-1.5 text-xs font-normal text-muted-foreground">{g.pages.length}</span></span>
              <ChevronDown className={`size-4 text-muted-foreground transition-transform ${isOpen ? "" : "-rotate-90"}`} />
            </button>
            {isOpen && (
              <ul className="mb-2 ml-2 border-l border-border pl-2">
                {g.pages.map((p) => {
                  const active = p.slug === current
                  return (
                    <li key={p.slug}>
                      <a href={`#${p.slug}`} onClick={onPick}
                        aria-current={active ? "page" : undefined} className={`block rounded-md px-2.5 py-1.5 text-[14px] leading-snug ${active ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"}`}>
                        {pick(p.title)}
                        {p.isNew && <span className="ml-1.5 rounded-full bg-primary px-1.5 py-px align-middle text-[10px] font-semibold text-primary-foreground">New</span>}
                      </a>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )
      })}
    </nav>
  )
}

function ManualSearch({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { t } = useLang()
  return <label className="manual-search"><Search size={16} aria-hidden="true" /><input type="search" aria-label={t("搜索手册", "Search the manual")} placeholder={t("搜索功能或用法", "Search features or usage")} value={value} onChange={event => onChange(event.target.value)} /></label>
}

export default function Guide() {
  const { t, lang } = useLang()
  const pick = (x: L) => (lang === "zh" ? x[0] : x[1])
  const [slug, setSlug] = useState(slugFromHash)
  const page = BY_SLUG.get(slug)!
  const idx = PAGES.findIndex((p) => p.slug === slug)
  const [open, setOpen] = useState<Set<string>>(() => new Set([page.group]))
  const [sheetOpen, setSheetOpen] = useState(false)
  const [query, setQuery] = useState("")
  const contentsFocus = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const onHash = () => setSlug(slugFromHash())
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])

  // 换篇：回到顶部，并把所在大类展开（从上一篇 / 下一篇、相关概念跳进一个收起的大类时）
  useEffect(() => {
    window.scrollTo({ top: 0 })
    setOpen((s) => (s.has(page.group) ? s : new Set([...s, page.group])))
  }, [slug, page.group])

  const toggle = (id: string) => setOpen((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })
  const groupTitle = useMemo(() => GROUPS.find((g) => g.id === page.group)!.title, [page.group])
  const prev = PAGES[idx - 1], next = PAGES[idx + 1]
  const link = (s: string) => BY_SLUG.get(s)

  const renderBlock = (b: Block, j: number) => {
    if ("steps" in b) return <GuideSteps key={j} items={b.steps} />
    if ("table" in b) return <GuideTable key={j} data={b.table} />
    if ("p" in b) return <p key={j} className="leading-relaxed text-muted-foreground">{pick(b.p)}</p>
    if ("tip" in b) return (
      <div key={j} className="rounded-xl bg-primary/8 px-4 py-3 text-[15px] leading-relaxed">
        <span className="mr-2 font-medium text-primary">{t("试试", "Try it")}</span>
        <span className="text-foreground/80">{pick(b.tip)}</span>
      </div>
    )
    if ("def" in b) return (
      <div key={j} className="border-l-2 border-primary pl-4">
        <div className="text-xs font-bold uppercase tracking-[.1em] text-primary">{t("一句话", "In one line")}</div>
        <p className="mt-1.5 text-[17px] leading-relaxed">{pick(b.def)}</p>
      </div>
    )
    if ("formula" in b) return (
      <div key={j} className="rounded-xl border border-dashed border-border px-4 py-3">
        <div className="text-xs text-muted-foreground">{t("怎么算", "How it's calculated")}</div>
        <div className="num mt-1 text-[15px]">{pick(b.formula)}</div>
      </div>
    )
    if ("where" in b) return (
      <div key={j} className="rounded-xl bg-muted/50 p-4">
        <div className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[.1em] text-muted-foreground"><MapPin className="size-3.5" />{t("在 App 里哪里看", "Where to find it in the app")}</div>
        <ul className="space-y-2.5">
          {b.where.map(([loc, what], k) => (
            <li key={k} className="grid gap-0.5 text-sm sm:grid-cols-[minmax(0,210px)_1fr] sm:gap-4">
              <span className="font-medium">{pick(loc)}</span>
              <span className="text-muted-foreground">{pick(what)}</span>
            </li>
          ))}
        </ul>
      </div>
    )
    if ("related" in b) return (
      <div key={j}>
        <div className="mb-2 text-xs text-muted-foreground">{t("相关", "Related")}</div>
        <div className="flex flex-wrap gap-2">
          {b.related.map((s) => link(s) && (
            <a key={s} href={`#${s}`} className="rounded-full border border-border px-3 py-1 text-[13px] hover:border-primary/40 hover:text-primary">{pick(link(s)!.title)} →</a>
          ))}
        </div>
      </div>
    )
    if ("index" in b) {
      const concepts = PAGES.filter((p) => p.short)
      return (
        <div key={j} className="divide-y divide-border rounded-2xl border border-border">
          {concepts.map((c) => (
            <a key={c.slug} href={`#${c.slug}`} className="group grid gap-1 px-4 py-3 hover:bg-muted/40 sm:grid-cols-[150px_1fr] sm:gap-4">
              <span className="font-medium group-hover:text-primary">{pick(c.title)}</span>
              <span className="text-sm">
                <span className="text-muted-foreground">{pick(c.short!)}</span>
                <span className="mt-1 flex items-center gap-1 text-[12px] text-primary/80"><MapPin className="size-3" />{pick(c.loc!)}</span>
              </span>
            </a>
          ))}
        </div>
      )
    }
    if ("cardmap" in b) return (
      <ol key={j} className="space-y-2">
        {b.cardmap.map(([name, q, s], k) => (
          <li key={s + k}>
            <a href={`#${s}`} className="group flex items-center gap-3 rounded-xl border border-border px-4 py-3 hover:border-primary/40">
              <span className="num grid size-7 shrink-0 place-items-center rounded-full bg-muted text-[12px]">{k + 1}</span>
              <span className="min-w-0 flex-1"><span className="block font-medium group-hover:text-primary">{pick(name)}</span><span className="block text-[13px] text-muted-foreground">{pick(q)}</span></span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
            </a>
          </li>
        ))}
      </ol>
    )
    if ("list" in b) return (
      <ul key={j} className="space-y-2">
        {b.list.map((it, k) => (
          <li key={k} className="flex gap-3 leading-relaxed text-muted-foreground">
            <span className="mt-[11px] size-1.5 shrink-0 rounded-full bg-primary/50" />
            <span>{pick(it)}</span>
          </li>
        ))}
      </ul>
    )
    if ("img" in b) return (
      <figure key={j} className="py-2">
        <Device src={screen(b.img, lang)} alt={pick(b.cap)} width={230} />
        <figcaption className="mt-3 text-center text-[13px] text-muted-foreground">{pick(b.cap)}</figcaption>
      </figure>
    )
    const Fig = b.fig
    return <Fig key={j} />
  }

  return (
    <>
      <Header />
      <main className="manual-page editorial-page">
        <header className="editorial-masthead"><h1>{t("使用手册", "Manual")}</h1><p>{t("从记一笔到账户与自由目标，找到你要的用法。", "Find your way from the first entry to accounts and financial freedom.")}</p></header>
        <div className="manual-layout">
          <aside className="manual-sidebar hidden md:block">
            <div className="manual-sidebar-inner">
              <ManualSearch value={query} onChange={setQuery} />
              <Nav current={slug} open={open} toggle={toggle} query={query} onPick={() => setQuery("")} />
            </div>
          </aside>

          <article className="manual-article" id="manual-reading">
            {/* 手机：目录按钮吸在顶栏下面（顶栏 fixed top-3 h-14，底边在 68px），往下读也随时能换篇 */}
            <div className="sticky top-[76px] z-10 -mx-6 mb-6 bg-background/85 px-6 py-2 backdrop-blur md:hidden">
              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger render={<Button variant="outline" size="sm" className="w-full justify-start gap-2 bg-card" />}>
                  <ListTree className="size-4 shrink-0" />
                  <span className="shrink-0">{t("目录", "Contents")}</span>
                  <span className="truncate text-muted-foreground">· {pick(page.title)}</span>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 overflow-y-auto" initialFocus={contentsFocus}>
                  <SheetHeader><SheetTitle className="font-heading" ref={contentsFocus} tabIndex={-1}>{t("使用手册", "Manual")}</SheetTitle></SheetHeader>
                  <div className="px-3 pb-6"><ManualSearch value={query} onChange={setQuery} /><Nav current={slug} open={open} toggle={toggle} query={query} onPick={() => { setSheetOpen(false); setQuery("") }} /></div>
                </SheetContent>
              </Sheet>
            </div>

            <div className="font-sans text-xs font-bold uppercase tracking-[.12em] text-primary">{pick(groupTitle)}</div>
            <h2 className="manual-title">{pick(page.title)}{page.isNew && <span className="ml-3 rounded-full bg-primary px-2.5 py-1 align-middle text-xs font-semibold text-primary-foreground">New</span>}</h2>
            <p className="manual-lead">{pick(page.lead)}</p>

            <div className="manual-body">{page.blocks.map(renderBlock)}</div>

            <div className="manual-pagination">
              {prev ? (
                <a href={`#${prev.slug}`} className="manual-page-link group">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground"><ChevronLeft className="size-3.5" />{t("上一篇", "Previous")}</div>
                  <div className="mt-1 font-medium group-hover:text-primary">{pick(prev.title)}</div>
                </a>
              ) : <span />}
              {next && (
                <a href={`#${next.slug}`} className="manual-page-link group text-right">
                  <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground">{t("下一篇", "Next")}<ChevronRight className="size-3.5" /></div>
                  <div className="mt-1 font-medium group-hover:text-primary">{pick(next.title)}</div>
                </a>
              )}
            </div>

            <p className="mt-10 text-sm leading-relaxed text-muted-foreground">
              {t("还有想不明白的地方，或者有一个「我天天遇到、你可能没想到」的记账场景，直接写信：", "Stuck, or have a situation you run into every day that we may not have thought of? Write to us: ")}
              <a href={`mailto:${MAIL}`} className="text-primary hover:underline">{MAIL}</a>
            </p>
          </article>
        </div>
      </main>
      <Footer />
    </>
  )
}

/** The same manual content, read inside a dialog without changing the page URL. */
export function EmbeddedGuide({ slug }: { slug: string }) {
  const { lang, t } = useLang()
  const [current, setCurrent] = useState(slug)
  const root = useRef<HTMLElement>(null)
  useEffect(() => { root.current?.closest(".experience-body")?.scrollTo({ top: 0, behavior: "instant" }) }, [current])
  const page = BY_SLUG.get(current) ?? BY_SLUG.get(slug)!
  const pick = (value: L) => value[lang === "zh" ? 0 : 1]
  const navigate = (next: string) => { if (BY_SLUG.has(next)) setCurrent(next) }
  return <article className="embedded-guide" ref={root}>
    {current !== slug && <div className="embedded-guide-heading"><button type="button" onClick={() => setCurrent(slug)}><ChevronLeft size={15} />{t("返回本页", "Back to this topic")}</button><h3>{pick(page.title)}</h3></div>}
    <p className="embedded-guide-lead">{pick(page.lead)}</p>
    {page.blocks.map((block, i) => {
      if ("steps" in block) return <GuideSteps key={i} items={block.steps} />
      if ("table" in block) return <GuideTable key={i} data={block.table} />
      if ("p" in block) return <p key={i}>{pick(block.p)}</p>
      if ("tip" in block) return <aside key={i}>{pick(block.tip)}</aside>
      if ("def" in block) return <blockquote key={i}>{pick(block.def)}</blockquote>
      if ("formula" in block) return <div className="embedded-guide-formula" key={i}>{pick(block.formula)}</div>
      if ("fig" in block) { const Figure = block.fig; return <Figure key={i} /> }
      if ("list" in block) return <ul key={i}>{block.list.map((item,j) => <li key={j}>{pick(item)}</li>)}</ul>
      if ("img" in block) return <figure key={i}><Device src={screen(block.img,lang)} alt={pick(block.cap)} width={210} /><figcaption>{pick(block.cap)}</figcaption></figure>
      if ("where" in block) return <section className="embedded-guide-where" key={i}><h4>{t("在 App 中", "In the app")}</h4><dl>{block.where.map(([location,action],j) => <div key={j}><dt>{pick(location)}</dt><dd>{pick(action)}</dd></div>)}</dl></section>
      if ("related" in block) return <nav className="embedded-guide-related" aria-label={t("相关内容", "Related topics")} key={i}>{block.related.map(next => BY_SLUG.has(next) && <button type="button" key={next} onClick={() => navigate(next)}>{pick(BY_SLUG.get(next)!.title)}<ChevronRight size={14} /></button>)}</nav>
      if ("cardmap" in block) return <div className="embedded-guide-related" key={i}>{block.cardmap.map(([name,question,next]) => <button type="button" key={next} onClick={() => navigate(next)}><span>{pick(name)} · {pick(question)}</span><ChevronRight size={14} /></button>)}</div>
      if ("index" in block) return <div className="embedded-guide-related" key={i}>{PAGES.filter(item => item.short).map(item => <button type="button" key={item.slug} onClick={() => navigate(item.slug)}>{pick(item.title)}<ChevronRight size={14} /></button>)}</div>
      return null
    })}
  </article>
}

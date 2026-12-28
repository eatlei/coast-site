import * as React from "react"
import { ArrowUpRight, Check, ChevronDown, Copy, Mail } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { H2, Lead, Section, Tag } from "@/components/site/Blocks"
import { BASE, MAIL, X_HANDLE, X_URL, XHS_ID, XHS_NAME, useLang } from "@/lib/i18n"

// 首页里的「常见问题」「联系我」两段，同时也是 faq.html / contact.html 两个独立页的正文：
// 顶部导航点过去是单独一页，首页往下读还是能看到——同一份，不写两遍
/* ---------- FAQ ---------- */
const FAQ: [string, string, string, string][] = [
  [
    "最近几版更新了什么？",
    "1.1.4 把预算改成「先定总额，再分到各类」，设一次以后每期都有效；账单列表的分割线、图标大小和底色可以自己调，App 图标也有了名字。1.1.3 主打投资持仓：一个投资账户放多只股票或基金，逐笔记买卖、分红、送转，有代码的每天自动查一次现价，还能和券商对账（Pro）。1.1.2 给 FIRE 页加了互动介绍，截图记账和入账确认更快。逐条说明见更新日志。",
    "What changed in recent versions?",
    "1.1.4 turns budgets into a total that you split across categories, and a budget you set carries on to every period after it. You can style the entry list's dividers, icon size and background, and app icons now have names. 1.1.3 adds investment holdings: several stocks or funds per account, trade-by-trade buys, sells, dividends and share changes, a daily price refresh for holdings with a symbol, and reconciliation with your broker (Pro). 1.1.2 adds an interactive FIRE introduction and faster screenshot capture and entry confirmation. See the changelog for details."
  ],
  [
    "免费版能用多久？哪些要 Pro？",
    "免费版没有使用期限，记账、账户、标签、模板、AA、退款、报销、总预算、导入导出、iCloud 同步、资产晴雨表和小组件都能用。FI 进度与中性倒计时免费，试算滑杆、三档区间、场景比较、Coast / Barista FIRE、高级 FI 参数、投资分析、自定义一级分类、自定义记账起始日和其他进阶功能属于 Pro。月报免费版是一句话摘要；分类预算和完整月报属于 Pro。符合历史免费权益的用户以 App 内保留权益为准。",
    "How long does Free last, and what needs Pro?",
    "Free has no time limit: entries, accounts, tags, templates, splits, refunds, claims, total budgets, import / export, iCloud sync, asset weather and widgets are included. FI progress and the neutral countdown are free. What-If sliders, forecast ranges, scenario comparisons, Coast / Barista FIRE, advanced FI settings, investment analysis, custom top-level categories, a custom accounting start day and other advanced features require Pro. Free reviews have a one-line summary; category budgets and full reviews require Pro. Eligible legacy access is retained as shown in the app."
  ],
  [
    "消费模拟器是不是都收费？",
    "不是。输入一次性消费或每月支出，查看自由日会推迟多久、要工作多久，这些免费。完整的预算、储蓄率和资产影响分析，冷静期，以及「忍住了 / 入手了」清单属于 Pro。「记账时看工时」也是 Pro；时薪看板和账单详情里的工时免费。",
    "Is the spending simulator entirely Pro?",
    "No. Enter a one-off or monthly expense and see its freedom-date impact and work hours for free. Full budget, savings-rate and asset-impact analysis, the cooling-off period and Skipped / Bought lists require Pro. Hours while adding an entry is also Pro; the hourly-rate dashboard and hours on entry details are free."
  ],
  [
    "资产晴雨表为什么显示待评估？",
    "五项指标分别看应急金、负债率、月供比、储蓄率和投资占比。缺少所需账单、还款计划、汇率或有效分母时，会显示待评估，而不是假设晴天。点开指标可看计算依据与缺失信息。投资占比只描述配置，不代表稳定被动收入，也不保证投资回报。晴雨表及天气样式切换免费。",
    "Why does asset weather say Unrated?",
    "The five metrics cover runway, debt ratio, debt payments, savings rate and invested share. A metric is unrated when required entries, repayment schedules, exchange rates or a valid denominator are missing. Open it for the calculation and missing inputs. Invested share describes allocation; it does not equal stable passive income or guarantee returns. Asset weather and its style choices are free."
  ],
  [
    "账户分组、信用卡功能和投资持仓怎么收费？",
    "账户的 FI 分组 / 我的分组、账单 / 概览 / 备注、每月进出、余额走势、校准，以及信用卡额度、账单日、还款日都免费。投资持仓（逐笔记买卖、按代码查价、本金与收益、和券商对账）需要 Pro。有代码的持仓每天第一次打开 App 时自动查一次现价，可在「更新价格」页关掉；Coast 不连接券商账户，持仓要自己记。",
    "Are account groups, credit-card tools and holdings free?",
    "Account FI / custom groups, Entries / Overview / Notes, monthly flows, balance history, reconciliation, and credit limits / statement / due dates are free. Holdings (trade-by-trade records, symbol price lookup, contributions and returns, broker reconciliation) require Pro. Holdings with a symbol get a fresh price once a day when you first open the app; you can turn this off on the Update Price page. Coast does not connect to brokerage accounts, so you record holdings yourself."
  ],
  [
    "自定义分类会改变 FIRE 的算法吗？",
    "FI 分类免费。Pro 可以建立自己的一级分类并把二级分类归进去，让记账和数据页按自己的分法显示。每个分类的 FI 角色仍决定它怎样计入支出、储蓄和 FIRE；显示分组不是新的计算口径。账户的「我的分组」是免费功能，与 Pro 的自定义一级分类分开。",
    "Do custom categories change FIRE calculations?",
    "FI categories are free. Pro lets you create top-level categories and assign subcategories for entry and data views. Each category's FI role still determines its treatment in spending, savings and FIRE; display groups do not introduce a new calculation method. Custom account groups are free and are separate from Pro's custom entry categories."
  ],
  [
    "退款和报销为什么在到账日又出现一次？",
    "v1.1 会在钱实际回来的日期显示到账行，账单、日历、搜索和对应账户里都能看到；批量报销可合成一行。这是追踪到账的展示，不是重复登记一笔收入。原账单保留退款 / 报销关系。记账可以不选账户；这种记录不改变任何账户余额。",
    "Why do refunds and reimbursements appear again on the received date?",
    "v1.1 shows a received-payment row on the day the money arrives, in Entries, Calendar, Search and the receiving account. Batch reimbursements may appear as one row. This is a receipt view rather than a duplicate income entry; the original refund / claim link remains. You can log without an account, in which case no account balance changes."
  ],
  [
    "截图和通知记账支持哪些系统？",
    "截图记账在 Coast 支持的系统上可用；通知自动化需要 iOS 27 或以上。快捷指令可以一步步问，也支持转账。识别会保留原币和可识别的优惠；微信支付详情与提现识别有改进，提现要确认转出和转入账户后才保存。验证码、营销信息、未完成付款和仅有余额的页面不会直接当成已付款记账；识别失败时仍需手动核对。识别在设备上进行。",
    "Which systems support screenshot and notification capture?",
    "Screenshot capture works on Coast's supported iOS versions; notification automation needs iOS 27 or later. Shortcuts support step-by-step entry and transfers. Recognized currencies and discounts are kept, with improved WeChat payment details and withdrawal handling. Withdrawals require confirmed source and destination accounts. Codes, promotions, unfinished payments and balance-only screens are not treated as completed purchases; check manually when recognition fails. Recognition runs on device."
  ],
  [
    "小组件为什么没有立刻更新？",
    "App 会在数据变动后发布新快照，并处理跨天、跨月的数据变化，但桌面和锁屏小组件的实际刷新时间由系统安排。先打开 App 确认数据和隐私设置；资产晴雨表小组件有中、大尺寸，锁屏可放应急金或记一笔入口。记一笔入口打开记账面板，不会直接写入一笔账。",
    "Why hasn't a widget updated immediately?",
    "The app publishes a new snapshot after data changes and handles day / month changes, but iOS schedules the actual Home and Lock Screen refresh. Open Coast to confirm its data and privacy settings first. Asset weather has medium and large Home Screen widgets; Lock Screen choices include runway and quick entry. Quick entry opens the entry panel; it does not save an entry automatically."
  ],
  [
    "我的数据存在哪里？需要联网吗？",
    "账本保存在设备和你选择开启的 iCloud 私有数据库里，开发者不接收你的账单。公开汇率、投资行情（每天自动一次，只发代码）、搜索账户 App 图标和购买验证等功能会联网；购买服务涉及匿名购买信息，详情见隐私政策。截图和通知在手机上识别。1.2.0 起可选的 Coast AI 要你同意才启用，启用后会把问题、相关账目和没认准的截图文字发给 DeepSeek 处理，截图原图不上传。",
    "Where is my data stored, and does Coast use the network?",
    "Your ledger is stored on your device and, when enabled, in your private iCloud database; the developer does not receive your entries. Public rates, investment prices (once a day automatically, symbols only), account app-icon searches and purchase validation use the network. Purchase services involve anonymous purchase information, described in the Privacy Policy. Screenshots and notifications are read on your device. Coast AI, optional from version 1.2.0, stays off until you agree; once on, it sends your questions, the related ledger data and unclear screenshot text to DeepSeek, never the screenshots themselves."
  ],
  [
    "如何在多台设备间同步？",
    "在 iPhone、iPad、Mac 登录同一个 Apple 账户并开启 Coast 的 iCloud 同步。同步受网络、系统后台调度和 iCloud 状态影响；可在设置 → iCloud 同步详情查看状态和实时推送，不承诺每次都在几秒内完成。",
    "How do I sync across devices?",
    "Use the same Apple account on iPhone, iPad and Mac and enable iCloud sync in Coast. Timing depends on the network, background scheduling and iCloud state. Settings → iCloud Sync Details shows status and Live Push; a fixed delivery time is not guaranteed."
  ],
  [
    "能导入以前的账单吗？",
    "可以。支持 CSV / XLSX，自动识别 UTF-8 和 GB18030；支持的记账和支付平台导出格式可直接导入。其他格式可按导入页的模板与提示词转换；PDF 或截图不直接作为账单表格导入。导入前核对净资产和账户余额，导入批次可撤销。",
    "Can I import my old records?",
    "Yes. CSV / XLSX supports automatic UTF-8 and GB18030 detection; supported budgeting and payment-platform exports import directly. Use the import template and prompt to convert other formats. PDFs and screenshots are not imported directly as entry tables. Reconcile net worth and account balances before import; an import batch can be undone."
  ],
  [
    "会员是订阅吗？",
    "可以包年，也可以一次买断永久版，永久版不转订阅。美元参考价为包年 $4.99、永久 $9.99；符合条件的包年用户可试用 7 天。地区价格、优惠和试用资格以 App Store 购买页为准。订阅在取消前会自动续费，可在 App Store 账户设置管理。",
    "Is Pro a subscription?",
    "Choose a yearly subscription or a one-time Lifetime purchase; Lifetime never converts to a subscription. USD reference prices are $4.99 yearly and $9.99 Lifetime, with a 7-day yearly trial for eligible users. Regional prices, offers and trial eligibility are shown on the App Store purchase sheet. Subscriptions renew until cancelled and can be managed in your App Store account settings."
  ],
  [
    "如何恢复购买？续费失败会怎样？",
    "使用购买时的 Apple 账户，在 Coast 会员页点「恢复购买」。若续费扣款失败，请在 App Store 更新支付方式；是否仍有会员权益取决于 Apple 返回的有效订阅与宽限期状态，不能保证一直可用。恢复不了时，可附上购买状态和问题描述联系支持。",
    "How do I restore purchases, and what if renewal fails?",
    "Use the Apple account that made the purchase and tap Restore Purchases on the Coast Pro page. Update your payment method in App Store if renewal fails. Continued Pro access depends on the valid subscription or grace-period state returned by Apple and is not guaranteed indefinitely. If restoration fails, contact support with your purchase status and a description of the problem."
  ]
]
export function Faq({ compact = false }: { compact?: boolean }) {
  const { t, lang } = useLang()
  const [showAll, setShowAll] = React.useState(!compact)
  const items = showAll ? FAQ : FAQ.slice(0, 6)
  const hiddenCount = FAQ.length - items.length

  return (
    <Section id="faq">
      <div className="mx-auto grid w-full max-w-[1160px] gap-10 md:grid-cols-[minmax(0,4.6fr)_minmax(0,7.4fr)] md:gap-16">
        <div className="md:sticky md:top-28 md:self-start">
          <Tag>FAQ</Tag>
          <H2>{t("常见问题", "Frequently asked questions")}</H2>
          <Lead>
            {t(
              "关于版本更新、免费与 Pro 边界、数据同步和导入方式，你想了解的都在这里。",
              "Answers on recent updates, Free vs Pro, iCloud sync, privacy and importing your old ledger."
            )}
          </Lead>
          <div className="mt-7 flex flex-col items-start gap-3">
            <a href={`${BASE}guide.html?lang=${lang}#pro`} className="story-link">
              {t("查看完整免费 / Pro 对比", "Full Free vs Pro comparison")}
              <span aria-hidden="true">→</span>
            </a>
            <a href={`mailto:${MAIL}`} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              {t("没找到答案？直接写信给我 →", "Still have questions? Email me →")}
            </a>
          </div>
        </div>

        <div>
          <Accordion className="flex flex-col gap-3">
            {items.map((q, i) => (
              <AccordionItem
                key={i}
                value={String(i)}
                className="rounded-2xl border border-border/80 bg-card px-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors data-open:border-primary/30"
              >
                <AccordionTrigger className="py-4.5 text-[15px] font-semibold tracking-[-0.01em] hover:no-underline">
                  {lang === "zh" ? q[0] : q[2]}
                </AccordionTrigger>
                <AccordionContent className="max-w-[640px] pb-4 text-[14.5px] leading-[1.78] text-muted-foreground">
                  {lang === "zh" ? q[1] : q[3]}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {compact && hiddenCount > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-medium text-foreground shadow-xs transition-colors hover:border-primary/35 hover:text-primary"
              >
                {t(`展开其余 ${hiddenCount} 个问题`, `Show ${hiddenCount} more questions`)}
                <ChevronDown className="size-4" aria-hidden="true" />
              </button>
              <a href={`${BASE}faq.html`} className="text-xs font-medium text-muted-foreground transition-colors hover:text-primary">
                {t("在新页面查看全部 FAQ →", "Open full FAQ page →")}
              </a>
            </div>
          )}
        </div>
      </div>
    </Section>
  )
}

/* ---------- 联系我 ---------- */
export function Contact() {
  const { t } = useLang()
  const [copied, setCopied] = React.useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(XHS_ID); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* 剪贴板不可用时就让用户看着号手动输 */ }
  }
  const card = "group flex flex-row items-center gap-4 rounded-[20px] border border-border/80 bg-card p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-20px_rgba(15,23,42,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-[0_16px_40px_-20px_rgba(15,23,42,0.2)] sm:flex-col sm:items-stretch sm:gap-0 sm:rounded-[22px] sm:p-6"
  return (
    <Section id="contact">
      <div className="mx-auto grid w-full max-w-[1160px] gap-8 md:grid-cols-[minmax(0,4.6fr)_minmax(0,7.4fr)] md:gap-16">
        <div>
          <Tag>{t("联系作者", "Contact")}</Tag>
          <H2>{t("随时来找我聊聊。", "Get in touch.")}</H2>
          <Lead>
            {t(
              "Coast 是我一个人独立设计与开发的。用着哪里不顺手、想要什么功能，或者只是想聊聊记账和 FIRE，都欢迎直接联系我。",
              "Coast is designed and built independently by one person. If something feels off, you want a feature, or you just want to talk budgeting and FIRE, I'd love to hear from you."
            )}
          </Lead>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
          <a href={X_URL} rel="noopener" target="_blank" className={card}>
            <div className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-foreground/[0.06] text-[17px] font-semibold text-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
              𝕏
            </div>
            <div className="min-w-0 flex-1 sm:mt-5">
              <div className="text-xs font-medium text-muted-foreground">X (Twitter)</div>
              <div className="mt-0.5 truncate text-[15px] font-semibold tracking-tight sm:mt-1">@{X_HANDLE}</div>
            </div>
            <div className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary sm:mt-auto sm:pt-6">
              {t("去关注", "Follow")}
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </a>

          <button type="button" onClick={copy} className={`${card} cursor-pointer text-left`}>
            <div className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-[#ff2442]/10 text-[11px] font-bold tracking-tight text-[#e11d48] transition-colors group-hover:bg-[#ff2442] group-hover:text-white">
              {t("小红书", "RED")}
            </div>
            <div className="min-w-0 flex-1 sm:mt-5">
              <div className="text-xs font-medium text-muted-foreground">{t("小红书", "Xiaohongshu")}</div>
              <div className="mt-0.5 truncate text-[15px] font-semibold tracking-tight sm:mt-1">@{XHS_NAME}</div>
              <div className="num mt-0.5 text-[11.5px] text-muted-foreground sm:mt-1">{t("小红书号", "ID")} {XHS_ID}</div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary sm:mt-auto sm:pt-6">
              {copied ? (
                <>
                  <Check className="size-4 text-success" />
                  <span className="text-success">{t("已复制", "Copied")}</span>
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  {t("复制", "Copy")}
                  <span className="hidden sm:inline">{t("小红书号", " ID")}</span>
                </>
              )}
            </div>
          </button>

          <a href={`mailto:${MAIL}`} className={card}>
            <div className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
              <Mail className="size-5" />
            </div>
            <div className="min-w-0 flex-1 sm:mt-5">
              <div className="text-xs font-medium text-muted-foreground">Email</div>
              <div className="mt-0.5 truncate text-[15px] font-semibold tracking-tight sm:mt-1 sm:break-all sm:whitespace-normal">{MAIL}</div>
            </div>
            <div className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary sm:mt-auto sm:pt-6">
              {t("写信", "Email")}
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </a>
        </div>
      </div>
    </Section>
  )
}

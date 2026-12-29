import * as React from "react"
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  Cloud,
  Minus,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Star,
  Upload,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { BookletExperience } from "@/components/site/BookletExperience"
import { CoastExplainer } from "@/components/site/CoastExplainer"
import { ConventionalSketch } from "@/components/site/ConventionalSketch"
import { Contact, Faq } from "@/components/site/FaqContact"
import { NumberInput } from "@/components/site/NumberInput"
import { AppIcon, Device, DownloadButton, Footer, Header } from "@/components/site/Shell"
import { Section, Tag } from "@/components/site/Blocks"
import { COMPARISON } from "@/content/product"
import { APP_STORE_RATING, APP_STORE_RATING_SOURCE, APP_STORE_REVIEWS, APP_STORE_REVIEW_SOURCE } from "@/content/reviews"
import { APP_STORE, BASE, screen, useLang } from "@/lib/i18n"

/* ---------- 财务模型：和 App 内 MetricsEngine.forecast 同一套逐月迭代 ---------- */
function monthsToFI(n0: number, s: number, annual: number, fi: number): number | null {
  if (n0 >= fi) return 0
  const m = annual / 12
  if (!(s > 0 || (n0 > 0 && m > 0))) return null
  let n = n0
  for (let t = 0; t < 1200; t++) {
    n = n * (1 + m) + s
    if (n >= fi) return t + 1
  }
  return null
}

function buildCurve(n0: number, s: number, annual: number, months: number): number[] {
  const m = annual / 12
  const pts: number[] = [n0]
  let n = n0
  for (let t = 1; t <= months; t++) {
    n = Math.max(0, n * (1 + m) + s)
    pts.push(n)
  }
  return pts
}

/* ---------- 1. 首屏：版本徽章 + 展示标题 + 三机旗舰台 ---------- */
function Hero() {
  const { t, lang } = useLang()
  return (
    <section className="home-hero">
      <div className="hero-inner">
        <div className="hero-copy">
          <a href={`${BASE}changelog.html`} className="hero-release-pill">
            <span className="hero-release-dot" aria-hidden="true" />
            <span>{t("v1.1.9 · 小组件重新设计，数字字体随你选", "v1.1.9 · Redesigned widgets & new number fonts")}</span>
            <ChevronRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
          </a>

          <h1 className="hero-h1">
            {lang === "zh" ? (
              <>
                记下今天，
                <br />
                <span className="hero-h1-accent">看见自由的那一天。</span>
              </>
            ) : (
              <>
                Track today.
                <br />
                <span className="hero-h1-accent">See your freedom day.</span>
              </>
            )}
          </h1>

          <p className="hero-sub">
            {t(
              "为 iPhone、iPad 与 Mac 打造的原生记账与 FIRE 工具。把日常收支、净资产与预算连在一起，实时算清距离财务自由还有多久。",
              "A native budget and FIRE app for iPhone, iPad and Mac. Connect daily spending, net worth and budgets to see how far you are from financial freedom."
            )}
          </p>

          <div className="hero-actions">
            <DownloadButton size="lg" full />
            <a href="#calculator" className="hero-secondary-btn">
              <SlidersHorizontal className="size-4 text-primary" aria-hidden="true" />
              {t("在线试算自由日", "Try the FIRE calculator")}
            </a>
          </div>

          <div className="hero-trust-strip" aria-label={t("产品亮点摘要", "Product highlights")}>
            <a href="#reviews" className="hero-trust-item transition-colors hover:text-foreground">
              <Star className="hero-trust-star size-3.5" fill="currentColor" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-foreground">{APP_STORE_RATING.average.toFixed(1)}</strong>{" "}
                {t(`App Store 评分（${APP_STORE_RATING.count}）`, `App Store (${APP_STORE_RATING.count} ratings)`)}
              </span>
            </a>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hero-trust-item">{t("iOS 18+ · 支持 iPad 与 Mac", "iOS 18+ · iPhone, iPad & Mac")}</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hero-trust-item">{t("iCloud 私有同步 · 无需注册", "Private iCloud sync · No account needed")}</span>
          </div>
        </div>

        <div className="hero-stage-shell">
          <div className="hero-stage" aria-label={t("Coast 的日常账单、自由倒计时与资产全景界面", "Coast ledger, freedom countdown and net-worth overview screens")}>
            <div className="hero-trio">
              <div className="hero-phone-wrap hero-phone-left">
                <Device src={screen("ledger", lang)} alt={t("Coast 日常账单界面", "Coast everyday ledger screen")} width={236} priority />
              </div>
              <div className="hero-phone-wrap hero-phone-center">
                <Device src={screen("fire", lang)} alt={t("Coast 自由倒计时界面", "Coast freedom countdown screen")} width={272} priority />
              </div>
              <div className="hero-phone-wrap hero-phone-right">
                <Device src={screen("assets", lang)} alt={t("Coast 资产全景与晴雨表界面", "Coast net worth and asset weather screen")} width={236} priority />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- 2. 核心功能：旗舰级非对称 Bento Grid + 4 项精炼能力卡 ---------- */
type FeatureItem = {
  page: number
  img: string
  kicker: [string, string]
  title: [string, string]
  desc: [string, string]
  points: { zh: string[]; en: string[] }
  layout: "split" | "stack"
  span: string
}

const PRIMARY_FEATURES: FeatureItem[] = [
  {
    page: 0,
    img: "fire-pro",
    kicker: ["01 · 自由倒计时", "01 · Freedom countdown"],
    title: ["自由倒计时，打开就看得到。", "See your freedom countdown at a glance."],
    desc: [
      "把你的收支、储蓄率与净资产直接翻译成倒计时。展开试算，拖动收入与支出滑杆，自由日实时重算。",
      "Turn spending, savings rate and net worth into a live countdown. Expand What-If sliders to see how every change moves your freedom date."
    ],
    points: {
      zh: [
        "FI 进度、储蓄率与被动收入覆盖率一屏看清",
        "实时试算滑杆，模拟涨薪、降开销对自由日的影响",
        "Pro 解锁三档达成区间、Coast / Barista FIRE 与场景对比"
      ],
      en: [
        "FI progress, savings rate and passive-income coverage at a glance",
        "Real-time What-If sliders for income and spending changes",
        "Pro unlocks three-scenario ranges, Coast / Barista FIRE and comparisons"
      ]
    },
    layout: "split",
    span: "bento-span-7",
  },
  {
    page: 1,
    img: "ledger",
    kicker: ["02 · 日常记账", "02 · Everyday ledger"],
    title: ["复杂的钱，也记得清清楚楚。", "The messy parts of money, handled cleanly."],
    desc: [
      "AA 分账、报销、分次退款、组合支付、分期与周期账单，全部按净额还原真实开销，不再互相干扰。",
      "Splits, reimbursements, partial refunds, combined payments, installments and recurring bills — all counted at your real net cost."
    ],
    points: {
      zh: [
        "回款在到账日清晰留痕，自动冲减原支出",
        "独立的账单图文笔记，按月 / 季 / 半年 / 年和日历浏览"
      ],
      en: [
        "Received refunds & claims tracked cleanly without inflating income",
        "Bill notes with photos, plus month, quarter, half-year, year and calendar views"
      ]
    },
    layout: "stack",
    span: "bento-span-5",
  },
  {
    page: 2,
    img: "assets",
    kicker: ["03 · 资产全景与晴雨表", "03 · Net worth & weather"],
    title: ["不只记流水，更看清资产结构与健康度。", "Beyond transactions: your full net worth and asset weather."],
    desc: [
      "现金、投资、不动产与负债分开算。个人资产晴雨表从应急金、负债率到储蓄率五维体检，Pro 还可逐笔记投资持仓与每日现价。",
      "Separate cash, investments, property and debt. Personal Asset Weather tracks five health signals; Pro adds trade-by-trade holdings and daily prices."
    ],
    points: {
      zh: [
        "真实余额校准单独留痕，信用卡额度与还款日免费管理",
        "投资账户支持多只股票 / 基金持仓、本金与收益走势（Pro）"
      ],
      en: [
        "Traceable balance reconciliation and free credit-card cycle tracking",
        "Multi-security holdings, contributions and return charts (Pro)"
      ]
    },
    layout: "stack",
    span: "bento-span-5",
  },
  {
    page: 3,
    img: "budget",
    kicker: ["04 · 周期预算与配速", "04 · Period budgets & pace"],
    title: ["周期预算，月中看清节奏。", "Period budgets with live pace."],
    desc: [
      "支持月、季、年预算与结转。参考过去三个已结束周期的真实花销给出建议额度，到期计划自动预留，入账后自动核销。",
      "Monthly, quarterly and yearly limits with carryover. Smart suggestions come from your past three periods, with due plans reserved automatically."
    ],
    points: {
      zh: [
        "每类一根滑杆分配总额，未分配自动归入「其他」，永远对得上",
        "消费节奏曲线直观对比匀速线，提前发现超支趋势（Pro）",
        "总预算免费；分类预算、配速与自定义起始日属于 Pro"
      ],
      en: [
        "Allocate your total with per-category sliders so numbers always add up",
        "Pace chart compares spending against a steady line to catch overspending early (Pro)",
        "Total budget is free; category limits, pace and custom start day require Pro"
      ]
    },
    layout: "split",
    span: "bento-span-7",
  },
]

const SECONDARY_FEATURES = [
  {
    page: 4,
    img: "capture",
    title: ["快捷录入与整理", "Quick Capture & organize"],
    desc: ["截图、付款通知与快捷指令端侧本地识别；模板、周期计划与批量修改，少打字也能记完整。", "On-device screenshot, notification and Shortcuts capture, plus templates, recurring plans and batch editing."],
  },
  {
    page: 5,
    img: "data",
    title: ["数据回顾与复购洞察", "Insights & repeat buys"],
    desc: ["按分类、标签、账户看收支趋势；月度回顾与常买商户看板，从流水里看见自己的习惯。", "Analyze spending by category, tag and account, with monthly reviews and 12-month repeat-buy insights."],
  },
  {
    page: 6,
    img: "currency",
    title: ["多设备同步与多币种", "Sync & multi-currency"],
    desc: ["iCloud 私有库自动同步 iPhone、iPad 与 Mac；每日快照备份，多币种每日汇率自动折算。", "Private iCloud sync across iPhone, iPad and Mac, daily snapshot backups and live multi-currency rates."],
  },
  {
    page: 7,
    img: "appearance",
    title: ["小组件与顺手定制", "Widgets & personalization"],
    desc: ["桌面与锁屏小组件、五款数字字体、自定义字号与主导航顺序、789 / 123 键盘与专属主题图标。", "Home & Lock Screen widgets, five number fonts, custom text size, tab ordering, 789 / 123 keypads, themes and app icons."],
  },
] as const

function FeaturesSection({ onOpenGuide }: { onOpenGuide: (topic: "features" | "difference", page: number, el: HTMLButtonElement) => void }) {
  const { t, lang } = useLang()
  return (
    <Section id="features">
      <div className="coast-container">
        <div className="section-header-center">
          <Tag>{t("核心功能", "Core capabilities")}</Tag>
          <h2>{t("一本账，看清现在与未来。", "One ledger for today and tomorrow.")}</h2>
          <p>
            {t(
              "日常记账够顺手，资产与预算够严谨，所有数字最终都汇向同一个答案：你的自由日。",
              "Effortless daily tracking, rigorous net worth and budgets — every entry flows into one clear answer: your freedom date."
            )}
          </p>
        </div>

        <div className="bento-grid">
          {PRIMARY_FEATURES.map((item) => (
            <div key={item.page} className={`bento-shell ${item.span}`}>
              <article className={`bento-card ${item.layout === "split" ? "bento-card-split" : "bento-card-stack"}`}>
                <div className="bento-copy">
                  <span className="bento-kicker">{t(...item.kicker)}</span>
                  <h3 className="bento-title">{t(...item.title)}</h3>
                  <p className="bento-desc">{t(...item.desc)}</p>
                  <ul className="bento-points">
                    {item.points[lang].map((pt) => (
                      <li key={pt}>
                        <Check className="size-4" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="bento-action"
                    aria-haspopup="dialog"
                    onClick={(e) => onOpenGuide("features", item.page, e.currentTarget)}
                  >
                    {t("查看用法与交互演示", "Explore usage & demo")}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="bento-visual">
                  <Device
                    src={screen(item.img, lang)}
                    alt={t(...item.title)}
                    width={item.layout === "split" ? 248 : 206}
                  />
                </div>
              </article>
            </div>
          ))}
        </div>

        <div className="secondary-bento-grid">
          {SECONDARY_FEATURES.map((item) => (
            <article key={item.page} className="mini-feature-card">
              <div className="mini-feature-preview">
                <Device src={screen(item.img, lang)} alt={t(item.title[0], item.title[1])} width={144} />
              </div>
              <div className="mini-feature-body">
                <h3>{t(item.title[0], item.title[1])}</h3>
                <p>{t(item.desc[0], item.desc[1])}</p>
                <button
                  type="button"
                  className="bento-action"
                  aria-haspopup="dialog"
                  onClick={(e) => onOpenGuide("features", item.page, e.currentTarget)}
                >
                  {t("查看详情", "Learn more")}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </Section>
  )
}

/* ---------- 3. 在线互动试算台：页面内直接拖动体验 Coast 的 FIRE 模型 ---------- */
function FirePlayground() {
  const { t, lang } = useLang()
  const [expense, setExpense] = React.useState(8000)
  const [income, setIncome] = React.useState(20000)
  const [netWorth, setNetWorth] = React.useState(500000)
  const [annual, setAnnual] = React.useState(5)
  const [withdrawal, setWithdrawal] = React.useState(4)

  const fiGoal = (expense * 12) / (withdrawal / 100)
  const monthlySave = income - expense
  const savingsRate = income > 0 ? Math.max(0, Math.round((monthlySave / income) * 100)) : 0
  const months = monthsToFI(netWorth, monthlySave, annual / 100, fiGoal)
  const baseline = monthsToFI(netWorth, income - 8000, annual / 100, (8000 * 12) / (withdrawal / 100))
  const shift = months !== null && baseline !== null ? months - baseline : null

  const money = (n: number) => `¥${Math.round(n).toLocaleString(lang === "zh" ? "zh-CN" : "en-US")}`
  const compactMoney = (n: number) => {
    if (lang === "zh") return n >= 10000 ? `¥${(n / 10000).toFixed(n % 10000 === 0 ? 0 : 1)} 万` : money(n)
    return n >= 1000000 ? `¥${(n / 1000000).toFixed(2)}M` : n >= 1000 ? `¥${Math.round(n / 1000)}k` : money(n)
  }

  // 构建净资产复合增长曲线 SVG
  const horizonMonths = Math.max(60, Math.min(360, (months ?? 180) + 24))
  const curCurve = buildCurve(netWorth, monthlySave, annual / 100, horizonMonths)
  const baseCurve = buildCurve(netWorth, income - 8000, annual / 100, horizonMonths)
  const maxVal = Math.max(fiGoal * 1.12, curCurve[curCurve.length - 1], baseCurve[baseCurve.length - 1], 100000)
  const W = 420
  const H = 128
  const toX = (i: number) => (i / horizonMonths) * W
  const toY = (v: number) => H - 10 - (Math.min(v, maxVal) / maxVal) * (H - 22)
  const toPath = (arr: number[]) =>
    arr
      .filter((_, idx) => idx % 3 === 0 || idx === arr.length - 1)
      .map((v, idx, src) => {
        const realIdx = idx === src.length - 1 ? arr.length - 1 : idx * 3
        return `${idx === 0 ? "M" : "L"}${toX(realIdx).toFixed(1)},${toY(v).toFixed(1)}`
      })
      .join(" ")
  const curPath = toPath(curCurve)
  const basePath = toPath(baseCurve)
  const areaPath = `${curPath} L${W},${H - 10} L0,${H - 10} Z`
  const fiY = toY(fiGoal)
  const reachX = months !== null && months <= horizonMonths ? toX(months) : null

  return (
    <Section id="calculator" className="playground-section">
      <div className="coast-container">
        <div className="section-header-center">
          <Tag>
            <Sparkles className="size-3.5" aria-hidden="true" />
            {t("在线试算", "Live playground")}
          </Tag>
          <h2>{t("动一动滑杆，看自由日怎样变化。", "Move a slider. Watch your freedom day shift.")}</h2>
          <p>
            {t(
              "采用与 Coast App 内一致的逐月复利迭代模型。试着调低一点月支出，感受它带来的双重加速。",
              "Powered by the exact month-by-month compounding model used inside Coast. Lower your monthly spending and see the dual boost."
            )}
          </p>
        </div>

        <div className="playground-shell">
          <div className="playground-card">
            <div className="playground-controls">
              <div className="playground-slider-row">
                <div className="playground-slider-head">
                  <label htmlFor="calc-expense">{t("每月支出", "Monthly spending")}</label>
                  <output>{money(expense)}</output>
                </div>
                <Slider
                  id="calc-expense"
                  aria-label={t("每月支出", "Monthly spending")}
                  value={[expense]}
                  min={3000}
                  max={25000}
                  step={200}
                  onValueChange={(v) => setExpense(Array.isArray(v) ? v[0] : v)}
                />
              </div>

              <div className="playground-slider-row">
                <div className="playground-slider-head">
                  <label htmlFor="calc-income">{t("每月收入", "Monthly income")}</label>
                  <output>{money(income)}</output>
                </div>
                <Slider
                  id="calc-income"
                  aria-label={t("每月收入", "Monthly income")}
                  value={[income]}
                  min={5000}
                  max={60000}
                  step={500}
                  onValueChange={(v) => setIncome(Array.isArray(v) ? v[0] : v)}
                />
              </div>

              <div className="playground-slider-row">
                <div className="playground-slider-head">
                  <span className="font-medium text-foreground">{t("当前净资产（元）", "Current net worth (¥)")}</span>
                  <output>{compactMoney(netWorth)}</output>
                </div>
                <NumberInput
                  aria-label={t("当前净资产", "Current net worth")}
                  value={netWorth}
                  onValueChange={setNetWorth}
                  min={0}
                  max={100000000}
                  className="h-11 rounded-xl px-3.5 text-[15px] font-medium tabular-nums"
                />
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div className="playground-slider-row">
                  <div className="playground-slider-head">
                    <label htmlFor="calc-return">{t("年化收益假设", "Annual return")}</label>
                    <output>{annual}%</output>
                  </div>
                  <Slider
                    id="calc-return"
                    aria-label={t("年化收益假设", "Annual return")}
                    value={[annual]}
                    min={0}
                    max={10}
                    step={0.5}
                    onValueChange={(v) => setAnnual(Array.isArray(v) ? v[0] : v)}
                  />
                </div>
                <div className="playground-slider-row">
                  <div className="playground-slider-head">
                    <label htmlFor="calc-wr">{t("提取率", "Withdrawal rate")}</label>
                    <output>{withdrawal}%</output>
                  </div>
                  <Slider
                    id="calc-wr"
                    aria-label={t("提取率", "Withdrawal rate")}
                    value={[withdrawal]}
                    min={2.5}
                    max={6}
                    step={0.5}
                    onValueChange={(v) => setWithdrawal(Array.isArray(v) ? v[0] : v)}
                  />
                </div>
              </div>

              <p className="text-xs leading-relaxed text-muted-foreground">
                {t(
                  "少花的钱不仅留下来加速复利，也让未来需要覆盖的生活费目标更低。固定参数演示试算，不代表实际投资收益或承诺达成日期。",
                  "Spending less boosts savings while lowering your future target. Fixed-assumption demo only; not a forecast of actual returns."
                )}
              </p>
            </div>

            <div className="playground-output" aria-live="polite">
              <div>
                <div className="playground-countdown-label">{t("距离标准财务自由（Standard FI）", "Time to Standard Financial Independence")}</div>
                <div className="playground-countdown-val">
                  {months === null
                    ? t("暂不可达", "Not yet reachable")
                    : months === 0
                      ? t("已达成目标", "Goal reached")
                      : t(
                          `${Math.floor(months / 12)} 年 ${months % 12} 个月`,
                          `${Math.floor(months / 12)} yrs ${months % 12} mos`
                        )}
                </div>

                {shift !== null && shift !== 0 && (
                  <div className={`playground-delta-pill ${shift < 0 ? "playground-delta-good" : "playground-delta-slow"}`}>
                    {shift < 0
                      ? t(`比月花 ¥8,000 提前 ${Math.abs(shift)} 个月`, `${Math.abs(shift)} months earlier than ¥8,000/mo`)
                      : t(`比月花 ¥8,000 推迟 ${shift} 个月`, `${shift} months later than ¥8,000/mo`)}
                  </div>
                )}

                <div className="playground-metrics">
                  <div className="playground-metric-box">
                    <span>{t("标准 FI 目标", "FI target")}</span>
                    <strong>{compactMoney(fiGoal)}</strong>
                  </div>
                  <div className="playground-metric-box">
                    <span>{t("当前储蓄率", "Savings rate")}</span>
                    <strong>{savingsRate}%</strong>
                  </div>
                  <div className="playground-metric-box">
                    <span>{t("每月净存", "Monthly save")}</span>
                    <strong>{monthlySave >= 0 ? money(monthlySave) : `−${money(Math.abs(monthlySave))}`}</strong>
                  </div>
                </div>
              </div>

              <div className="playground-chart-wrap">
                <div className="mb-2 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>{t("净资产复合增长曲线", "Projected net-worth trajectory")}</span>
                  <span className="num text-primary">{t(`FI 线 ${compactMoney(fiGoal)}`, `FI line ${compactMoney(fiGoal)}`)}</span>
                </div>
                <svg className="playground-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("净资产随时间达到财务自由目标的曲线图", "Net worth growth curve toward financial freedom target")}>
                  <defs>
                    <linearGradient id="coast-curve-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  <line x1="0" y1={fiY} x2={W} y2={fiY} stroke="var(--primary)" strokeOpacity="0.4" strokeDasharray="4 4" strokeWidth="1.2" />
                  <path d={basePath} fill="none" stroke="var(--muted-foreground)" strokeOpacity="0.3" strokeDasharray="3 4" strokeWidth="1.5" />
                  <path d={areaPath} fill="url(#coast-curve-fill)" />
                  <path d={curPath} fill="none" stroke="var(--primary)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  {reachX !== null && (
                    <g>
                      <circle cx={reachX} cy={fiY} r="7" fill="var(--primary)" fillOpacity="0.18" />
                      <circle cx={reachX} cy={fiY} r="3.8" fill="var(--primary)" stroke="var(--card)" strokeWidth="1.8" />
                    </g>
                  )}
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Section>
  )
}

/* ---------- 4. 设计理念：Coast 有何不同（6 项清爽分段对比卡） ---------- */
const DIFFERENCES = [
  {
    chapter: ["自由目标", "Your goal"],
    title: ["算出距离自由还有多久", "Calculate the time to freedom"],
    beforeTitle: ["知道钱花在哪", "Know where the money went"],
    beforeBody: ["账单、分类与图表，回顾已经发生的收支。", "Entries, categories and charts describe spending that has already happened."],
    answer: [
      "把收支、储蓄率和净资产连起来，看距离财务自由还有多久。调整收入与支出，还能试算自由日的变化。",
      "Connect spending, savings rate and net worth to a freedom countdown. Adjust income and spending to see how that date changes."
    ],
    art: "difference-freedom-line.png",
  },
  {
    chapter: ["分类思路", "Categories"],
    title: ["按生活角色分类", "Classify by each expense's role"],
    beforeTitle: ["按消费用途分类", "Group spending by purchase type"],
    beforeBody: ["餐饮、交通、购物，再细分每一种用途。", "Food, transport and shopping, broken down into finer purchase types."],
    answer: [
      "同样是餐饮，吃饭归必要，聚餐归弹性。先看清能调整的开销，再把不同角色带入自由计算。",
      "Meals can be essential while dining out is flexible. See which spending can change, and how each role enters your FI calculation."
    ],
    art: "difference-categories-line.png",
  },
  {
    chapter: ["真实余额", "Real balances"],
    title: ["以真实余额为起点", "Start from a real balance"],
    beforeTitle: ["看账户当前有多少钱", "See the current account balance"],
    beforeBody: ["记录余额，或从已有流水累加。", "Record a balance, or add up the entries you have logged."],
    answer: [
      "核对当下余额，校准差额单独留痕；未来账单不混进当前对账。资产与负债、余额与净资产趋势，都有自己的依据。",
      "Reconcile the balance now and keep adjustments traceable, without mixing future bills into current reconciliation. Account and net-worth trends have a clear basis."
    ],
    art: "difference-balances-line.png",
  },
  {
    chapter: ["净额统计", "Net spending"],
    title: ["回款后，只算实际支出", "Count spending after money returns"],
    beforeTitle: ["分别记录支出与回款", "Record spending and money returned"],
    beforeBody: ["买外套花 599 元，后来收到退款 200 元。", "Spend ¥599 on a coat, then receive ¥200 back."],
    answer: [
      "退款、报销和 AA 按净额计算，转账不当成收入或支出。一次性大额可单独设置统计范围，让日常消费与自由计算更贴近真实生活。",
      "Refunds, reimbursements and splits count at their net amount; transfers are not income or spending. Set the scope of one-off expenses separately for calculations that reflect everyday life."
    ],
    art: "difference-net-spending-line.png",
  },
  {
    chapter: ["消费与时间", "Spending & time"],
    title: ["买之前，看看要工作多久", "See the working time before buying"],
    beforeTitle: ["只看商品的标价", "See the price tag"],
    beforeBody: ["一副耳机 1,200 元，记下支出金额。", "A pair of headphones costs ¥1,200. Record the purchase amount."],
    answer: [
      "工资换算成时薪，每笔消费也能看成工时。消费模拟区分一次买入和每月支出，先看自由日的变化；Pro 再加完整分析、冷静期和忍住了 / 入手了清单。",
      "Translate your recorded pay into an hourly rate and purchases into work hours. Model one-off or recurring purchases and their freedom-date impact; Pro adds full analysis, a cooling-off period and Skipped / Bought lists."
    ],
    art: "difference-hours-line.png",
  },
  {
    chapter: ["人生方案", "Life scenarios"],
    title: ["把不同的生活，放在一起算", "Compare the lives you could choose"],
    beforeTitle: ["回顾已经发生的变化", "Review changes after they happen"],
    beforeBody: ["用过去的收支，了解现在的生活。", "Use past entries to understand your life today."],
    answer: [
      "换城市、涨薪或买房，用具体的收支和资产变化试算。Pro 可保存方案并排比较，也能探索 Coast FIRE、Barista FIRE 与自己的 FI 参数。",
      "Model a move, pay rise or home purchase using actual changes to income, spending and assets. Pro saves scenarios for side-by-side comparison and adds Coast FIRE, Barista FIRE and advanced FI assumptions."
    ],
    art: "difference-scenarios-line.png",
  },
] as const

function PhilosophySection({ onOpenGuide }: { onOpenGuide: (topic: "features" | "difference", page: number, el: HTMLButtonElement) => void }) {
  const { t } = useLang()
  const [idx, setIdx] = React.useState(0)
  const item = DIFFERENCES[idx]

  return (
    <Section id="difference">
      <svg width="0" height="0" className="illustration-filter-defs" aria-hidden="true" focusable="false">
        <defs>
          <filter id="coast-dark-illustration" x="-3%" y="-3%" width="106%" height="106%" colorInterpolationFilters="sRGB">
            <feColorMatrix in="SourceGraphic" type="matrix" values="-0.37 0 0 0 0.45  -0.58 0 0 0 0.68  -0.86 0 0 0 1  0 0 0 1.8 0" result="nightInk" />
            <feMorphology in="nightInk" operator="dilate" radius="0.4" />
          </filter>
        </defs>
      </svg>

      <div className="coast-container">
        <div className="section-header-center">
          <Tag>{t("Coast 有何不同", "What makes Coast different")}</Tag>
          <h2>{t("不只是记下花了多少，而是算清自由有多近。", "More than tracking expenses — seeing how close freedom is.")}</h2>
          <p>
            {t(
              "从分类逻辑、账户对账到消费决策，Coast 围绕 FIRE 的真实口径重新设计了六个核心细节。",
              "From category roles and balance reconciliation to spending decisions, Coast rethinks six core details around financial independence."
            )}
          </p>
        </div>

        <div className="diff-pills" role="tablist" aria-label={t("对比主题", "Comparison topics")}>
          {DIFFERENCES.map((d, i) => (
            <button
              key={d.chapter[0]}
              type="button"
              role="tab"
              aria-selected={idx === i}
              className="diff-pill"
              onClick={() => setIdx(i)}
            >
              <span>0{i + 1}</span>
              {t(d.chapter[0], d.chapter[1])}
            </button>
          ))}
        </div>

        <div
          className="diff-stage-shell"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setIdx((v) => Math.min(DIFFERENCES.length - 1, v + 1))
            if (e.key === "ArrowLeft") setIdx((v) => Math.max(0, v - 1))
          }}
        >
          <div className="diff-stage">
            <article className="diff-pane diff-pane-before">
              <span className="diff-pane-badge">{t("传统收支记录", "Conventional tracking")}</span>
              <h3>{t(item.beforeTitle[0], item.beforeTitle[1])}</h3>
              <ConventionalSketch page={idx} />
              <p className="diff-pane-desc">{t(item.beforeBody[0], item.beforeBody[1])}</p>
            </article>

            <article className="diff-pane diff-pane-coast">
              <span className="diff-pane-badge">Coast</span>
              <h3>{t(item.title[0], item.title[1])}</h3>
              <img className="comparison-art" src={`${import.meta.env.BASE_URL}assets/${item.art}`} alt="" aria-hidden="true" />
              <CoastExplainer page={idx} freedomMonths={monthsToFI(500000, 12000, 0.05, 2400000)} />
              <p className="diff-pane-desc">{t(item.answer[0], item.answer[1])}</p>
              <button
                type="button"
                className="bento-action"
                aria-haspopup="dialog"
                onClick={(e) => onOpenGuide("difference", idx, e.currentTarget)}
              >
                {t("查看完整解析与试算", "Explore full guide & demo")}
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </article>
          </div>
        </div>

        <div className="diff-nav-bar">
          <button type="button" className="diff-nav-btn" disabled={idx === 0} onClick={() => setIdx((v) => Math.max(0, v - 1))}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            {t("上一项", "Previous")}
          </button>
          <span className="num text-xs text-muted-foreground">
            0{idx + 1} / 0{DIFFERENCES.length}
          </span>
          <button
            type="button"
            className="diff-nav-btn"
            disabled={idx === DIFFERENCES.length - 1}
            onClick={() => setIdx((v) => Math.min(DIFFERENCES.length - 1, v + 1))}
          >
            {t("下一项", "Next")}
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </Section>
  )
}

/* ---------- 5. 数据与隐私：端侧优先 + iCloud 私有库 ---------- */
const PRIV = [
  { icon: Cloud, zh: ["iCloud 私有库同步", "同一 Apple 账户多设备同步，账本只存在你的设备与私人 iCloud 中，开发者也看不到。"], en: ["Private iCloud sync", "Sync across your Apple devices via your own iCloud private database. The developer can never read it."] },
  { icon: CalendarDays, zh: ["每日快照备份", "自动以 JSON 存进你的 iCloud Drive，保留最近 10 份，随时一键恢复。"], en: ["Daily snapshots", "Automatic JSON backups in your iCloud Drive, keeping the latest 10 snapshots ready to restore."] },
  { icon: Upload, zh: ["导入导出不设墙", "免费支持 CSV / Excel 导入与全部账单导出，数据永远属于你，想走随时走。"], en: ["Export never paywalled", "Free CSV / Excel import and full ledger export anytime. Your financial history always belongs to you."] },
  { icon: Smartphone, zh: ["端侧本地识别", "账单截图与通知全部在手机本地通过 Apple Vision 识别，图片绝不上传服务器。"], en: ["On-device recognition", "Screenshots and payment notifications are read locally with Apple Vision — images never leave your phone."] },
]

function PrivacySection() {
  const { t, lang } = useLang()
  return (
    <Section id="privacy">
      <div className="coast-container">
        <div className="section-header-center">
          <Tag>
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            {t("隐私与数据", "Privacy & data")}
          </Tag>
          <h2>{t("账本在你的设备和私人 iCloud 中。", "Your ledger stays on device and in private iCloud.")}</h2>
          <p>
            {t(
              "账本不存在我们的服务器上，没有账号系统，也不含广告或追踪 SDK。公开汇率、投资行情（只发代码）、图标搜索，以及购买验证与购买统计会联网；1.2.0 起可选的 Coast AI 要你同意才启用，会把相关账目发给 DeepSeek 处理，我们不保存。",
              "Your ledger is never stored on our servers. No accounts, no ads or tracking SDKs. Exchange rates, ticker-only prices, icon search, purchase validation and purchase statistics use the network. Coast AI, optional from version 1.2.0, stays off until you agree; it sends related ledger data to DeepSeek and we keep none of it."
            )}
          </p>
        </div>

        <div className="privacy-grid">
          {PRIV.map((m) => {
            const [title, body] = lang === "zh" ? m.zh : m.en
            return (
              <div key={title} className="privacy-card">
                <div className="privacy-icon">
                  <m.icon className="size-5" aria-hidden="true" />
                </div>
                <div className="privacy-card-copy">
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-8 text-center">
          <a href={`${BASE}privacy.html`} className="story-link">
            {t("阅读完整隐私政策", "Read the full Privacy Policy")}
            <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </Section>
  )
}

/* ---------- 2. 紧接首屏：App Store 4.9 评分与真实用户口碑 ---------- */
function AwardLaurel({ side }: { side: "left" | "right" }) {
  const leaves: [number, number, number][] = [
    [34, 88, -28],
    [25, 74, -18],
    [19, 59, -6],
    [18, 43, 8],
    [22, 28, 22],
    [29, 15, 36],
  ]
  return (
    <svg className={`rating-laurel-svg rating-laurel-${side}`} viewBox="0 0 54 104" fill="none" aria-hidden="true">
      <path d="M42 97C15 79 12 39 33 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
      {leaves.map(([x, y, deg], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${deg})`} fill="currentColor">
          <path d="M0 0C-9 -2 -14 -8 -12 -15C-5 -13 -1 -7 0 0Z" opacity="0.88" />
          <path d="M0 0C7 -3 11 -9 9 -15C3 -12 0 -6 0 0Z" opacity="0.5" />
        </g>
      ))}
    </svg>
  )
}

function ReviewsSection() {
  const { t, lang } = useLang()
  return (
    <Section id="reviews" className="home-reviews-top">
      <div className="coast-container">
        <div className="section-header-center">
          <a
            href={APP_STORE_RATING_SOURCE}
            rel="noopener"
            className="rating-showcase"
            aria-label={t(
              `App Store 全球评分 ${APP_STORE_RATING.average.toFixed(1)} 分，满分 5 分，共 ${APP_STORE_RATING.count} 个评分`,
              `Worldwide App Store: ${APP_STORE_RATING.average.toFixed(1)} out of 5, from ${APP_STORE_RATING.count} ratings`
            )}
          >
            <AwardLaurel side="left" />
            <div className="rating-showcase-core">
              <div className="rating-showcase-score">
                <strong>{APP_STORE_RATING.average.toFixed(1)}</strong>
                <span>/ 5</span>
              </div>
              <div className="rating-showcase-stars" aria-hidden="true">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} size={17} fill={i < Math.round(APP_STORE_RATING.average) ? "currentColor" : "none"} />
                ))}
              </div>
              <div className="rating-showcase-caption">
                <span>{t("App Store 全球评分", "App Store Worldwide")}</span>
                <span aria-hidden="true">·</span>
                <span>{t(`${APP_STORE_RATING.count} 个评分`, `${APP_STORE_RATING.count} ratings`)}</span>
              </div>
            </div>
            <AwardLaurel side="right" />
          </a>

          <h2 className="!mt-7">{t("来自长期记账用户的真实反馈。", "What everyday trackers say.")}</h2>
          <p>
            {t(
              "原样摘自中国区 App Store，无广告、不刷榜，靠口碑被更多人看见。",
              "Quoted verbatim from the App Store — growing organically by word of mouth."
            )}
          </p>
        </div>

        <div className="review-grid">
          {APP_STORE_REVIEWS.map((review) => (
            <figure className="user-review" key={review.id}>
              <div className="review-stars" role="img" aria-label={t(`${review.rating} 星，满分 5 星`, `${review.rating} out of 5 stars`)}>
                {Array.from({ length: review.rating }, (_, i) => (
                  <Star key={i} aria-hidden="true" size={14} fill="currentColor" />
                ))}
              </div>
              <blockquote>{lang === "zh" ? review.quote : review.en}</blockquote>
              <figcaption>
                <div className="review-author">
                  <span className="review-name" title={review.author}>
                    {review.author}
                  </span>
                  <span className="review-region">{t("· 中国区", "· China")}</span>
                </div>
                <time dateTime={review.date}>
                  {new Date(review.date).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    timeZone: "Asia/Shanghai",
                  })}
                </time>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-7 text-center">
          <a href={APP_STORE_REVIEW_SOURCE} rel="noopener" className="story-link">
            {t("在 App Store 阅读完整评价", "Read all reviews on the App Store")}
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </Section>
  )
}

/* ---------- 7. 定价：顶部方案摘要 + 逐行免费 / Pro 直观对照表 ---------- */
const ANCHOR_FREE_INDICES = new Set([0, 3, 4])
function PricingSection() {
  const { t, lang } = useLang()
  const [filter, setFilter] = React.useState<"diff" | "all">("diff")
  const pick = (p: [string, string]) => (lang === "zh" ? p[0] : p[1])

  const isDiffRow = (row: (typeof COMPARISON)[number]) =>
    row.free === null || row.free[0] !== row.pro[0]

  const rows =
    filter === "all"
      ? COMPARISON
      : [
          ...COMPARISON.filter((_, i) => ANCHOR_FREE_INDICES.has(i)),
          ...COMPARISON.filter((r) => isDiffRow(r)),
        ]

  const diffCount = COMPARISON.filter(isDiffRow).length

  const renderCell = (val: [string, string] | null, isPro = false) => {
    if (val === null) {
      return (
        <span className="compare-cell-none" aria-label={t("不包含", "Not included")}>
          <Minus className="size-4" aria-hidden="true" />
        </span>
      )
    }
    const text = pick(val)
    const isSimpleYes = val[0] === "有"
    if (isSimpleYes) {
      return (
        <span className={isPro ? "compare-cell-check-pro" : "compare-cell-check-free"} aria-label={text}>
          <Check className="size-4" aria-hidden="true" />
        </span>
      )
    }
    return <span className={isPro ? "compare-cell-pill-pro" : "compare-cell-pill-free"}>{text}</span>
  }

  return (
    <Section id="pricing" className="pricing-section">
      <div className="coast-container">
        <div className="section-header-center">
          <Tag>{t("定价与对比", "Pricing & comparison")}</Tag>
          <h2>{t("日常记账永久免费，进阶分析按需解锁。", "Everyday tracking is free. Upgrade only when you want more.")}</h2>
          <p>
            {t(
              "不限记账笔数、不锁 iCloud 同步、不锁数据导出。需要深入 FIRE 推演、投资持仓或个性化定制时，可自由选择包年或一次买断。",
              "Unlimited entries, iCloud sync and full data export are always free. Choose yearly or a one-time Lifetime unlock for deeper FIRE modeling and holdings."
            )}
          </p>
        </div>

        {/* 顶部双档价格卡（简洁摘要） */}
        <div className="pricing-summary-grid">
          <div className="pricing-card-free">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold tracking-tight">{t("免费版", "Free")}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t("无使用期限，日常记账与核心 FIRE 进度全部免费", "No time limit — full daily tracking and core FI progress")}
                </p>
              </div>
              <div className="shrink-0 text-right font-bold tabular-nums">
                <span className="text-3xl tracking-tight">¥0</span>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 text-xs text-muted-foreground">
              {[
                t("不限量记账", "Unlimited entries"),
                t("iCloud 同步与备份", "iCloud sync & backup"),
                t("导入导出不设墙", "Free export"),
                t("AA / 退款 / 报销", "Splits & refunds"),
                t("资产晴雨表", "Asset weather"),
                t("信用卡与账户分组", "Cards & groups"),
                t("多币种汇率", "Multi-currency"),
                t("桌面与锁屏小组件", "Widgets"),
              ].map((chip) => (
                <span key={chip} className="pricing-free-chip">
                  <Check className="size-3.5 text-success" aria-hidden="true" />
                  {chip}
                </span>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              {t("无需注册、不绑卡、不含广告；即使一直用免费版也能完整记账与导出全部数据。", "No account, no card, no ads — track indefinitely and export everything anytime.")}
            </p>
            <div className="mt-auto pt-6">
              <Button
                variant="outline"
                size="lg"
                className="h-11 w-full rounded-full text-[14.5px] font-medium"
                nativeButton={false}
                render={<a href={APP_STORE} rel="noopener" />}
              >
                {t("免费下载开始记账", "Download free on App Store")}
              </Button>
            </div>
          </div>

          <div className="pricing-pro-shell">
            <div className="pricing-card-pro">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-xl font-semibold tracking-tight">Coast Pro</h3>
                    <span className="pricing-option-badge">{t("支持买断", "Lifetime available")}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("解锁三档自由区间、试算、投资持仓、分类预算与主题", "Unlock forecast ranges, sliders, holdings, category budgets & themes")}
                  </p>
                </div>
              </div>

              <div className="pricing-plan-options">
                <div className="pricing-option-box">
                  <div className="text-xs font-semibold text-muted-foreground">{t("包年订阅", "Yearly")}</div>
                  <div className="pricing-price">
                    <strong>$4.99</strong>
                    <span>/ {t("年（约 ¥36）", "yr")}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {t("符合条件可试用 7 天，随时取消", "7-day trial if eligible; cancel anytime")}
                  </p>
                </div>

                <div className="pricing-option-box pricing-option-featured">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-primary">{t("永久买断", "Lifetime")}</span>
                    <span className="pricing-option-badge">{t("推荐", "Best value")}</span>
                  </div>
                  <div className="pricing-price">
                    <strong>$9.99</strong>
                    {lang === "zh" ? <span>（约 ¥71）</span> : <span>{t("", "one-time")}</span>}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {t("一次付费永久有效，绝不转订阅", "Pay once, keep forever")}
                  </p>
                </div>
              </div>

              <div className="mt-auto pt-6">
                <Button
                  size="lg"
                  className="coast-cta-btn h-11 w-full rounded-full text-[14.5px] font-semibold"
                  nativeButton={false}
                  render={<a href={APP_STORE} rel="noopener" />}
                >
                  {t("免费下载，在 App 内升级 Pro", "Download free, upgrade in app")}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* 逐行免费 vs Pro 直观对照表 */}
        <div className="compare-matrix-wrap">
          <div className="compare-matrix-bar">
            <div>
              <h3 className="text-lg font-semibold tracking-tight">{t("免费版 vs Pro 功能对照", "Free vs Pro feature comparison")}</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t("一眼看清哪些永久免费，哪些属于 Pro 进阶功能", "See at a glance what stays free forever and what Pro unlocks")}
              </p>
            </div>
            <div className="compare-filter-pills" role="tablist" aria-label={t("筛选对比项", "Filter comparison rows")}>
              <button
                type="button"
                role="tab"
                aria-selected={filter === "diff"}
                onClick={() => setFilter("diff")}
              >
                {t(`重点差异（${diffCount} 项）`, `Key differences (${diffCount})`)}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === "all"}
                onClick={() => setFilter("all")}
              >
                {t(`全部 ${COMPARISON.length} 项`, `All ${COMPARISON.length}`)}
              </button>
            </div>
          </div>

          <div className="compare-table-card">
            <div className="compare-head">
              <span>{t("功能", "Feature")}</span>
              <span className="text-center">{t("免费版", "Free")}</span>
              <span className="text-center text-primary">Coast Pro</span>
            </div>
            <div className="compare-body">
              {rows.map((row) => {
                const diff = isDiffRow(row)
                return (
                  <div key={row.label[0]} className={`compare-row ${diff ? "compare-row-diff" : ""}`}>
                    <div className="compare-label">
                      <span>{pick(row.label)}</span>
                      {!diff && <em className="compare-free-tag">{t("免费全含", "Free")}</em>}
                    </div>
                    <div className="compare-val">{renderCell(row.free, false)}</div>
                    <div className="compare-val compare-val-pro">{renderCell(row.pro, true)}</div>
                  </div>
                )
              })}
            </div>
          </div>

          <p className="mt-4 text-center text-[11.5px] leading-relaxed text-muted-foreground">
            {t(
              "标示美元参考价；各地区价格及试用资格以 App Store 购买页为准 · 由 Apple 安全处理支付。",
              "USD reference prices; regional pricing and trial eligibility shown in the App Store · Payments handled by Apple."
            )}
          </p>
        </div>
      </div>
    </Section>
  )
}

/* ---------- 8. 收尾 CTA 横幅 + 页脚 ---------- */
function ClosingSection() {
  const { t } = useLang()
  return (
    <section className="home-closing !pb-0">
      <div className="coast-container">
        <div className="closing-banner">
          <AppIcon className="closing-icon border border-black/[0.06] dark:border-white/10" />
          <h2 className="mx-auto max-w-[720px] text-[30px] font-bold leading-[1.18] tracking-[-0.032em] md:text-[44px]">
            {t("每一笔，都是通往自由的一步。", "Every entry is a step toward freedom.")}
          </h2>
          <p className="mx-auto mt-4 max-w-[480px] text-[15.5px] leading-relaxed text-muted-foreground">
            {t(
              "无需注册账号，今天就能开始记录你的收支、资产与自由倒计时。",
              "No sign-up required. Start tracking your spending, net worth and freedom countdown today."
            )}
          </p>
          <div className="mt-8 flex justify-center">
            <DownloadButton size="lg" full />
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            {t("iOS 18+ · 支持 iPhone、iPad 与 Mac", "iOS 18+ · Available on iPhone, iPad & Mac")}
          </p>
        </div>

        <div className="mt-16">
          <Footer />
          <p className="review-source-note">
            {t(
              "用户评价节选自中国区 App Store；全球评分按各地区评分人数加权汇总，更新于 2026 年 12 月 8 日。",
              "Reviews excerpted from the China App Store; worldwide ratings weighted by storefront rating counts. Updated December 8, 2026."
            )}
          </p>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const [dialogState, setDialogState] = React.useState<{ open: boolean; topic: "features" | "difference"; page: number }>({
    open: false,
    topic: "features",
    page: 0,
  })
  const returnFocus = React.useRef<HTMLButtonElement>(null)

  const handleOpenGuide = (topic: "features" | "difference", page: number, el: HTMLButtonElement) => {
    returnFocus.current = el
    setDialogState({ open: true, topic, page })
  }

  return (
    <>
      <Header />
      <main className="coast-home">
        <Hero />
        <ReviewsSection />
        <FeaturesSection onOpenGuide={handleOpenGuide} />
        <FirePlayground />
        <PhilosophySection onOpenGuide={handleOpenGuide} />
        <PrivacySection />
        <PricingSection />
        <Faq compact />
        <Contact />
        <ClosingSection />
      </main>
      <BookletExperience
        topic={dialogState.topic}
        page={dialogState.page}
        open={dialogState.open}
        onOpenChange={(open) => setDialogState((prev) => ({ ...prev, open }))}
        returnFocus={returnFocus}
        forecast={(spend, income, net, annual, withdrawal) => monthsToFI(net, income - spend, annual, (spend * 12) / withdrawal)}
      />
    </>
  )
}

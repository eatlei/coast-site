import { useEffect, useRef, useState } from "react"
import { V11_HIGHLIGHTS } from "@/content/product"
import { ArrowRight, ChevronDown, ListTree } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Device, Footer, Header } from "@/components/site/Shell"
import { BASE, screen, useLang } from "@/lib/i18n"

/** [中文标题, 中文说明, 英文标题, 英文说明]；说明可为空 */
type Item = [string, string, string, string]
type Section = { title: [string, string]; items: Item[] }
type Version = { includes?: string; screen?: string; v: string; date: [string, string]; intro: [string, string]; sections: Section[] }

const VERSIONS: Version[] = [
  {
    v: "1.1.9", includes: "1.1.8",
    date: ["2026 年 12 月 29 日", "December 29, 2026"],
    intro: ["这一版把 Coast 从里到外重新打磨了一遍：小组件重新设计，数字换得了字体，周期账单能选几点入账，FIRE 页多了一轮日出。1.1.8 没有单独上架，它的同步修复和新图标也在这次更新里，列在下面。", "We went over every part of Coast in this release: redesigned widgets, a choice of number fonts, posting times for recurring entries and a sunrise on the FIRE page. Version 1.1.8 wasn’t released on its own, so its sync fixes and new icons arrive with this update too. They’re listed below."],
    sections: [
      { title: ["记账", "Adding entries"], items: [
        ["长按账单，复制并编辑", "同一家店又买了一次，只是金额不同？长按那笔账单选「复制并编辑」，金额、分类、账户和备注都已填好，改完存成新的一笔，原来那笔不变。", "Duplicate and edit an entry", "Same shop, different amount? Touch and hold the entry and choose Duplicate & Edit. The amount, category, account and memo are filled in. Save your changes as a new entry; the original stays as it was."],
        ["按住滑动，换个账户", "记账时按住账户按钮上下滑，松手就换好。在「设置 → 记账面板 → 快速切换账户」里可以决定列出哪些账户。", "Hold and slide to switch accounts", "While adding an entry, hold the account button, slide to the one you want and let go. Choose which accounts appear in Settings → Entry Panel → Quick Account Switch."],
        ["周期账单能选几点入账", "早晚各一趟地铁，可以建两个每天入账的计划，分别设在 8 点和 18 点。晚一点打开 App，也会按设定的时间补记。分期和贷款同样能选入账时间。", "Pick a posting time", "Commuting twice a day? Set up two daily schedules, one for 8:00 and one for 18:00. If you open the app later, entries are still added with the time you set. Installments and loans have a posting time too."],
        ["用同步的话，先更新所有设备", "旧版不认识「每天」和入账时间，会按每月、上午 9 点处理。如果用 iCloud 同步，请先把所有设备上的 Coast 都更新到 1.1.9，再使用这两项。", "Update all devices first", "Older versions don’t recognize daily schedules or posting times and treat them as monthly at 9 a.m. If you use iCloud sync, update Coast to 1.1.9 on all your devices before using either one."],
        ["AA 联系人更好找", "分账时，最近一起分过账的人会直接列出来，点一下就能加进来。", "Find split contacts faster", "When you split a bill, people you’ve split with recently are right there. Tap to add them."],
      ] },
      { title: ["小组件与外观", "Widgets and appearance"], items: [
        ["小组件重新设计", "新增「花费日历」和「本月花在哪」：一个用颜色深浅标出每天花了多少，一个列出本月花得最多的几类。自由倒计时变成一艘驶向小岛的船，进度越高，离岸越近。", "Redesigned widgets", "There are two new ones: a spending calendar that shades each day by how much you spent, and a look at this month’s top categories. The Freedom Countdown is now a boat sailing toward an island, closer to shore as you make progress."],
        ["数字有五款字体可选", "圆润、标准、衬线、等宽、窄体，在「设置 → 数字与字号」里更换。金额、统计数字、记账键盘和小组件会一起变。", "Five number fonts", "Choose Rounded, Standard, Serif, Monospaced or Condensed in Settings → Numbers & Text Size. Amounts, statistics, the keypad and widgets all change together."],
        ["FIRE 页有了一轮日出", "离目标越近，太阳越大，天也越亮。拖动试算时，它会跟着变。", "A sunrise on the FIRE page", "The closer you are to your goal, the bigger the sun and the brighter the sky. It changes as you drag the What-If sliders."],
        ["会员页与成就勋章（Pro）", "会员有了自己的页面。记账天数、连续记账、攒下钱的月份和 FI 进度，都会点亮对应的勋章，也会随着进展升级。", "Membership page and medals (Pro)", "Members get their own page. Days logged, streaks, months you saved money and FI progress each light up a medal, and medals level up as you go."],
        ["设置重新分组", "常用选项更好找，还能直接搜索。想用别的语言，可以在「语言与隐私」里点「申请新语言」告诉我。", "Settings, reorganized", "Common options are easier to find, and you can search for them. Want Coast in another language? Tap Request a Language in Language & Privacy."],
      ] },
      { title: ["导入", "Importing"], items: [
        ["退款、报销和借还款对得上了", "从其他记账 App 导入时，退款和报销会关联到原来的账单，借款和还款记到对应的账户。分成多张工作表的 Excel 也能一次读完。", "Refunds, reimbursements and loans", "When you import from another budgeting app, refunds and reimbursements are linked to the original entries, and loans go to the right account. Excel files with several sheets are read in full."],
        ["支持部分银行流水", "可以选网银导出的交易明细，CSV、Excel 和文字版 PDF 都行。扫描件和带密码的 PDF 还读不了。各家银行的格式不同，导入前请在预览里核对。", "Some bank statements", "Choose a transaction list exported from online banking as CSV, Excel or a text-based PDF. Scanned and password-protected PDFs aren’t supported. Formats vary by bank, so check the preview before importing."],
      ] },
      { title: ["修复与适配", "Fixes and layout"], items: [
        ["预算与投资总额", "修复了分类预算的结转金额丢失，以及投资总额偶尔少算的问题。", "Budgets and investment totals", "Fixed category budget rollovers that could disappear and investment totals that were sometimes too low."],
        ["出国换时区，不再重复入账", "换了时区以后，同一期周期账单可能记两遍，这一版修好了。", "No duplicates after a time zone change", "Recurring entries could post twice after you changed time zones. That’s fixed."],
        ["合并账户，保留校准记录", "两个账户都校准过余额时，合并会按各次校准的时间换算，避免合并后余额变化。不满足条件时会说明原因，不会硬合并。", "Merge accounts with balance history", "If both accounts have reconciled balances, merging now accounts for each one so the combined balance stays correct. When a merge isn’t safe, Coast tells you why instead of going ahead."],
        ["适配 iPhone Duo", "展开和合上时重新安排了记账面板、顶部按钮和资产分栏，减少遮挡和留白不均。", "Layouts for iPhone Duo", "The entry panel, top buttons and Assets columns adjust when the phone is open or closed, with fewer overlaps and more even spacing."],
      ] },
    ],
  },
  {
    v: "1.1.8",
    date: ["随 1.1.9 一起上架", "Released with 1.1.9"],
    intro: ["早上用 iPhone 记了地铁费，晚上在 iPad 上对账。这次更新让两台设备更好地接上彼此的记录，也给 Coast 的小火焰换了新造型。", "Log a subway ride on your iPhone in the morning and check your spending on your iPad at night. This update helps keep both devices in sync and gives the Coast flame a fresh look."],
    sections: [
      { title: ["iCloud 同步", "iCloud sync"], items: [
        ["换设备时少记重账", "新设备下载账本时，Coast 会暂缓创建默认账户和补记周期账单，减少同一个账户出现两次、同一期账单重复入账的情况。", "Fewer duplicates on a new device", "While your ledger downloads, Coast waits before creating default accounts or adding overdue recurring entries. This helps avoid duplicate accounts and payments."],
        ["保留账户和期初余额", "修复了合并重复账户时可能丢失期初余额、净资产重复计算的问题。删掉默认账户后，自己新建的同名账户也会保留。", "More accurate account balances", "Merging duplicate accounts could lose an opening balance or count an account twice in your net worth. Both issues are fixed. You can also reuse the name of a deleted default account."],
        ["重新开启同步，保留本机改动", "关掉同步后改过的设置，重新开启时会优先保留。切换 Apple 账户时，Coast 会分开保存不同账户的同步设置。", "Keep your local edits", "When you turn sync back on, Coast keeps the settings you changed while it was off. Synced preferences stay separate when you switch Apple Accounts."],
        ["补回账单缺失的账户", "一台设备删了账户，另一台还在离线记账？等同步完成后，在资产页点「补回账户」，确认名称、类型和币种，原来的账单就能重新关联。期初余额从零算起，可在账户详情校准。", "Reconnect transactions to a missing account", "If one device deleted an account while another was offline, wait for sync to finish. In Assets, tap Restore account and confirm its name, type and currency. The original transactions reconnect. The opening balance starts at zero and can be adjusted in account details."],
        ["核对重复的 AA 联系人", "两台设备给同一笔账加了同一个人，分摊信息一致、还没收款时会自动合并。份额不同或已有到账时，可以在账单详情核对，保留原来的收款明细。", "Review duplicate split contacts", "If two devices add the same person to a split, matching unpaid shares are combined. If the shares differ or a payment has been recorded, review them in transaction details without losing the receipts."],
        ["恢复备份，减少重复记录", "恢复时会更新已有记录，减少周期规则、预算、模板和 AA 分摊重复。恢复仍会用备份替换当前账本，备份之外的记录会被移除，操作前请先备份。", "Fewer duplicates after restoring a backup", "Coast updates existing records in place to reduce duplicate schedules, budgets, templates and split shares. Restoring still replaces your ledger and removes records missing from the backup. Save a fresh backup first."],
        ["上传失败时及时备份", "如果 iCloud 上传持续失败超过一天，「设置 → 数据与备份」会显示提醒。打开「iCloud 同步详情」查看原因，或到「备份与恢复」点「立即备份」，先保存本机的账本。", "Back up when uploads stall", "If iCloud uploads keep failing for over a day, look for an alert in Settings → Data & Backup. Check the sync details for the cause, or choose Back Up Now under Backup & Restore to save a copy of your ledger."],
      ] },
      { title: ["App 图标", "App icons"], items: [
        ["小火焰换新了", "默认图标用上了欢迎页里的蓝色小火焰。珊瑚、丁香、极光、线稿、FIRE 小火人和钱包也都更新了浅色和深色外观。原来的选择会保留，想换一款可以到「设置 → 主题与外观」里挑选。", "A new look for the flame", "The blue flame from the welcome tour is now the default icon. Coral, Lilac, Aurora, Outline, FIRE and Wallet have new light and dark designs too. Your selection stays in place. To switch, go to Settings → Theme & Appearance."],
      ] },
    ],
  },
  {
    v: "1.1.7",
    date: ["2026 年 12 月 20 日", "December 20, 2026"],
    intro: ["工作日的地铁费、每隔两周的固定开销、每月第一个周一的还款，都能按自己的节奏自动记账了。", "Set up recurring entries for weekday commutes, expenses every two weeks or a payment on the first Monday of each month."],
    sections: [
      { title: ["计划与查账", "Schedules and search"], items: [
        ["自定义周期", "在计划中心新建周期账单时，可以选周一至周五、每隔几天或每月第几个周几。基金定投也可以只在周一至周五提醒。", "Custom schedules", "Schedule entries for weekdays, every few days or a specific weekday of the month. Fund investment reminders can also skip weekends."],
        ["多设备使用前先更新", "如果用 iCloud 同步，请先把所有设备上的 Coast 都更新到 1.1.7 或更高版本，再使用自定义周期或工作日定投。旧版可能按月多记一笔。", "Update all devices first", "If you use iCloud sync, update Coast to 1.1.7 or later on all devices before using custom schedules or weekday investment reminders. Older versions may add an extra monthly entry."],
        ["按账户看日历", "收支日历可以只看一张卡。遇到组合支付，只统计这张卡实际支付的部分。搜索备注和账单笔记时，结果会高亮显示匹配的文字。", "Check one account at a time", "Filter the calendar by account. For a split payment, only the amount paid from that account counts. Search results now highlight matching text in memos and notes."],
      ] },
      { title: ["隐私与外观", "Privacy and appearance"], items: [
        ["应用锁", "每台设备都能单独开启应用锁。打开 Coast 或从后台返回时，可用面容 ID、触控 ID 或设备密码解锁。", "App Lock", "Turn on App Lock separately on each device. Use Face ID, Touch ID or your device passcode when you open Coast or return to it."],
        ["账户与标签", "账户卡片可以自选配色和纹理。标签新增斜纹、波点、格纹和波浪底纹，记账时也能看到选好的样式。", "Account cards and tags", "Choose colours and textures for account cards. Tags now come in stripes, dots, checks and waves, and keep their style when you add an entry."],
        ["iPad 分栏", "宽屏下，资产和设置页面可以左右分栏。还可以在设置里搜索，直接打开要找的选项。", "Side by side on iPad", "Assets and Settings use two columns when there’s room. Search in Settings to jump straight to an option."],
      ] },
      { title: ["自由倒计时与日常修复", "FIRE goals and fixes"], items: [
        ["分别设置倒计时目标", "App 和小组件可以各选一个目标。标准 FI 和 Lean FI 免费，Coast FIRE 和 Barista FIRE 需会员解锁。", "Separate countdown goals", "Choose different goals for the app and the widget. Standard FI and Lean FI are free. Coast FIRE and Barista FIRE require Pro."],
        ["编辑账单更顺手", "修复了清空备注时金额卡片跳动、修改分期到期日影响实际入账日期，以及跨月后首页数据未及时刷新的问题。", "Smoother editing", "Fixed a jumping amount card when clearing a memo, changes to instalment due dates affecting the actual entry date, and stale home screen figures at the start of a new month."],
      ] },
    ],
  },
  {
    v: "1.1.6", includes: "1.1.5",
    date: ["2026 年 12 月 14 日", "December 14, 2026"],
    intro: ["今年的被动收入，够你过多少天？打开「我的自由年报」，从第一笔账翻到今天，看看这一年赚了多少、花了多少，又留下了多少。", "How many days of living expenses did your passive income cover this year? Open My Year in FIRE to look back at what you earned, spent and saved in 2026 so far."],
    sections: [
      { title: ["2026 我的自由年报（限时）", "My Year in FIRE 2026 · Limited time"], items: [
        ["从账单首页打开", "年报免费开放。轻点画面就能翻到下一页，也可以往回滑。关掉首页入口后，仍可在设置里找到「我的自由年报」。", "Start on the home screen", "The report is free. Tap to turn the page or swipe back to revisit a number. If you dismiss the banner, you can still open My Year in FIRE in Settings."],
        ["算算能覆盖多少天", "如果今年每个月都记了支出，也记过被动收入，汇率齐全时就能看到这笔收入按日均开销能用多少天。", "Count the days", "With passive income, expenses in every month so far and all exchange rates available, Coast shows how many days of average spending that income covered."],
        ["分享前先看一眼", "最后一页可以预览分享图。具体金额、账户名和支出分类都不会出现在图上。", "Preview your share card", "On the last page, preview the card before sharing it. Exact amounts, account names and spending categories stay private."],
      ] },
      { title: ["记账与对账", "Entries and balances"], items: [
        ["小票商户识别", "截图记账会优先从小票抬头找商户名，减少把表头、车牌或司机评分当成商户名的情况。", "Merchant names on receipts", "Coast looks at the top of a receipt for the merchant name, so it’s less likely to pick a column heading, licence plate or driver rating."],
        ["转账与手续费", "修复了编辑手续费时可能误删原转账的问题。批量修改转账日期时，关联的手续费也会一起改期。", "Transfers and fees", "Editing a fee could sometimes delete the original transfer. That’s fixed, and changing transfer dates in bulk now moves the linked fees too."],
        ["账期第一天的账单", "算资产变化时，账期第一天零点的交易和余额校准会计入新一期，避免漏算这笔变化。", "Entries at midnight", "Transactions and balance adjustments at midnight on the first day of a period now count towards that period’s change in assets."],
      ] },
      { title: ["首页与数据", "Home and Data"], items: [
        ["先处理待确认的账单", "有待办时，「入账确认」会排在年报前面。iOS 18 上也调整了卡片位置，避免「记一笔」挡住操作按钮。", "Easier access to the Booking Inbox", "Pending entries appear above the year in review. On iOS 18, the inbox also moves up to keep its buttons clear of the floating add button."],
        ["切换页面更顺畅", "减少了同步时首页的重复计算，修复了返回账单页时顶部卡片偶尔变形、数据页有时一直显示加载中的问题。", "Smoother tab switching", "Coast does less work on the home screen during sync. We also fixed cases where the top card changed shape when you returned to your entries or the Data tab stayed on the loading screen."],
      ] },
    ],
  },
  {
    v: "1.1.5", screen: "capture",
    date: ["2026 年 12 月 14 日", "December 14, 2026"],
    intro: ["早晚坐地铁，或是又买了一杯同样的咖啡，金额相同也可能是两笔消费。截图记账遇到疑似重复的记录时，会先提醒你，由你决定要不要再记一笔。", "Two subway rides or a second cup of coffee can cost exactly the same. If a screenshot looks like a purchase you’ve already logged, Coast flags the match and lets you decide whether to save another entry."],
    sections: [
      { title: ["快捷记账", "Quick Capture"], items: [
        ["自己决定是否入账", "手动截图记账时，核对后可以继续保存。自动截图识别出的疑似重复项会留在「入账确认」里。如果确实是两笔，点「仍然入账」就能保留这笔。", "Keep both purchases", "When you capture a screenshot manually, you can review the match and save the new entry. Automatic captures send possible duplicates to the Booking Inbox. Tap “Record Anyway” to keep both."],
        ["直接点选要改的那一行", "在「入账确认」里，点一下要改的那一行就能编辑。也修复了部分设备上点「完成」按钮文字旁边没有反应的问题。", "Tap a row to edit", "In the Booking Inbox, tap the row you want to change. We also fixed an issue on some devices where the Done button ignored taps beside its label."],
        ["外币收款通知", "改进了收款通知的识别，减少把收入记成支出或认错币种的情况。", "Incoming payments", "Coast is better at identifying the currency in payment notifications and recognising incoming payments as income."],
      ] },
      { title: ["数据与预算", "Data and budgets"], items: [
        ["按标签看支出", "数据页用颜色区分标签。「常买」看板汇总了近 12 个月的购买记录。", "Spending by tag", "Colour-coded tags make spending easier to scan in Data. Repeat Buys brings together your purchases from the past 12 months."],
        ["多币种预算", "修复了汇率暂缺时部分预算可能被清零、部分「其他」额度计算不准的问题。", "Budgets in multiple currencies", "Fixed cases where a missing exchange rate could reset a budget to zero or give the wrong amount for Other."],
        ["FIRE 互动教程", "用同一个例子对比五种 FIRE 路径，看看不同选择会怎样影响你的自由日。", "Interactive FIRE guide", "Compare five paths to FIRE using the same example and see how each choice affects your freedom date."],
      ] },
      { title: ["同步与隐私", "Sync and privacy"], items: [
        ["看清同步进度", "iCloud 同步时能看到正在上传还是下载。能估算剩余笔数时，还会显示下载百分比。", "iCloud sync progress", "See whether iCloud is uploading or downloading. When Coast can estimate how many entries are left, it also shows the download percentage."],
        ["隐藏余额时也隐藏图表", "隐藏账户余额后，相关走势图和持仓占比也会一起隐藏。", "Hide charts with balances", "Hiding a balance now hides the related charts and portfolio weights too."],
      ] },
    ],
  },
  {
    v: "1.1.4", screen: "budget",
    date: ["2026 年 12 月", "December 2026"],
    intro: ["预算改成「先定总额，再分到各类」，设一次以后每期都有效；账单列表样式可以自己调，App 图标也有了名字。", "Budgets now start with a total that you split across categories, and a budget you set carries on to every period after it. You can also style the entry list your way, and app icons now have names."],
    sections: [
      { title: ["预算", "Budgets"], items: [
        ["先定总额，再分到各类", "每类一根滑杆，没分出去的归「其他」，总额和分类合计不再对不上；也可以一键按近 3 期花销或平均分配。", "Set a total, then split it", "One slider per category, and anything left unassigned goes to Other, so the total and the categories always add up. Or split in one tap based on the last 3 periods' spending, or evenly."],
        ["设一次一直有效", "改额度默认「从本期起都用」；上期设了、本期还空着时，会提示沿用上期。", "Set once, keep it", "Changing an amount now applies from this period on by default. If last period had a budget and this one is empty, you'll be offered to carry it over."],
        ["设置和详情各管各的", "默认额度集中在「预算设置」里管；详情页一屏只讲这一期：花了多少、超在哪一类。", "Settings and detail, each with one job", "Default amounts live in Budget Settings. The detail page focuses on this period: how much you've spent and which category is over."],
        ["分类合计当总预算", "只设了分类预算的，可以一键用分类合计作总预算。", "Category sum as the total", "If you only set category budgets, use their sum as the total budget in one tap."],
      ] },
      { title: ["账单", "Entries"], items: [
        ["账单列表样式自己定", "分割线、图标大小、图标底色和形状都能调，另有 5 套预设；所有列出账单的地方一起变（设置 → 账单列表显示）。", "Style the entry list", "Adjust dividers, icon size, icon background and shape, or pick one of 5 presets. Every list of entries follows the same style (Settings → Entry List Display)."],
        ["下拉搜索", "在账单页往下拉就能搜索。", "Pull down to search", "Pull down on the Entries tab to search."],
        ["缺账户的账单标出来", "漏了账户、转账缺一方的账单，副行用警示色标出来。", "Incomplete entries flagged", "Entries missing an account, or transfers missing one side, are flagged in a warning color."],
        ["更多地方能写备注", "退款、报销、AA 收付款可以写备注；记转账时能联想以前转账的备注。", "Notes in more places", "Add notes to refunds, reimbursements and split-bill payments. Transfers now suggest notes from your earlier transfers."],
        ["不再重复记账", "同一笔付款截了两次图，或截图加通知，不再记成两笔。", "No more duplicates", "The same payment captured twice, or by both screenshot and notification, is no longer recorded twice."],
        ["周期账单按时结束", "到结束日期就算结束，不再显示下一期；结束当天那一期照常记上，之前漏记的，更新后会补上。", "Recurring entries end on time", "Recurring entries end on their end date and no longer show a next period. The period due on the end date is still recorded; if it was missed earlier, it is added after this update."],
      ] },
      { title: ["投资与计划", "Investments and plans"], items: [
        ["补算过去月份（Pro）", "投资账户过去月份的总资产可以按月末收盘价补算，先看改前改后再写入。", "Recalculate past months (Pro)", "Recalculate past months' investment account totals with month-end closing prices, and review the before-and-after before saving."],
        ["行情更全", "货币基金能查到价了；美股拆股当天的价格按比例折算。", "Better prices", "Money market funds now get prices, and US stock prices on a split day are adjusted by the split ratio."],
        ["贷款一键校准", "贷款账户还停在合同总额时，计划详情会提示差多少，一键按剩余本金校准。", "Reconcile loans in one tap", "When a loan account still shows the full contract amount, the plan detail shows the difference and reconciles to the remaining principal in one tap."],
      ] },
      { title: ["数据", "Data"], items: [
        ["月度回顾看配速", "月度回顾也会告诉你比上月同期多花还是少花，以及照这个速度到月底会花多少。", "Pace in the monthly review", "The monthly review now compares spending with the same point last month and projects where you'll end the month at this pace."],
      ] },
      { title: ["图标与手感", "Icons and feel"], items: [
        ["App 图标有了名字", "珊瑚、丁香、极光、线稿。11 月 4 日前买过会员或用兑换码领过会员的老用户，可以换上专属的「元老」图标。", "Named app icons", "Coral, Lilac, Aurora and Outline. If you bought Pro or redeemed a code before November 4, you can switch to the exclusive OG icon."],
        ["按下有反馈", "可点的摘要卡按下有反馈，分段控件切换有轻震；12 月的落雪在滑动时先停下，滑起来更顺。", "Tactile feedback", "Tappable summary cards respond when pressed, and segmented controls give a light haptic. December's snowfall pauses while you scroll, so scrolling stays smooth."],
        ["填到一半不丢", "选标签时面板不再上下跳；切出去查个数再回来，填到一半的内容不会丢；换了的分类图标能存住。", "Nothing lost halfway", "The tag picker no longer jumps. Switch away to check a number and come back without losing what you've typed, and changed category icons are saved."],
        ["文案更正", "修正了一些写错的设置路径、按钮和报错文案。", "Copy fixes", "Fixed some incorrect settings paths, button labels and error messages."],
      ] },
    ],
  },
  {
    v: "1.1.3", screen: "invest",
    date: ["2026 年 12 月", "December 2026"],
    intro: ["投资账户能记持仓了：一个账户放多只股票或基金，买卖、分红、送转逐笔记下，持仓、成本和收益都从交易记录推算；有代码的每天自动查一次现价。储蓄率、预算和月度回顾也不再拿没过完的本月下结论。投资持仓与收益属于 Pro。", "Investment accounts now track holdings: keep several stocks or funds in one account, record buys, sells, dividends and share changes one by one, and let positions, cost and returns be calculated from those records. Holdings with a symbol get a fresh price once a day. Savings rate, budgets and the monthly review no longer judge a month that is not over yet. Holdings and returns require Pro."],
    sections: [
      { title: ["投资持仓（Pro）", "Holdings (Pro)"], items: [
        ["逐笔记持仓", "买入、卖出、现金分红、分红再投资、送转拆股和已有持仓都能记；一个投资账户可以放多只，持仓、成本和收益由交易记录重放推算，录错一笔也能找回是哪一笔。", "Holdings, one trade at a time", "Record buys, sells, cash dividends, reinvested dividends, splits / bonus shares and existing positions. One account can hold several securities; positions, cost and returns are replayed from the trade records, so a wrong entry can be traced."],
        ["先定「投什么」", "每个投资账户选一类：A 股、港股、美股、场外基金、期权或其他。港股通这类跨币种的按实际扣款记；期权等没有代码的可以选计价币种、手填价格。", "Choose what the account holds", "Each investment account holds one kind: China A-shares, Hong Kong, US, mutual funds, options or other. Cross-currency trades are recorded at the amount actually charged; options and other holdings without a symbol can set their own currency and use manual prices."],
        ["每天自动查现价", "有代码的 A 股、港股、美股和基金，每天第一次打开 App 时自动查一次现价，过去月份的总资产按那个月最后一次查到的价定格；可在「更新价格」页关掉。一次更新全部持仓时，差 30% 以上的会再确认。", "Daily price refresh", "A-shares, Hong Kong and US stocks and funds with a symbol are priced once a day when you first open the app; past months keep the last price seen that month. Turn it off on the Update Price page. When updating all holdings, a change of more than 30% asks for confirmation."],
        ["收益走势", "投资账户的余额走势换成总值和本金两条线，看得出有多少是赚的；概览按券商 App 的叫法写：总资产 = 持仓市值 + 可用资金。", "Returns chart", "An investment account's balance chart now shows total value and contributions as two lines. The overview uses brokerage terms: total assets = market value + available cash."],
        ["和券商对账", "对不上时提示「账实不符」，差额可以拆成几笔真实账单；对账校正在交易记录里看得见，不静默覆盖。", "Reconcile with your broker", "Mismatches are flagged, and the difference can be split into real entries. Reconciliation corrections stay visible in the trade history instead of silently overwriting it."],
        ["买卖顺手转账", "买入时可以顺手从银行卡把钱转进来，卖出时可以顺手转回别的账户；基金待确认份额一次确认完，定投到期一键记成待确认。", "Transfers alongside trades", "Move cash in from a bank card when buying, or out to another account when selling. Confirm pending fund units in one go and record a due investment plan as pending with one tap."],
        ["股息算被动收入", "股票涨跌不算收入；现金分红单独进 FIRE 的被动收入。数据页新增投资卡，几个投资账户的占比一眼看清。", "Dividends count as passive income", "Price gains are not income; cash dividends feed FIRE passive income separately. A new Investments card on the Data tab shows how your investment accounts compare."],
      ] },
      { title: ["预算、储蓄率与回顾", "Budgets, savings rate and reviews"], items: [
        ["本月储蓄率预估", "工资还没到时，按规律收入预估本月储蓄率，用虚线标出；双月收入、发薪日提前也按实际节奏算。", "Estimated savings rate this month", "Before payday, this month's savings rate is estimated from regular income and drawn as a dashed line. Bimonthly income and early paydays follow their real rhythm."],
        ["月中不再下结论", "月度回顾、消费模拟器和每月时薪不再拿没过完的本月写「入不敷出」。", "No verdicts mid-month", "The monthly review, spending simulator and monthly hourly rate no longer call an unfinished month a shortfall."],
        ["预算不再误报", "月初一笔大额、提前记的账单不再触发「会超」；日均可花常显，并提前扣掉计划支出。", "Fewer false budget warnings", "A large early purchase or a pre-dated entry no longer triggers an overspend warning. Daily allowance is always shown and already accounts for planned spending."],
      ] },
      { title: ["转账、退款与多币种", "Transfers, refunds and currencies"], items: [
        ["手续费单独记", "转账手续费记成一笔独立支出，算进月支出、预算和 FIRE；转出账户写实际扣款（本金 + 手续费）。", "Transfer fees on their own", "A transfer fee becomes its own expense, counted in monthly spending, budgets and FIRE. The source account shows the amount actually deducted, including the fee."],
        ["退款选币种", "退款、报销退回别的币种账户时不用自己换算；双币卡上的外币账单退款只填外币，本币按记账汇率自动折。", "Refunds in any currency", "Refunds and reimbursements into an account in another currency are converted for you. For a dual-currency card, enter the foreign amount and the local amount follows the entry's rate."],
        ["外币折算", "外币金额下方显示主货币折算；主货币设成美元后，新账户、新记一笔不再默认人民币。", "Converted amounts", "Foreign amounts show the main-currency value below. With USD as the main currency, new accounts and entries no longer default to CNY."],
      ] },
      { title: ["日常体验", "Everyday improvements"], items: [
        ["记账面板与日期", "金额卡附属控件更轻、统一一种样式；日期弹层写清选中哪天几点，一键今天 / 昨天 / 前天。", "Entry panel and dates", "Lighter, consistent controls around the amount; the date sheet shows the chosen day and time with Today / Yesterday / Two days ago shortcuts."],
        ["天气背景与小组件", "资产晴雨表的天气背景白天换成柔和天蓝；深色小组件和系统小组件一样黑，浅色底改纯白。", "Weather background and widgets", "The asset-weather background uses a softer daytime blue. Dark widgets match system widgets, and light widgets use pure white."],
        ["地区与输入", "按地区显示逗号或句点小数点，粘贴带千分位的金额不再读错。", "Region-aware input", "Decimal separators follow your region, and pasted amounts with thousands separators are read correctly."],
      ] },
    ],
  },
  {
    v: "1.1.2", screen: "fire",
    date: ["2026 年 11 月", "November 2026"],
    intro: ["看懂 FIRE，记账更省心：FIRE 页有了互动介绍，五个指标的图解重新整理；截图记账认得更准，入账确认更快。", "Understand FIRE and log with less effort: an interactive introduction on the FIRE tab, clearer explanations for all five metrics, more accurate screenshot capture and faster entry confirmation."],
    sections: [
      { title: ["FIRE", "FIRE"], items: [
        ["FIRE 是什么", "FIRE 页新增互动介绍：拖动滑块，从钱生钱一步步算到自由日；讲清五种 FIRE，以及按 FIRE 的思路怎么分类、分账户。", "What is FIRE", "A new interactive introduction on the FIRE tab walks from compounding to your freedom date with sliders, explains the five FIRE paths, and shows how to set up categories and accounts for FIRE."],
        ["指标图解", "每个指标先给结论，再看图和分步算式；计算依据按目标、现状与推算假设分组。", "Metric explanations", "Each metric starts with the conclusion, then a diagram and step-by-step calculation. The basis is grouped into goal, current state and assumptions."],
      ] },
      { title: ["记账", "Logging"], items: [
        ["截图记账", "长截图、字多的订单页也能认出金额；金额拿不准时，在确认页直接点选候选。识别在手机本地完成。", "Screenshot capture", "Long screenshots and busy order pages are recognised. When the amount is uncertain, pick a candidate on the confirmation page. Recognition stays on your device."],
        ["入账确认", "一行一个动作，点一下就能改；快捷指令已经填好的金额、账户和分类不再重复确认。", "Entry confirmation", "One action per row, tap to change. Amounts, accounts and categories already supplied by Shortcuts are not asked again."],
      ] },
      { title: ["日常体验", "Everyday improvements"], items: [
        ["小组件", "数据口径与 App 保持一致；长按小组件即可选择显示内容。", "Widgets", "Widgets use the same numbers as the app. Long-press a widget to choose what it shows."],
        ["界面细节", "删除、移除等操作统一图标与颜色；说明文字精简到必要的操作提示。", "Interface details", "Delete and remove actions share one icon and color, and explanatory text is trimmed to what you need."],
      ] },
    ],
  },
  {
    v: "1.1.1", screen: "ledger",
    date: ["2026 年 11 月 · 更新汇总", "November 2026 · Update overview"],
    intro: ["从记一笔到对账，把每天会遇到的小事做得更顺手。记账周期可按自己的节奏设置，预算支持月、季、年；到期计划能在首页确认，账单笔记、账户操作和大账本加载也一起改进。", "A smoother everyday flow, from adding an entry to reconciling accounts. Choose your accounting cycle, plan monthly, quarterly or yearly budgets, and review due entries on Home. Bill notes, account actions and large-ledger loading have also improved."],
    sections: [
      { title: ["记账与账单", "Entries and bills"], items: [
        ["加号旁的快捷入口", "常用操作在加号附近展开，可直接添加支出、收入或转账，继续沿用已有记账面板与偏好。", "Quick actions beside Add", "Open common actions near the Add button, then add spending, income or transfers using the familiar entry panel and preferences."],
        ["账单笔记与关联记录", "账单支持独立的文字、图片笔记；AA、退款和报销等关联操作集中在详情中查看，追踪原消费与后续回款更方便。", "Bill notes and linked activity", "Keep separate text and photo notes on bills. Find linked splits, refunds and reimbursements in bill details and trace the original purchase alongside later receipts."],
        ["更直观的日历", "日历可切换分类图标与金额展示。选中某一天后，从普通记账、AA 或模板入口记账，会沿用所选日期。", "A clearer calendar", "Switch category icons and amounts on the calendar. Entries, splits and templates opened from a selected day keep that date."],
        ["草稿与历史备注", "金额输入切到后台再回来时保留未完成的草稿；历史备注按当前分类检索，较早用过的名称也能找到。数字键盘可选择 789 或 123 排列。", "Drafts and previous notes", "Keep unfinished amount drafts when returning from the background. Find previous notes within the current category, including older names, and choose a 789 or 123 keypad layout."],
      ] },
      { title: ["预算与记账周期", "Budgets and accounting cycles"], items: [
        ["按自己的周期看账", "默认每月 1 日免费，Pro 可自选 1—31 日为记账起始日。账单首页可按月、季、半年、年查看，相关统计与预算沿用同一记账周期。", "A cycle that fits your life", "Day 1 is free; Pro lets you choose a start day from 1–31. Browse the ledger by month, quarter, half-year or year, with related statistics and budgets using the same cycle."],
        ["月、季、年预算", "分别设置额度、单期调整与结转；可以复制上一期、提前规划未来预算。智能建议参考过去三个已结束周期，提供平均、中位数等方案。", "Monthly, quarterly and yearly budgets", "Set independent limits, period-specific changes and carryover. Copy the previous period or plan ahead; smart suggestions use the last three completed periods with options such as average and median."],
        ["到期入账有确认、有记录", "贷款、分期和周期账单可选自动入账或手动确认。首页集中展示待确认、自动入账异常及新的入账记录；已查看只清除提醒，不会重复记账。", "Review entries when plans come due", "Choose automatic booking or manual confirmation for loans, installments and recurring plans. Home brings pending confirmations, automatic-booking issues and new entries together. Marking a notice as read clears the reminder without recording another entry."],
      ] },
      { title: ["账户与资金", "Accounts and money"], items: [
        ["从账户直接记一笔", "账户详情提供对应的记账和转账入口，信用卡还款预选当前卡片为转入方。新建、编辑负债账户时，也能直接设置额度、账单日和还款日。", "Add entries from an account", "Use relevant entry and transfer actions in account details. Credit-card repayments preselect the card as the destination; set limits, statement days and due days when creating or editing liability accounts."],
        ["大账本分批加载", "账户账单按完整活动日逐步加载，减少一次打开全量记录的等待；近期退款、报销和 AA 到账仍能关联到较早的原账单。", "Load large ledgers in batches", "Load account entries progressively by complete activity days. Recent refunds, reimbursements and split receipts remain linked to their older original bills."],
        ["余额校准更清楚", "对账推算以截至当前的流水核对实际余额，校准差额单独记录；投资账户可选择把差额记为收益或亏损。", "Clearer reconciliation", "Compare the real balance with entries up to the current time and keep reconciliation adjustments separate. Investment accounts can optionally record an adjustment as a gain or loss."],
        ["回款与资金方向复核", "改进 AA、分次退款、报销与组合付款的关联处理，让编辑、删除回款后的账户余额与个人实际支出保持一致。", "Linked receipts and payment direction", "Refined linked splits, partial refunds, reimbursements and combined payments so editing or removing a receipt keeps account balances and personal spending consistent."],
      ] },
      { title: ["识别与日常体验", "Capture and everyday improvements"], items: [
        ["付款识别更完整", "补充英文付款信息、SGD / S$ 币种和支付时间的识别处理；金额、币种或时间不明确时，仍需核对后保存。", "More complete payment recognition", "Improved handling of English payment information, SGD / S$ and payment times. Check ambiguous amounts, currencies or times before saving."],
        ["分类、标签与图标", "筛选、预算和账单详情沿用自定义分类名称与图标；分类、标签管理入口更清楚，并改进排序、删除和历史引用的处理。", "Categories, tags and icons", "Filters, budgets and bill details use custom category names and icons. Clearer category and tag management, with refined sorting, deletion and historical references."],
        ["加载与备份反馈", "改进页面重复加载时的内容保留、图表刷新和隐私展示；备份复用相同内容的快照，文件操作失败时提供明确反馈。", "Loading and backup feedback", "Improved retained content during reloads, chart refreshes and privacy display. Backups reuse snapshots with unchanged content and give clear feedback when file operations fail."],
      ] },
    ],
  },
  {
    v: "1.1.0", screen: "assets",
    date: ["2026 年 10 月", "Oct 2026"],
    intro: ["从账户管理到花钱前的决定：新增个人资产晴雨表、账户分组、信用卡概览、投资持仓、自定义分类和消费模拟器，补齐到账记录与锁屏入口。日常记账能力继续免费；投资持仓与收益、自定义一级分类属于 Pro，消费模拟器的基础结果免费、完整分析与冷静期属于 Pro。", "From account management to spending decisions: personal asset weather, account groups, credit-card overviews, holdings, custom categories, a spending simulator, received-payment records and new Lock Screen choices. Everyday logging remains free. Holdings / returns and custom top-level categories require Pro; basic spending-simulation results are free, while full analysis and cooling-off tools require Pro."],
    sections: [
      { title: ["新功能与升级", "New features and upgrades"], items: V11_HIGHLIGHTS.map((feature): Item => [feature.title[0] + (feature.pro ? "（Pro）" : ""), feature.body[0], feature.title[1] + (feature.pro ? " (Pro)" : ""), feature.body[1]]) },
      { title: ["日常体验与修复", "Everyday improvements and fixes"], items: [
        ["FIRE 指标、图解与小火人", "新增与真实进度对应的小火人反馈和空状态形象。FI、Coast、Barista 的摘要显示真实目标与完成比例，详情补齐计算依据与图解；储蓄率同时看近 12 月平均和本月值。", "FIRE metrics, explanations and Flame", "New Flame feedback and empty states reflect actual progress. FI, Coast and Barista summaries show explicit targets and progress, with calculations and diagrams in details. Savings rate shows both the trailing 12-month average and current month."],
        ["本月概览与模块整理", "收支概览和记账活跃度跟随所选月份，年和全部视图隐藏；模块排序、显隐和主导航顺序可按习惯调整。", "Monthly overviews and module organization", "Income / spending and logging-activity overviews follow the selected month and are hidden in Year / All views. Reorder or hide modules and customize main navigation order."],
        ["记账面板与原生表单", "改进金额键盘与账户选择；编辑表单统一为原生分组行，持仓份额与单价保留所需小数精度。", "Entry panel and native forms", "Improved amount keypad and account selection, native grouped editing forms, and preserved decimal precision for holding units and prices."],
        ["模板、计划与标签", "模板和计划的记账能力对齐，保留标签；分类支持批量归组，归档标签可就地移除。", "Templates, plans and tags", "Templates and plans share entry capabilities and keep their tags. Categories support batch grouping; archived tags can be removed in place."],
        ["小组件的数据与隐私", "App 在数据变化后发布快照，处理跨天、跨月和币种口径；缺数据使用真实占位。实际刷新时间由系统安排。", "Widget data and privacy", "Snapshots reflect data changes, day / month boundaries and currency scope. Missing data uses placeholders; the system schedules actual refreshes."],
        ["新版引导与更新介绍", "新用户通过连续叙事了解记账、资产和 FIRE；老用户首次升级可查看本次更新，也能在设置重看。", "Onboarding and update introduction", "A continuous walkthrough connects entries, assets and FIRE. Returning users can view the update introduction on upgrade and revisit it in Settings."],
      ] },
    ],
  },
  {
    v: "1.0.9",
    date: ["2026 年 10 月", "Oct 2026"],
    intro: [
      "从别处搬账更省心：主流支付平台的官方账单直接导，导完先对一遍净资产再落库。快捷记账可以一步步问、一键添加；小组件全部重画，记完账就刷新。每笔账可以单独设成不计收支、不计预算或不计 FIRE。iCloud 同步更快，还修了一批会悄悄算错的地方。",
      "Moving in is easier: official statements from major payment platforms import directly, with a net-worth check before anything is saved. Quick Capture can ask step by step and installs in one tap. Every widget was redrawn and refreshes right after you add an entry. Any entry can be left out of totals, budgets or FIRE. iCloud sync is faster, and a batch of quietly wrong numbers has been fixed.",
    ],
    sections: [
      { title: ["新增", "New"], items: [
        ["不计收支 / 不计预算 / 不计 FIRE", "每笔账三个独立开关。替朋友垫的钱、年缴保险、一次性大件——钱照样从账户里出去，但可以不算进本月收支、不占预算，或不影响财务自由的测算。记账面板、批量修改、账单详情里都能设，导出导入也带着。", "Leave an entry out of totals, budgets or FIRE", "Three independent switches per entry. Money you fronted for a friend, a yearly insurance premium, a one-off big purchase — the account balance still changes, but the entry can stay out of this month's totals, out of the budget, or out of the financial-freedom math. Set it in the entry panel, in batch edit or on the entry's detail page; it survives export and import."],
        ["主流支付平台的官方账单直接导入", "支付平台里导出的账单文件可以直接选，不用先整理成模板。收支方向、支付方式、交易状态都认得；已关闭、已全额退款的订单不会被记成支出。", "Import official payment-platform statements", "Pick the statement file exported from a major payment platform — no need to reshape it into a template first. Direction, payment method and order status are understood; closed and fully refunded orders are not recorded as spending."],
        ["导入前先对账", "写入之前多一页：把导入后的净资产和每个账户的余额摆出来，跟原来那个 App 首页的数比一下。对不上可以逐个账户「以原 App 为准」，也可以明确选择跳过。", "Reconcile before importing", "One more page before anything is saved: the net worth and per-account balances you would end up with, to compare against your old app. If they differ you can set individual accounts to Use original value — or explicitly skip."],
        ["快捷记账：一步步问", "新的快捷指令动作：金额 → 支出还是收入 → 分类 → 账户 → 日期 → 备注，一项项问过去，每一项都可以在设置里单独关掉。记完弹一条通知，点开直接进这一笔的编辑。", "Quick Capture, step by step", "A new Shortcuts action asks for the amount, expense or income, category, account, date and note in turn — and each question can be switched off in Settings. A notification follows; tap it to edit that entry."],
        ["快捷记账、通知记账一键添加", "设置 → 快捷记账里点一下，做好的快捷指令（通知记账连同自动化）就加进来了，不用再照着教程自己搭。", "One-tap install for capture shortcuts", "In Settings → Quick Capture, one tap adds the ready-made shortcut — and for notification capture, the automation too. No more building it by hand from a tutorial."],
        ["AA 按人数分", "「4 个人 AA」直接加减人数，不用先把朋友建成联系人。已经分好的账单再编辑时，原来的参与人不会被加减号顺手带走。", "Split by head count", "For \"four of us, split evenly\" just set the number of people — no need to create contacts first. Editing an existing split won't drop people you had already added."],
        ["小组件全部重画", "今日支出、预算、净资产、FIRE 倒计时、财务总览五个小组件，锁屏上也能放。财务总览有大尺寸和 iOS 27 的竖版超大尺寸：本月已花、逐日柱图、和上月同期比、净资产、FIRE 进度、最近几笔。点小组件上的「+」直接记一笔。", "All-new widgets", "Five widgets — Today's Spending, Budget, Net Worth, FIRE Countdown and Overview — also available on the Lock Screen. Overview comes in large and, on iOS 27, extra-large portrait: spent this month, a daily bar chart, a comparison with the same days last month, net worth, FIRE progress and recent entries. Tap + on a widget to add an entry."],
        ["我的图标：从文件夹导入", "选一个文件夹（或几张图片），里面的图片全部导入，文件名就是图标名。一次最多 200 张，重复的会跳过。", "Import icons from a folder", "Pick a folder (or a few image files) and every image is imported, named after its file. Up to 200 at a time; duplicates are skipped."],
        ["搜索结果可以多选批量修改", "", "Batch edit from search results", ""],
        ["报销中心可以筛选", "", "Filters in the Reimbursement Center", ""],
      ] },
      { title: ["改进", "Improved"], items: [
        ["iCloud 同步更快", "另一台设备上记的账，不用把 App 关了重开就能看到。设置 → iCloud 同步详情里多了一行「实时推送」，能看到它是否已开启。", "Faster iCloud sync", "Entries added on another device now show up without relaunching the app. Settings → iCloud Sync Details has a new \"Live Push\" row showing whether it is on."],
        ["同步时滑动更顺", "iCloud 正在同步时滑动页面，不再一顿一顿。", "Smoother scrolling during sync", "Scrolling while iCloud is syncing no longer stutters."],
        ["小组件记完账就刷新", "原来要等切到后台才更新。现在记完一两秒内刷新；过了零点「今日已花」自己归零，跨月整月的数自己清。", "Widgets refresh right away", "They used to update only when the app went to the background. Now they refresh a second or two after you add an entry; Today's Spending resets at midnight and monthly figures reset at the turn of the month on their own."],
        ["截图、通知记账认得更准", "实付和原价同时出现时取实付；金额和店名分在两行也能拼回来；营销通知、积分提醒不再被记成支出。", "Sharper screenshot and notification capture", "When both a list price and the amount paid appear, the amount paid wins; amounts and merchant names split across lines are joined back; promotions and points reminders are no longer recorded as spending."],
        ["数据页切时段更顺", "时段收成「数据」标题旁的一颗按钮，点开切月、年、全部；切换时不再先暗一下再亮起来。收支卡加了结余走势，带一条 0 线。", "Smoother period switching on Data", "The period is now a single button next to the title — tap to switch month, year or all time — and switching no longer dims and pauses. The income card gains a balance trend with a zero line."],
        ["资产概览卡重新整理", "净资产、组成、变化三页用右上角三颗圆钮切换；负债水位改成半圆仪表，点开说明能看到四档分别是什么意思。", "Tidier assets overview", "Net worth, composition and change switch with three round buttons at the top right; the debt level is now a half-dial, with an explainer listing what each of its four bands means."],
        ["账单页月份两边有箭头", "点一下换月，不用点开面板。", "Month arrows on Entries", "Tap to change month without opening the picker."],
        ["搜索点进去就能打字", "键盘跟着页面一起出来，不用再点一下搜索框。", "Search is ready to type", "The keyboard comes up with the page — no extra tap on the field."],
        ["关闭表单前会确认", "记账面板、新建账户、计划、模板、预算等十几处表单，有没保存的内容时关闭会先问一句。", "Unsaved changes are protected", "The entry panel, new account, plans, templates, budgets and a dozen other forms now ask before closing with unsaved changes."],
        ["周期账单按预览入账", "新建周期账单不再补记这个周期里已经过去的那天；改了几号或周几之后，下一期落在预览显示的那天；重新打开自动入账不会把暂停期间的补出来。", "Recurring entries follow the preview", "A new recurring entry no longer back-fills a date that has already passed this cycle; after changing the day, the next one lands where the preview says; turning auto-entry back on doesn't fill in the paused period."],
        ["FIRE 的月均不再算没过完的当月", "月均储蓄、年化支出、储蓄率只数过完的月份——发薪后头几天倒计时不会突然缩短再慢慢涨回去。", "FIRE averages skip the unfinished month", "Average savings, annualised spending and savings rate count only completed months — the countdown no longer jumps closer right after payday and drifts back."],
      ] },
      { title: ["修复", "Fixed"], items: [
        ["导入别的 App 的转账后，净资产算反", "", "Net worth came out inverted after importing transfers from another app", ""],
        ["二级分类自己被归档；每次更新后二级分类顺序被打乱", "", "Subcategories archived themselves, and their order was shuffled after each update", ""],
        ["上传的图标改不了名字", "", "Uploaded icons couldn't be renamed", ""],
        ["资产页净资产旁的「本月变化」没算负债（刷信用卡后显示没有变化）", "", "\"This month\" next to net worth ignored liabilities (no change shown after card spending)", ""],
        ["有不动产账户时，FIRE 页的试算滑杆、场景模拟和进度条对不上", "", "With a property account, the what-if sliders and scenarios on FIRE disagreed with the progress bar", ""],
        ["账户详情页的余额漏算多笔报销、AA 多人还款", "", "Account detail balances missed multi-part reimbursements and split repayments", ""],
        ["合并账户后，转账模板和周期计划还指着被合并的账户", "", "After merging accounts, transfer templates and plans still pointed at the merged account", ""],
        ["退款或报销后把金额改小，账户余额多出一截", "", "Lowering an entry's amount after a refund or reimbursement inflated the account balance", ""],
        ["编辑暂停中的计划会把自动入账重新打开，并补记暂停期间的每一期", "", "Editing a paused plan turned auto-entry back on and back-filled every missed period", ""],
        ["手动填每期金额的分期，改个名字后金额全部清零", "", "Renaming a manually scheduled installment plan reset every period to zero", ""],
        ["分期提前还款没有记账", "", "Installment prepayments weren't recorded", ""],
        ["打开结余结转后，本月可用额度把预算创建以来的结余全算了进来", "", "Turning on rollover counted every month since the budget was created", ""],
        ["校准余额时顺手改了币种，会多记一笔金额离谱的差额", "", "Changing currency while calibrating recorded a wildly wrong adjustment", ""],
        ["记账面板功能行调整顺序后，重启被还原", "", "The entry panel's feature order reverted after relaunch", ""],
        ["较早的备份文件恢复失败", "", "Older backup files failed to restore", ""],
        ["自动备份在账本变小之后不再运行", "", "Automatic backups stopped after the ledger got smaller", ""],
        ["AA 账单点编辑偶发闪退", "", "Occasional crash when editing a split bill", ""],
      ] },
    ],
  },
  {
    v: "1.0.8",
    date: ["2026 年 10 月", "Oct 2026"],
    intro: [
      "iPad 终于用上了整块屏幕；快捷记账能当场选账户、写备注；跨币种转账记下实际到账；标签可以分组；资产页能排序、能把账户排除在净资产之外。大账本打开更快，导入也修了几个坑。",
      "Coast finally uses the whole iPad screen. Quick Capture lets you pick the account and add a note on the spot. Cross-currency transfers keep the amount that actually arrived. Tags can be grouped, and accounts can be reordered or left out of net worth. Large ledgers open faster, and several import issues are fixed.",
    ],
    sections: [
      { title: ["新增", "New"], items: [
        ["iPad 铺满全屏", "左边一条窄图标栏；账单页左边是本月预算、财务自由、分类构成和快速入口，右边是账单流；资产页选一个账户，右边直接看它的详情；数据页、FIRE 页按屏幕宽度排成两列或三列。账单详情改成弹窗，不再摊满一整屏。", "Full-screen iPad", "A slim icon bar on the left. Entries shows this month's budget, freedom goal, category breakdown and shortcuts on the left with your entries on the right; on Assets, pick an account and its details open alongside; Data and FIRE lay out in two or three columns depending on width. Entry details open in a sheet instead of filling the screen."],
        ["快捷记账当场改", "iOS 26 上确认时弹一张卡片：点常用分类、点账户、加备注，或者交给 Coast 打开记账面板改完再存。iOS 18 上选完分类可以接着选账户、加备注。", "Edit as you capture", "On iOS 26, confirming shows a card: tap a frequent category or an account, add a note, or hand it to Coast to finish in the entry panel. On iOS 18 you can pick the account and add a note after choosing the category."],
        ["跨币种转账记实际到账", "人民币转进美元账户，转入那边可以填银行实际到的数（比如 $1,380），之后汇率怎么变，美元账户的历史余额都不跟着漂，跟银行流水对得上。不填就按当时的汇率算好记下来。", "Cross-currency transfers keep what arrived", "Moving CNY into a USD account? Enter the amount that actually landed (say $1,380), and that account's history no longer drifts with exchange rates — it matches your bank. Leave it blank and the rate at the time is used and saved."],
        ["标签分组", "标签可以分组，选标签变成按组排的胶囊，最近用过的在最上面，还能搜索、就地新建。标签管理里点「编辑」就能新建分组、换组、调顺序。", "Tag groups", "Group your tags. The tag picker now shows them as chips by group, with recent ones on top, search, and create-on-the-spot. In Manage Tags, tap Edit to create groups, move tags and reorder."],
        ["账户排序与「不计入净资产」", "资产页「整理账户」：拖动调整账户顺序、调整资产类型的先后。某个账户（比如替家人管的卡）可以设成不计入净资产：余额照常显示，但不进净资产、走势和 FIRE。", "Account order and \"Exclude from net worth\"", "Arrange Accounts on the Assets tab: drag accounts and reorder asset types. Mark an account — say, a card you manage for family — as excluded from net worth: its balance still shows, but it stays out of net worth, trends and FIRE."],
        ["账户详情看来龙去脉", "每个账户都有近 12 个月的余额走势（按账户自己的币种）和每次校准的记录：校准前算出来多少、校准成多少、差了多少。", "Account history", "Every account now shows a 12-month balance trend in its own currency, plus each reconciliation: what was expected, what you set, and the difference."],
        ["预算可以用外币设", "预算编辑器多了币种，比如每月 10 万日元——存的就是 10 万日元，汇率变了预算本身不变，用的时候再按当前汇率折算。", "Budgets in any currency", "Choose a currency in the budget editor — e.g. ¥100,000 JPY a month. The budget stays in that currency and is converted at the current rate when compared."],
        ["选账户按资产分组", "记账、转账、报销时选账户，按现金、投资、应收、负债分段排，顺序跟资产页一样。", "Accounts grouped when picking", "When choosing an account for an entry, transfer or reimbursement, accounts are grouped by cash, investments, receivables and liabilities, in your Assets order."],
        ["每天的展开收起记得住", "账单页收起的那几天，下次打开还是收起的（只存在这台设备上）。", "Collapsed days stay collapsed", "Days you collapse on the entry list stay that way next time (stored on this device only)."],
      ] },
      { title: ["改进", "Improved"], items: [
        ["大账本打开更快", "启动时的整理工作挪到了后台，没改动的数据不再反复写入；几千笔账单的账本打开后不会再连续卡顿。", "Faster with large ledgers", "Startup housekeeping now runs in the background and unchanged data is no longer rewritten, so ledgers with thousands of entries no longer stutter after opening."],
        ["通知记账认得更准", "「有一笔 42.00 元的支出」这种金额在前的写法也认得了，不会再去抓后面广告、积分里的数字。", "Smarter notification capture", "Amount-first wording like \"a ¥42.00 payment\" is now understood, and numbers from ads or reward points later in the message are ignored."],
        ["数据页数字滚出来", "第一次打开数据页，收支统计的几个数从 0 滚到真实值。", "Numbers roll in on Data", "The first time you open Data, the income and spending figures roll up from zero."],
        ["预算缺汇率不再显示「超支」", "外币预算还没拿到汇率时，不再当成 0 显示超支，而是写明缺哪种币的汇率。", "No false \"over budget\"", "A foreign-currency budget without an exchange rate no longer shows as over budget; it says which rate is missing."],
        ["单笔报销缺汇率时说清楚", "跨币种报销缺汇率时，会说明缺哪种币，并提示可以手填冲销金额，不再默默变灰。", "Clearer reimbursements without a rate", "A cross-currency reimbursement missing a rate now says which currency, and lets you type the amount to offset instead of silently greying out."],
        ["快速入口和选账户不再无故截断", "旁边明明有空，名字却显示成「招行储…」的问题修好了；小屏放不下时整排去掉图标，字号不缩。", "No more needless truncation", "Names like \"China Merchants…\" no longer cut off when there's room; on small screens shortcuts drop their icons together instead of shrinking the text."],
        ["英文界面排版", "卡片标题、指标标签单行显示，长译文改短，账户页按钮等宽。", "English layout", "Card titles and metric labels stay on one line, long translations are shorter, and account buttons are equal width."],
      ] },
      { title: ["修复", "Fixed"], items: [
        ["导入时提示「没有解析到有效账单行」（Windows / Excel 导出的表格）", "", "Imports from Windows / Excel files said \"no valid rows found\"", ""],
        ["导入的收入被记成支出", "", "Imported income could be recorded as spending", ""],
        ["导入两位数年份的表格后，一打开就闪退", "", "The app crashed on launch after importing dates with two-digit years", ""],
        ["通知记账把 42 元记成 19.90 元、3 元", "", "Notification capture recorded ¥42 as ¥19.90 or ¥3", ""],
        ["展开、收起某一天时，日期头先飘上去、不跟卡片走", "", "Day headers drifted instead of moving with the card when expanding or collapsing", ""],
      ] },
    ],
  },
  {
    v: "1.0.7",
    date: ["2026 年 10 月", "Oct 2026"],
    intro: [
      "付完款不用打开 Coast 也能记一笔：截图记账回来了，iOS 27 起付款通知也能自动记；账单能批量改了；设置重新分了组、能搜；全部币种可选；分类图标还能换形状。",
      "Record a payment without opening Coast: Screenshot Capture is back, and on iOS 27 payment notifications can record themselves. Batch-edit entries, a regrouped and searchable Settings, every currency to choose from — and new shapes for category icons.",
    ],
    sections: [
      { title: ["新增", "New"], items: [
        ["截图记账", "一键添加快捷指令，绑到轻点背面、操作按钮或控制中心。停在支付宝、微信、云闪付的付款成功页触发一下，金额、商户、付款卡自动认出来。识别全在手机本地，截图不上传。设置 → 快捷记账。", "Screenshot Capture", "Add the shortcut in one tap and bind it to Back Tap, the Action button or Control Center. Trigger it on a payment success screen in Alipay, WeChat or UnionPay and the amount, merchant and card are read automatically — all on your iPhone, nothing uploaded. Settings → Quick Capture."],
        ["记之前选分类", "默认弹一个分类列表：猜的那个排第一，后面是你最近常用的，点哪个记哪个，不用事后再去改。也可以改成只确认、打开记账面板，或者直接记。", "Pick the category as you capture", "By default you get a short list — the best guess first, then your recent favorites — and tap to record. Or switch to confirm-only, open the entry panel, or record straight away."],
        ["通知记账（iOS 27）", "支付宝、微信、银行的付款通知一到就自动记一笔，不用截屏。设置里有一步一步的搭建教程；验证码、快递、促销这些不是付款的通知会自动跳过。", "Notification Capture (iOS 27)", "Payment notifications from Alipay, WeChat or your bank record themselves — no screenshot needed. Settings has a step-by-step guide; verification codes, deliveries and promotions are skipped automatically."],
        ["快捷记账按你的规则记", "默认记到哪个分类、按卡号尾号认哪个账户、给「零钱」这类叫法配匹配词；在快捷指令里还能单独指定方向、分类、账户、标签和备注，比如「公司卡」那条固定打上报销标签。", "Quick Capture, your way", "Set default categories, match accounts by card number or by names like \"Balance\", and in Shortcuts override direction, category, account, tags and note per shortcut — e.g. a Company Card shortcut that always tags Reimbursable."],
        ["批量修改账单", "多选之后一次改分类、账户、标签、备注、日期或报销状态。不动钱的改动有几秒撤销；转账、AA 这类改不得的会跳过并告诉你为什么。", "Batch edit", "Select several entries and change category, account, tags, note, date or reimbursement in one go. Changes that don't move money can be undone for a few seconds; transfers, splits and others that can't be changed are skipped with a reason."],
        ["设置能搜了", "设置重新分成记账、分类与币种、预算与目标、外观、通用、支持六组；顶部搜索框搜「汇率」「默认账户」「图标」都能直达。", "Search in Settings", "Settings is regrouped into six sections, with a search field on top — search \"exchange rate\", \"default account\" or \"icons\" and jump straight there."],
        ["全部币种可选", "全部 ISO 币种都能搜到，南非兰特也有了；可以设自己的常用币种，选择器里排在最前面。", "Every currency", "Every ISO currency is searchable (South African rand included), and your frequent currencies sit at the top of the picker."],
        ["AA 联系人自己管", "在 AA 联系人页就能新增、改名、改备注、归档，不用等到分账时才加人。", "Manage split contacts", "Add, rename, annotate and archive contacts right on the Split Contacts page."],
        ["分类规则能编辑", "点一条规则就能改关键词和分类，「已自动归类 N 笔」的记录还在。", "Edit category rules", "Tap a rule to change its keyword or category; its match count is kept."],
        ["分类图标换个形状", "记账面板里二级分类的图标底座可以换成圆形、圆角方形、叶片、水滴或花朵。设置 → 外观 → 图标。", "Category icon shapes", "Give subcategory icons in the entry panel a circle, rounded square, leaf, drop or flower backing. Settings → Appearance → Icons."],
        ["我的图标一次传多张", "上传自定义图标时可以一次选多张（最多 30 张），按选的顺序加进来。", "Upload several icons at once", "Pick up to 30 images at once when adding your own icons; they're added in the order you chose."],
        ["演示模式里体验会员功能", "用示例数据体验时，会员功能全部打开，并标着「会员」，先看看再决定。", "Try Pro in demo mode", "With sample data, every Pro feature is open and marked Pro, so you can see it before deciding."],
      ] },
      { title: ["改进", "Improved"], items: [
        ["缺汇率不再瞎算", "原来缺汇率的外币按 1:1 当人民币算（1 美元当 1 元、100 万越南盾当 100 万元）。现在先不计入，并在首页、数据、FIRE、预算、资产页明说缺哪几种币、几笔没算进去，点一下就能补；新加的币种会立刻去拉汇率。", "No more guessing missing rates", "Currencies without an exchange rate used to count 1:1 as CNY ($1 as ¥1, ₫1,000,000 as ¥1,000,000). Now they're left out of totals, and Home, Data, FIRE, Budget and Assets say exactly which currencies and how many entries are missing, with one tap to fix it. New currencies fetch their rate right away."],
        ["账单页搜索不再「一拉就跳」", "下拉先露出搜索框，点了再进搜索页。", "Gentler search on the entry list", "Pulling down reveals a search field; tap it to search."],
        ["同类操作只有一种做法", "选分类、选账户、选币种、选日期、输金额，各处都是同一套弹层；分类、标签、规则、模板、AA 联系人这些管理页统一成右上角新增、左滑归档或删除、长按编辑。", "One way to do each thing", "Picking a category, account, currency or date, and entering an amount, now work the same everywhere; the category, tag, rule, template and contact pages all share add-at-top-right, swipe to archive or delete, and long-press to edit."],
        ["记账面板功能行", "开着的功能（报销、AA、小费……）自动排到账户后面，不用滑到最后找；账户和功能标签一样高。", "Entry panel options", "Active options (Reimburse, Split, Tip…) move up next to the account so you don't have to scroll for them; all chips are the same height."],
        ["导入更省心", "映射分类时能搜索、能直接新建；币种列写「RMB」「人民币」「¥」也认得。", "Smoother import", "Search or create categories while mapping, and \"RMB\", \"人民币\" and \"¥\" are recognized as CNY."],
        ["首页快速入口排得更整齐", "三个以内平分整行、一样宽一样高，小屏也显示得全；多于三个时左右滑。", "Tidier shortcuts on Home", "Three or fewer share the row evenly at the same size, even on small screens; more than three scroll sideways."],
        ["账单页记住列表还是日历", "切到日历，下次打开还是日历。", "Entry list remembers List or Calendar", "Switch to Calendar and it stays that way next time."],
        ["一级分类那一排更干净", "左右滑到屏幕边，不再在边上被切掉一截；选中的那个也不再带一圈光晕。", "Cleaner category row", "It scrolls to the screen edge instead of being cut off, and the selected category no longer glows."],
        ["「关于」里能找到我", "设置 → 关于 → 联系我：邮箱、X、小红书。", "Find me in About", "Settings → About → Get in Touch: email, X and Xiaohongshu."],
        ["英文界面翻译修订", "", "English translations revised", ""],
      ] },
      { title: ["修复", "Fixed"], items: [
        ["iCloud 同步出错时，打开 App 或连续记几笔会卡住好几秒", "", "The app could freeze for several seconds on launch or after adding entries when iCloud sync hit an error", ""],
        ["桌面和锁屏小组件不更新", "", "Home and Lock Screen widgets didn't update", ""],
        ["新建贷款点保存没反应（现在会说缺什么）", "", "Saving a new loan did nothing (it now says what's missing)", ""],
        ["记账时切到「收入」，账户没用收入的默认账户", "", "Switching to Income didn't use your default income account", ""],
        ["计划、预算、小组件、借贷里部分外币没按汇率换算", "", "Some foreign-currency amounts in plans, budgets, widgets and loans weren't converted", ""],
        ["周期账单和分期不能选二级分类", "", "Recurring bills and installments couldn't use subcategories", ""],
        ["编辑旧计划后币种被改成人民币", "", "Editing an older plan could switch its currency to CNY", ""],
        ["删除二级分类时，同名的收入账单被改成支出；规则、模板、周期计划没跟着迁移", "", "Deleting a subcategory could turn same-named income into spending, and rules, templates and plans weren't moved along", ""],
        ["导入 Excel 时日期认不出，整表失败", "", "Excel imports failed when dates were stored as serial numbers", ""],
        ["折合金额改汇率后差几块钱", "", "Back-calculated exchange rates were off by a few units on large amounts", ""],
      ] },
    ],
  },
  {
    v: "1.0.6",
    date: ["2026 年 9 月", "Sep 2026"],
    intro: [
      "新功能「时薪换算」：看看每笔花销要上多久的班；AA 分账合成一套，统一在记账面板里分；记账面板整体重新整理了一遍。",
      "New: Hours of Work — see how long each expense takes to earn. Split bills are now one flow, right in the entry panel. And the entry panel got a full tidy-up.",
    ],
    sections: [
      { title: ["新增", "New"], items: [
        ["时薪换算", "按你记的工资（固定收入 + 其他收入，不含利息分红）自动算出时薪，只需填每月上几天班、每天几小时，也可以直接填每月总时长。时薪取近一年平均，发年终奖那个月不会让外套突然「变便宜」。数据页 → 时薪换算。", "Hours of Work", "Your hourly rate is worked out from the pay you record (fixed and other income, not interest or dividends) — just enter your working days and hours, or a monthly total. It uses a one-year average, so a bonus month doesn't make everything look cheaper. Data tab → Hours of Work."],
        ["时薪看板", "这段时间的支出折合几个工作日、占了多少工作时间，外加近一年每月时薪的柱状图。账单详情里每笔支出也会显示「≈ 3.5 小时工作」。", "Hours card", "How many workdays your spending took, its share of your working time, and a year of monthly hourly rates. Every expense's detail page shows \"≈ 3.5 hours of work\" too."],
        ["想买的东西值几小时（Pro）", "把想买的东西列进清单，每样都标着要上多久的班，可以改、可以删。", "Wish list in hours (Pro)", "List what you're thinking of buying; each item shows how many hours of work it costs. Edit or delete anytime."],
        ["记账时看工时（Pro）", "记账面板里，金额旁边直接显示这笔要工作多久；设置里可以关掉。", "Hours while adding (Pro)", "See how long an expense takes to earn right next to the amount in the entry panel. Can be turned off in Settings."],
        ["AA 逐人录入", "不知道总额也能分：每人填自己点了多少，合计自动填回金额；服务费、税费按各人点的多少比例摊进去，零头算你的。", "Split by what each person had", "No total yet? Enter what each person ordered and the sum becomes the amount. Service charge and tax are shared in proportion to what each person had; leftover cents go to you."],
        ["导入模板与 AI 转格式", "导入页新增一张 Coast 一定认得的模板表，可以存成文件；还有一段能一键复制的提示词：把它和原来的账单（PDF、截图、表格都行）一起发给 AI，拿回模板格式的 CSV 就能导入。", "Import template and AI conversion", "The import page now has a template Coast always recognizes, which you can save as a file, plus a one-tap prompt: send it to an AI along with your old statement (PDF, screenshot or spreadsheet) and import the CSV it returns."],
        ["分账中心能回看、能撤销", "新增「已结清」记录；标错了可以只撤销某一个人的结清；可以设默认收款账户，结算时不用每次选。", "Split Center: history and undo", "A new Settled tab; undo a single person's settlement; set a default receiving account so you don't pick one every time."],
      ] },
      { title: ["改进", "Improved"], items: [
        ["AA 合成一套", "原来记账面板里的「快速 AA」和长按「＋」的 AA 分账是两套，待收还分在两个地方。现在只有一套，在记账面板里点「AA 分账」就能分，长按「＋」选 AA 也是打开记账面板。旧的快速 AA 账单会自动转成新版，已收回的钱一分不变。", "Split bills, unified", "The in-panel Quick Split and the long-press split used to be separate, with money owed tracked in two places. Now there's one: tap Split Bill in the entry panel (long-press + opens the same panel). Old Quick Split entries convert automatically, with money already received untouched."],
        ["AA 支持外币", "分账跟着记账面板的币种走，出国聚餐不再被记成人民币。", "Splits in any currency", "Splits follow the entry panel's currency — dinners abroad are no longer recorded in CNY."],
        ["记账面板功能行平铺", "账户、报销、AA、分期、组合支付、小费……全部平铺在一行，左右滑，最后是「自定义」；开着的功能统一显示对号和状态（如「AA·4人」「12 期」），不用再点「更多」。", "Entry options laid out flat", "Account, Reimburse, Split Bill, Installments, Combined Payment, Tip and more sit in one scrollable row, with Custom at the end. Active options all show a check and their status (\"Split · 4 people\", \"12 payments\") — no more \"More\" menu."],
        ["账户选择更紧凑", "两列小方块，半屏就能看到十来个账户，点一下即选中。", "A more compact account picker", "Two columns of tiles — a dozen accounts at a glance, one tap to pick."],
        ["组合支付更顺手", "只列用到的账户，可以添加、删除，一键补齐差额。", "Easier combined payments", "Only the accounts you use, add or remove them, and fill the remaining amount in one tap."],
        ["小费、服务费、税费常用比例一点即得", "原来的滑杆换成常用比例按钮，也可以直接输金额。", "One-tap tip, service and tax", "Common percentages replace the slider; you can still type an amount."],
        ["AA、分期、组合支付、附加项面板样式统一", "", "Consistent sheets for splits, installments, combined payments and extras", ""],
      ] },
      { title: ["修复", "Fixed"], items: [
        ["组合支付金额、分期手续费、转账手续费输入算式（如 100+50）后被当成 0", "", "Combined-payment amounts and installment/transfer fees entered as arithmetic (e.g. 100+50) were saved as 0", ""],
        ["编辑「别人付」的 AA 账单后，我的份额变成全额", "", "Editing a split someone else paid set your share to the full amount", ""],
        ["AA 外币账单被按人民币记录", "", "Foreign-currency splits were recorded in CNY", ""],
      ] },
    ],
  },
  {
    v: "1.0.5",
    date: ["2026 年 9 月", "Sep 2026"],
    intro: [
      "报销终于能「后退」了；账单列表的标题和副标题由你定；触感反馈更讲究；冷启动和切页更稳。",
      "Reimbursements can finally go back. You decide what each entry's title and subtitle show. Haptics got more deliberate, and launch and tab switching are steadier.",
    ],
    sections: [
      { title: ["新增", "New"], items: [
        ["报销能后退", "报销中心里可以对一笔或一批账单选「不报销」，误点几秒内能撤销；已报销的账单也能点进去修改或重新挂回待报销。只有一条规则：不报销只处理还没收回的部分，已到账的钱一分不动。", "Reimbursements can go back", "In the Reimbursement Center, mark one or many entries as Don't Reimburse and undo within seconds; reimbursed entries can be opened, edited or put back to pending. One rule: only the part not yet received is touched — money already in your account never changes."],
        ["账单列表自定义", "标题显示备注还是二级分类，副标题里的备注、一级分类、二级分类各自开关，设置时实时预览。设置 → 记账偏好 → 账单列表显示。", "Customize the entry list", "Choose whether the title shows the note or the subcategory; toggle note, category and subcategory in the subtitle, with a live preview. Settings → Entry Preferences → List Display."],
        ["方向感的触感", "FIRE 试算滑块按有利 / 不利方向给不同的震动和颜色；撤销、删除各有自己的反馈。", "Directional haptics", "The FIRE what-if sliders vibrate and color differently for favorable vs. unfavorable moves; undo and delete have their own feedback."],
      ] },
      { title: ["改进", "Improved"], items: [
        ["冷启动和切页更稳", "首页、资产、数据三页不再「先画一版再跳一下」；顶部卡片出来就是最终数字；iCloud 同步期间的卡顿明显减少。", "Steadier launch and tab switching", "Home, Assets and Data no longer draw once and jump; the top card shows final numbers from the first frame; stutter during iCloud sync is much reduced."],
        ["切换标签只震一次", "原来点一下会震两下，点「+」会震四下。", "Tab switches vibrate once", "They used to vibrate twice — four times on +."],
        ["首页第二张卡改叫「财务自由目标」", "与 FIRE 页「距离财务自由」用词一致。", "Home card renamed \"Financial Freedom Goal\"", "Matches the wording on the FIRE tab."],
        ["语言设置移到「通用」", "", "Language setting moved to General", ""],
        ["模块与排序页的图标与卡片头一致", "", "Module icons now match the card headers", ""],
      ] },
      { title: ["修复", "Fixed"], items: [
        ["AA 结清的账单被算成「剩余自付」", "", "Settled split bills counted as \"self-paid remainder\"", ""],
        ["资产变化图的零线与柱脚错开", "", "Zero line on the asset-change chart misaligned with the bars", ""],
        ["批量删除账单震动两次", "", "Batch delete vibrated twice", ""],
        ["报销中心勾选后从面板取消标记，底栏残留", "", "Bottom bar lingered after unmarking a selected entry from its sheet", ""],
        ["截图记账入口暂时下线，标为「施工中」", "", "Screenshot Capture is temporarily offline, marked Under Construction", ""],
      ] },
    ],
  },
  {
    v: "1.0.4",
    date: ["2026 年 9 月", "Sep 2026"],
    intro: [
      "标签从「只能打」升级到「能改、能归档、能看花了多少」；多币种转为免费；图表统一了一遍。",
      "Tags grow up: rename, archive, and see where each tag's money went. Multi-currency is now free. Charts got a consistency pass.",
    ],
    sections: [
      { title: ["新增", "New"], items: [
        ["标签升级", "标签能改名、合并、归档、加图标了。数据页 → 标签卡 → 管理。", "Tags, upgraded", "Rename, merge, archive and add icons. Data tab → Tags card → Manage."],
        ["标签详情", "点任一标签，按月 / 年 / 全部看这个标签的支出、笔数和跨月柱图；下方「花在哪」按分类列出金额和占比，待报销也算进去。", "Tag detail", "Tap any tag to see its spending, entry count and a month-by-month bar chart; \"Where it went\" below breaks it down by category, pending reimbursements included."],
        ["多币种转为免费", "多币种账户与每日汇率不再需要 Pro。", "Multi-currency is now free", "Multi-currency accounts and daily rates no longer require Pro."],
        ["净资产卡新增三项", "投资占比、月均支出、应急金能撑几个月。资产页顶部卡片。", "Three new net-worth metrics", "Investment share, average monthly spending, and how many months your emergency fund covers. Top card on the Assets tab."],
        ["负债水位有了档位", "健康 / 稳健……以及离下一档还有多远。", "Debt level tiers", "Healthy, Steady… and how far to the next one."],
        ["设置页新增入口", "使用指南、FAQ、更新日志一键直达。", "Links in Settings", "Guide, FAQ and changelog, one tap away."],
      ] },
      { title: ["改进", "Improved"], items: [
        ["图表统一", "实色柱、超阈值换色、真零基线、柱宽封顶，各页图表同一套画法。", "Charts, unified", "Solid bars, threshold colors, a true zero baseline, capped bar width — one style across every tab."],
        ["动效更利落", "29 处动画曲线改回统一档位；开启「减弱动态效果」后只淡入不位移。", "Snappier motion", "29 animations back on the standard curves; with Reduce Motion on, cards fade in without moving."],
      ] },
      { title: ["修复", "Fixed"], items: [
        ["年视图里月份标签与柱子错位、折线末端不到当月（iOS 27）", "", "Month labels misaligned with bars in year view, and the line ending short of the current month (iOS 27)", ""],
        ["关掉设置弹窗后底部标签栏发灰", "", "Tab bar stayed dimmed after closing Settings", ""],
        ["iCloud 同步把已报销的 AA 账单清成未报销", "", "iCloud sync reset settled split bills to unsettled", ""],
        ["自动备份漏了五张表和四处字段", "", "Automatic backups missed five tables and four fields", ""],
        ["英文界面里露出半句中文", "", "Stray Chinese text in the English interface", ""],
      ] },
    ],
  },
  {
    v: "1.0.3",
    date: ["2026 年 9 月", "Sep 2026"],
    intro: [
      "AA 分账上线，iPad 和 Mac 有了大屏版，全 App 再提一次速。",
      "Split bills arrive, iPad and Mac get a big-screen layout, and the whole app gets faster again.",
    ],
    sections: [
      { title: ["新增", "New"], items: [
        ["AA 分账", "多人分摊一笔账，平均、按金额、按比例都行；我付了等别人还、别人付了我来还，两个方向都能记。分账中心按人列出待收待付，单笔或一键结清，账户余额自动同步。", "Split Bills", "Split an expense evenly, by amount or by percentage — whether you paid or someone else did. Split Center groups what you're owed and what you owe by person; settle one or all, and account balances update automatically."],
        ["iPad 与 Mac", "支持 iPad，Mac 上窗口可自由缩放；大屏用侧边栏导航，数据页和 FIRE 页卡片分两列。", "iPad & Mac", "Now on iPad, with a resizable window on Mac; sidebar navigation and two-column cards on larger screens."],
        ["长按加号", "直接选记一笔、用模板，或发起 AA。", "Long-press +", "Log an entry, use a template, or start a split."],
      ] },
      { title: ["改进", "Improved"], items: [
        ["金额输入", "从 0 开始，输入多少显示多少，不再自动补 .00。", "Amount entry", "Starts at 0 and shows exactly what you type — no more automatic .00."],
        ["设置入口统一", "四个页面右上角都能直接进设置。", "Settings, everywhere", "One tap from the top-right of every tab."],
        ["更快更顺", "切换页面、滑动列表、打开记账面板都更快。", "Faster", "Quicker tab switching, smoother scrolling, a faster entry sheet."],
        ["记账面板里的就地拆账改名为「快速 AA」", "", "The in-entry split is now called \"Quick Split\"", ""],
        ["自动备份包含按月单独设置的预算", "", "Automatic backups now include budgets set for individual months", ""],
      ] },
      { title: ["修复", "Fixed"], items: [
        ["备注只有空格时，账单标题显示为空白", "", "Blank entry titles when a note contained only spaces", ""],
        ["小屏上记账金额「符号大、数字小」", "", "Large currency symbol with small digits on small screens", ""],
        ["iOS 26 上长按加号没有反应", "", "Long-press on + not responding on iOS 26", ""],
        ["Coast FIRE 提示里露出格式符号", "", "Formatting symbols showing in a Coast FIRE tip", ""],
      ] },
    ],
  },
  {
    v: "1.0.2",
    date: ["2026 年 9 月", "Sep 2026"],
    intro: [
      "修复 App Store 会员购买相关的问题。已经买过的不用再买一次。",
      "Fixes for membership purchases on the App Store. If you already bought it, you never need to buy it again.",
    ],
    sections: [
      { title: ["修复", "Fixed"], items: [
        ["会员购买与恢复", "", "Membership purchase and restore", ""],
      ] },
    ],
  },
  {
    v: "1.0.1",
    date: ["2026 年 9 月", "Sep 2026"],
    intro: [
      "上线后的第一轮修补：钱算错的地方一个不留，字太小的地方全库排查，计划类的东西收进一个页面。",
      "First round after launch: every miscounted number fixed, tiny text hunted down app-wide, and everything plan-shaped on one screen.",
    ],
    sections: [
      { title: ["新增", "New"], items: [
        ["计划中心", "周期账单、分期、贷款合成一个页面。贷款每期自动拆成利息 + 本金，建贷款时顺手建出负债账户，支持提前还款。", "Plan Center", "Recurring bills, installments and loans on one screen. Loan payments split into interest + principal, a liability account is created with the loan, early repayment supported."],
        ["报销可回头", "已记的每一笔报销都看得见，能改能删。", "Reimbursements you can revisit", "Every recorded reimbursement is visible, editable and deletable."],
        ["常买清单筛选", "按一二级分类筛，账单详情也能看这件东西的常买记录。", "Repeat-buy filters", "Filter by category; an entry's detail page shows repeat-buy history for that item."],
        ["图表默认改列表", "两张易误读的图改成能直接比大小的列表，图形退为可选。", "Lists first", "Two easy-to-misread charts now default to sortable lists, with the chart optional."],
      ] },
      { title: ["改进", "Improved"], items: [
        ["设置页重做", "会员卡补回层次，设置行图标不再又小又细。", "Settings redesigned", "The membership card has hierarchy again; settings icons are no longer tiny."],
        ["超小字全库排查", "14 处会掉到 11pt 以下的文字全部收回可读档位。", "Tiny text, app-wide", "14 places that could drop below 11pt are back at readable sizes."],
        ["首页与资产页对齐", "主角卡不再错开，资产卡表头不再跳，进度环入场干净。", "Home and Assets polish", "Hero cards line up, the assets header stops jumping, the progress ring enters cleanly."],
        ["折线全部圆滑", "", "Smooth line charts", ""],
      ] },
      { title: ["修复", "Fixed"], items: [
        ["兑换码换来的永久解锁，冷启动后丢失", "", "Lifetime unlocks from offer codes lost after a cold start", ""],
        ["订阅查询通道失灵时，付费用户被锁在外面", "", "Subscribers locked out when one entitlement query failed", ""],
        ["退款不指定账户时静默吃掉一笔净资产", "", "A refund with no account silently removed net worth", ""],
        ["编辑收入丢分类；币种列表美元出现三次", "", "Editing income lost its category; USD listed three times", ""],
        ["改已有账单的币种不生效", "", "Changing an entry's currency didn't stick", ""],
        ["金额键盘在预填值后续写：200 按 4 得到 2004", "", "Keypad appended to prefilled amounts: 200 then 4 gave 2004", ""],
        ["输入法候选词丢失；进后台再回来输入没了", "", "Pending IME text dropped; input lost after backgrounding", ""],
        ["计划编辑 31 号锚点漂月漂年；删贷款计划留下孤儿账户", "", "Day-31 anchors drifted; deleting a loan plan left an orphan account", ""],
        ["计划中心周期账单显示假 100%", "", "Plan Center showed a false 100% on recurring cards", ""],
        ["储蓄率卡：柱子画了全历史、正值颜色不对、均线画错", "", "Savings-rate card drew all history, wrong positive color, wrong average line", ""],
      ] },
    ],
  },
  {
    v: "1.0",
    date: ["2026 年 8 月", "Aug 2026"],
    intro: [
      "首个正式版本。记账只是输入手段，真正回答的问题是「我离财务自由还有多远」。",
      "The first release. Tracking spending is the input; the real question is \"how far am I from financial freedom?\"",
    ],
    sections: [
      { title: ["记账", "Tracking"], items: [
        ["快速记账", "任意页面一键唤起，三步搞定；支持分期、手续费、AA 分摊、借入借出。", "Quick Add", "One tap from any screen, three steps; installments, fees, splits, IOUs."],
        ["周期账单", "自动发现重复消费，一次设置每月自动入账。", "Recurring", "Detects repeat spending; set once, logged monthly."],
        ["CSV 导入", "支付平台和其他记账工具导出的 CSV / XLSX 一键导入，自动匹配分类、去重、识别转账。", "CSV import", "Import CSV / XLSX from payment platforms and other tools; auto-categorize, dedupe, detect transfers."],
        ["分期中心", "已还多少、还剩多少、每期金额与手续费。", "Installments", "Paid, remaining, per-period amount and fees."],
      ] },
      { title: ["数据", "Insights"], items: [
        ["月度数据面板", "收支趋势、分类环形图、预算执行率、储蓄率。", "Monthly dashboard", "Trends, category donut, budget progress, savings rate."],
        ["预算", "按分类设预算，超支在账单页标红。", "Budgets", "Per-category budgets; overspend flagged in the list."],
        ["日历视图", "每天标记有无账单，点开看当日明细。", "Calendar", "Daily markers with tap-through detail."],
      ] },
      { title: ["资产", "Assets"], items: [
        ["资产快照", "每月记录余额，自动生成净资产曲线；多币种自动折算。", "Snapshots", "Monthly balances build a net worth curve; multi-currency converted."],
        ["资产类型", "现金、投资、负债按类别汇总。", "Asset types", "Cash, investments, liabilities aggregated by type."],
      ] },
      { title: ["FIRE", "FIRE"], items: [
        ["FI 仪表盘", "Lean FI / 标准 FI 与进度，追踪 Coast FIRE、Barista FIRE。", "FI dashboard", "Lean / Standard FI with progress; Coast and Barista FIRE."],
        ["储蓄率", "当月 + 12 月移动平均。", "Savings rate", "This month plus 12-month average."],
        ["被动收入覆盖率", "到 100% 就是不用上班的那一天。", "Passive coverage", "At 100%, you no longer need a paycheck."],
      ] },
      { title: ["其他", "More"], items: [
        ["iCloud 同步、JSON 备份与恢复", "", "iCloud sync, JSON backup and restore", ""],
        ["深色模式、多主题、中英双语", "", "Dark mode, themes, bilingual", ""],
        ["自定义分类与二级分类、常买小票", "", "Custom categories with subcategories, frequent purchases", ""],
        ["无账号、无服务器、无追踪", "", "No account, no server, no tracking", ""],
      ] },
    ],
  },
]

/** 开发计划：写在更新日志顶部。只写大功能和它的思路，不写修修补补；
 *  免费 / 会员的划分是产品决定（2026-09-21 定案），不是按实现难度分的 */
const ROADMAP: { tier: "free" | "pro"; zh: [string, string]; en: [string, string] }[] = [
  { tier: "pro", zh: ["AI 分析", "不是把数字再念一遍，而是替你读懂它：「本月弹性支出比均值多 ¥2,400，自由日往后推了 11 天」；哪一笔偏离了你的习惯、哪个分类在悄悄长大，它先看见。想问什么就问：「去年在衣服上花了多少」，直接给答案，不用翻账。"], en: ["AI insights", "Not a recap of numbers — a read on what they mean: \"flexible spending ran ¥2,400 over your average this month; your freedom date moved 11 days.\" It spots the entry that broke your pattern and the category quietly growing. Ask anything — \"how much on clothes last year?\" — and get the answer, not a spreadsheet."] },
  { tier: "free", zh: ["多维度分析", "分类、账户、标签、时段，任意两个维度交叉着看：出差标签下的餐饮，信用卡上的固定支出，今年 vs 去年同期。同一份账，想从哪个角度切都行——数据本来就是你的，怎么看也该由你定。"], en: ["Analysis in every dimension", "Cross any two of category, account, tag and period: dining under the Business Trip tag, fixed costs on the credit card, this year against last. One ledger, any angle — it's your data; how you look at it should be your call."] },
  { tier: "pro", zh: ["家庭共享账本", "两个人一本账，一个自由日。各记各的，合起来看；谁付了什么、家里的净资产、离目标还有多远，两台手机上是同一个数——通过 iCloud 共享，数据仍然不经过任何服务器。"], en: ["Shared household ledger", "Two people, one ledger, one freedom date. Log separately, see it together: who paid what, the household's net worth, how far to go — the same numbers on both phones, shared through iCloud with no server in between."] },
  { tier: "free", zh: ["储蓄目标", "自由日太远，中间得有里程碑：六个月的应急金、一笔首付、下一次旅行。每个目标一条进度、一个日期，和总目标用同一套算法——你会知道这个月的每一笔存款，具体在推动哪一个。"], en: ["Savings goals", "Freedom is far; you need milestones on the way: six months of emergency fund, a down payment, the next trip. Each goal gets its own progress and date, on the same math as the big one — so you know exactly which goal this month's savings just moved."] },
  { tier: "free", zh: ["AA 分账：拍照识别", "一张小票拍下来，菜品自动逐行认出，谁点了什么勾一下就分好——不用再手动敲每一项。识别在手机本地完成，不上传。"], en: ["Split bills from a photo", "Snap the receipt, every line item is recognised, tick who had what and the split is done — no more typing each item. Recognition runs on your phone; nothing is uploaded."] },
]

function Roadmap() {
  const { t, lang } = useLang()
  return <details className="release-roadmap" id="roadmap"><summary>{t("接下来的计划", "What is next")}<ChevronDown size={19} /></summary><p>{t("计划会随开发进度调整，顺序不代表上线先后。", "Plans evolve as development progresses; their order is not a release schedule.")}</p><div>{ROADMAP.map(item => <section key={item.zh[0]}><h3>{lang === "zh" ? item.zh[0] : item.en[0]}<span>{item.tier === "pro" ? "Pro" : t("免费", "Free")}</span></h3><p>{lang === "zh" ? item.zh[1] : item.en[1]}</p></section>)}</div><a href={`${BASE}contact.html`}>{t("告诉我你的想法", "Share your ideas")}<ArrowRight size={15} /></a></details>
}

function VersionNav({ selected, onPick }: { selected: string; onPick?: () => void }) {
  const { t } = useLang()
  return <nav className="release-version-nav" aria-label={t("选择版本", "Choose a version")}>{VERSIONS.map(item => <a key={item.v} href={`#v${item.v}`} aria-current={item.v === selected ? "page" : undefined} onClick={onPick}><span>{item.v}</span>{item === VERSIONS[0] && <small>{t("最新", "Latest")}</small>}</a>)}</nav>
}

function versionFromHash() { return VERSIONS.find(item => `#v${item.v}` === location.hash)?.v ?? VERSIONS[0].v }

export default function Changelog() {
  const { t, lang } = useLang()
  const z = lang === "zh"
  const [selected, setSelected] = useState(versionFromHash)
  useEffect(() => { const update = () => { if (location.hash !== "#roadmap") setSelected(versionFromHash()) }; window.addEventListener("hashchange",update); return () => window.removeEventListener("hashchange",update) }, [])
  const current = VERSIONS.find(item => item.v === selected)!
  // 合并发布的版本一起展示，旧版本的独立链接仍可直接打开。
  const releases = [current, ...VERSIONS.filter(item => item.v === current.includes)]
  const [sheetOpen, setSheetOpen] = useState(false)
  const contentsFocus = useRef<HTMLHeadingElement>(null)
  const previousVersion = useRef(selected)
  useEffect(() => {
    if (previousVersion.current === selected) return
    previousVersion.current = selected
    document.getElementById("release-reading")?.scrollIntoView({ block: "start", behavior: "instant" })
  }, [selected])
  return <><Header /><main className="release-page editorial-page">
    <header className="editorial-masthead"><h1>{t("更新日志", "Changelog")}</h1><p>{t("每一次更新，都让记账更顺手。", "Every update makes tracking feel a little better.")}</p></header>
    <div className="release-layout">
      <aside className="release-sidebar"><div className="manual-sidebar-inner"><p className="release-directory-label">{t("版本记录", "Version history")}</p><VersionNav selected={selected} /></div></aside>
      <div className="release-reading" id="release-reading">
        <div className="release-mobile-directory"><Sheet open={sheetOpen} onOpenChange={setSheetOpen}><SheetTrigger render={<Button variant="outline" className="w-full justify-start gap-2" />}><ListTree size={17} />{t("版本", "Version")} · {selected}</SheetTrigger><SheetContent side="left" className="w-80 overflow-y-auto" initialFocus={contentsFocus}><SheetHeader><SheetTitle ref={contentsFocus} tabIndex={-1}>{t("版本记录", "Version history")}</SheetTitle></SheetHeader><div className="px-4 pb-6"><VersionNav selected={selected} onPick={() => setSheetOpen(false)} /></div></SheetContent></Sheet></div>
    {releases.map(ver => (
      <article className="release-article" key={ver.v}>
        <header className={`release-opening ${ver.screen ? "has-phone" : ""}`}><div><p className="release-date">{z ? ver.date[0] : ver.date[1]}</p><h2>Coast {ver.v}</h2><p className="release-intro">{z ? ver.intro[0] : ver.intro[1]}</p></div>{ver.screen && <div className="release-phone"><Device src={screen(ver.screen,lang)} alt={t("Coast 界面", "Coast app interface")} width={174} /></div>}</header>
        <div className="release-sections">{ver.sections.map(group => <section key={group.title[0]}><h3>{z ? group.title[0] : group.title[1]}</h3><div>{group.items.map(item => <div className="release-item" key={item[0]}><h4>{z ? item[0] : item[2]}</h4>{(z ? item[1] : item[3]) && <p>{z ? item[1] : item[3]}</p>}</div>)}</div></section>)}</div>
      </article>
    ))}
    <Roadmap />
      </div>
    </div>
  </main><Footer /></>
}

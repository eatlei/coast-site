import { DocPage } from "@/components/site/Shell"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { MAIL, useLang } from "@/lib/i18n"

export default function Privacy() {
  const { lang } = useLang()
  const H = ({ children }: { children: React.ReactNode }) => <h2 className="mb-2 mt-8 text-xl font-semibold">{children}</h2>
  const P = ({ children }: { children: React.ReactNode }) => <p className="leading-relaxed text-muted-foreground">{children}</p>
  const UL = ({ items }: { items: React.ReactNode[] }) => <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed text-muted-foreground">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>
  const mail = <a href={`mailto:${MAIL}`} className="text-primary hover:underline">{MAIL}</a>
  const apple = <a href="https://www.apple.com/legal/privacy/" rel="noopener" className="text-primary hover:underline">{lang === "zh" ? "隐私政策" : "privacy policy"}</a>

  const rc = <a href="https://www.revenuecat.com/privacy/" rel="noopener" className="text-primary hover:underline">{lang === "zh" ? "隐私政策" : "privacy policy"}</a>

  const ds = <a href={`https://cdn.deepseek.com/policies/${lang === "zh" ? "zh-CN" : "en-US"}/deepseek-privacy-policy.html`} rel="noopener" className="text-primary hover:underline">{lang === "zh" ? "隐私政策" : "privacy policy"}</a>
  const dsTerms = <a href={`https://cdn.deepseek.com/policies/${lang === "zh" ? "zh-CN" : "en-US"}/deepseek-open-platform-terms-of-service.html`} rel="noopener" className="text-primary hover:underline">{lang === "zh" ? "开放平台服务协议" : "platform terms"}</a>

  if (lang === "en") return (
    <DocPage title="Coast Privacy Policy" subtitle="Effective date: December 29, 2026">
      <Alert><AlertTitle>The short version: we do not keep your ledger, and Coast AI only runs if you agree.</AlertTitle><AlertDescription>Your ledger is stored on your device and in your personal iCloud private database, where we cannot see it. Coast AI is optional and off until you agree to it: once it is on, your questions and the ledger data needed to answer them are sent to DeepSeek through Coast's server, which does not keep them (see "Coast AI"). Without Coast AI, what leaves your device is limited to purchase statistics, public lookups and holding codes — never amounts or quantities.</AlertDescription></Alert>
      <H>What data we collect</H>
      <P>Coast has no account system and contains no advertising or tracking SDKs. The only server we run is the one behind Coast AI. Everything you record in the app — transactions, accounts, budgets, holdings, categories and settings — is stored in:</P>
      <UL items={["local storage on your device;", <>your own iCloud private database and iCloud key-value storage (if you enable iCloud sync). iCloud data is managed by Apple under its {apple}, is accessible only to your Apple account, and cannot be read by Coast's developer.</>]} />
      <P>What is sent over the network is described under "Coast AI" and "Network requests".</P>
      <H>Coast AI (optional, version 1.2.0 and later)</H>
      <P>Coast AI answers questions about your ledger, turns what you say or type into entries, and re-reads the text of a payment screenshot when your phone is unsure. It is off until you tap "Agree and Turn On" and is part of Coast Pro.</P>
      <UL items={[
        <><b>What is sent</b> — what you type or say (as text), recent messages in the same chat, today's date, your language and main currency, and the ledger data needed for that answer. Depending on the question, that can include entry dates, amounts, categories, tags and notes or merchant names, and budget, net-worth and FIRE figures. For screenshots, only the recognised text is sent, with long card, order and phone numbers removed. When you import entries, something is sent only after you tap an AI button or choose screenshots to read, with the same numbers removed: the header and first few rows of a file whose columns can't be recognised; the text recognised in transaction-list screenshots and scanned statements; or, for matching, the category, account and merchant names that aren't matched yet together with the names of your existing categories and accounts. Matching does not send amounts or dates, and merchant names that look like a person's name are left out.</>,
        <><b>What is not sent</b> — your whole ledger, original screenshots and scanned pages, voice recordings (speech is turned into text on your phone) and the content of payment notifications.</>,
        <><b>Who receives it</b> — Coast's server, located in mainland China, passes it to DeepSeek (Hangzhou DeepSeek Artificial Intelligence Co., Ltd.), which generates the answer. DeepSeek also receives an identifier that we derive from your purchase, or from the device key in beta versions used without a membership; it does not contain your name, Apple account or purchase number. DeepSeek stores data in mainland China and handles it under its own {ds} and {dsTerms}, which may include using it to improve its services. Please don't put information you want kept private, such as ID or card numbers, into your questions.</>,
        <><b>What Coast's server keeps</b> — not your questions, the answers or your ledger data. To check that you are a member and to apply usage limits, it receives your signed Apple purchase record and a device key made by Apple's App Attest. It keeps the derived identifier, the device's public key, and the number and cost of your requests, until you ask us to delete them. Operating logs hold the identifier, result, duration and usage and are overwritten as they fill up; web-access logs include your IP address and are kept for about 10 days.</>,
        <><b>Your choices</b> — turn Coast AI off in Settings → Coast AI at any time and nothing more is sent. Screenshot assistance has its own switch there. Chat history stays on your device and can be cleared there. To delete what the server keeps, email us at the address below.</>,
      ]} />
      <P>Answers are generated by AI and can be wrong. Totals are calculated by Coast on your device. An amount read by AI is saved only after you confirm it; with automatic screenshot capture, a merchant or category filled in by AI may be saved directly, and you can change it afterwards.</P>
      <H>Network requests</H>
      <UL items={[
        <><b>Exchange rates</b> — fetches public currency exchange rates to convert multi-currency accounts. Contains no personal information or device identifiers.</>,
        <><b>Investment prices</b> — if you have holdings with a security or fund code, Coast looks up their prices once a day, the first time you open the app that day (you can turn this off on the "Update price" page). It also looks up prices when you tap "Look Up Prices by Ticker" or enter a code while recording a trade, and can fetch past month-end closing prices to fill in earlier months. Coast sends just the codes (e.g. 600519) to Tencent Finance's public quote services. No ledger data, amounts, holdings or device identifiers are sent.</>,
        <><b>App icon search</b> — only when you search for an app icon while choosing an account icon. Coast sends just your search term to Apple's App Store search service and downloads the icon image from Apple.</>,
        <><b>Purchase statistics</b> — Coast uses RevenueCat, a third-party service, to understand subscriptions (trial conversion, renewals, refunds). It receives a random anonymous ID and your Coast purchase records (product, time, price, trial / renewal / refund status). It receives none of your transactions, accounts or asset data, and nothing is used for advertising or tracking. See RevenueCat's {rc}.</>,
      ]} />
      <H>System permissions</H>
      <UL items={[<><b>Notifications</b> — used only for reminders you turn on, such as the monthly asset-snapshot reminder, "recorded" confirmations from Quick Capture, cooling-off reminders in the spend simulator, investment-plan due dates, and a reminder before a free trial ends. You can turn them off in Settings at any time.</>, <><b>Photo library (add only)</b> — used only to save a share image to your photo library when you explicitly choose to. Coast requests add-only access and does not browse your library.</>, <><b>Photos you choose</b> — when you attach photos to a bill note, you pick them in the system photo picker; Coast receives only the photos you select, without photo-library permission. They are stored with that bill on your device and in your iCloud.</>, <><b>Screenshot capture</b> — screenshots you send to Coast (for example through Shortcuts) are read on your device with Apple's Vision text recognition. Screenshots are never uploaded. The recognised text is not uploaded either, unless you have enabled Coast AI and its screenshot assistance, in which case text your phone is unsure about is sent as described under "Coast AI". A screenshot is kept with the bill only if you turn on "Attach screenshot to entry".</>, <><b>Microphone</b> — used only while you are speaking an entry or a question. Speech is turned into text on your device; recordings are not uploaded or kept.</>]} />
      <H>Purchases</H>
      <P>Coast Pro subscriptions and the lifetime purchase are handled entirely through Apple's In-App Purchase. Payment is processed by Apple; we never see your payment information.</P>
      <H>Children's privacy</H>
      <P>Coast is not directed at children and does not knowingly collect personal information from them. Coast AI should be used by children only with a parent's or guardian's consent.</P>
      <H>Changes to this policy</H>
      <P>If this policy changes, we will update this page and revise the effective date.</P>
      <H>Contact</H>
      <P>For any privacy questions, email {mail}.</P>
    </DocPage>
  )
  return (
    <DocPage title="Coast 隐私政策" subtitle="生效日期：2026 年 12 月 29 日">
      <Alert><AlertTitle>一句话版本：我们不保存你的账本；Coast AI 要你同意才启用。</AlertTitle><AlertDescription>账本存在你自己的设备与你个人的 iCloud 私有数据库中，我们看不到。Coast AI 是可选功能，你同意之前不会启用；启用后，你的问题和回答要用到的账目会经 Coast 的服务器发给 DeepSeek，我们的服务器不保存这些内容（见「Coast AI」）。不用 Coast AI 时，会离开你设备的只有购买统计、公开信息查询和持仓代码，不含金额和数量。</AlertDescription></Alert>
      <H>我们收集哪些数据</H>
      <P>Coast 没有账号系统，不含任何广告或追踪 SDK。我们只为 Coast AI 运行一台服务器。你在 App 中记录的账单、账户、预算、持仓、分类和设置等数据保存在：</P>
      <UL items={["你的设备本地；", <>你自己的 iCloud 私有数据库和 iCloud 键值存储（如果你开启了 iCloud 同步）。iCloud 数据由 Apple 按其{apple}管理，仅你本人的 Apple 账户可以访问，Coast 的开发者无法读取。</>]} />
      <P>哪些内容会通过网络发出，见下方「Coast AI」和「网络请求」。</P>
      <H>Coast AI（可选，1.2.0 及以后版本）</H>
      <P>Coast AI 可以回答关于账本的问题、把你说的或打的一句话整理成账单，也能在手机没认准付款截图时把图里的文字再读一遍。它属于 Coast Pro，你点「同意并启用」之前不会启用。</P>
      <UL items={[
        <><b>会发送什么</b>：你打的字或说的话（已转成文字）、同一段对话里最近的几轮内容、当天日期、语言和主币种，以及回答要用到的账目。按问题不同，可能包括账单的日期、金额、分类、标签、备注或商户名，以及预算、净资产、FIRE 进度这类汇总数字。截图只发送识别出的文字，其中的卡号、订单号、手机号等长串号码会先去掉。导入账单时，你点了 AI 按钮或选了要读的截图才会发送，长串号码同样先去掉：认不出的表格发表头和前几行；账单列表的截图和扫描的流水发识别出的文字；帮你对应时发还没对上的分类名、账户名、商户名，以及你现有的分类名和账户名，不发金额和日期，像人名的商户也不发。</>,
        <><b>不会发送什么</b>：整本账本、截图和扫描件的原图、录音（语音在手机上转成文字）、付款通知的内容。</>,
        <><b>发给谁</b>：先到 Coast 位于中国大陆的服务器，再转给 DeepSeek（杭州深度求索人工智能基础技术研究有限公司）生成回答。DeepSeek 还会收到一个由你的购买记录算出的代号（测试版里没有会员时，由设备密钥算出），其中不含你的姓名、Apple 账户和购买编号。DeepSeek 在中国大陆存储数据，并按它自己的{ds}和{dsTerms}处理，其中可能包括用于改进它的服务。请不要在提问里写身份证号、银行卡号这类你不想外传的信息。</>,
        <><b>Coast 的服务器保存什么</b>：不保存你的问题、回答和账目。为了确认会员身份、限制使用次数，它会收到 Apple 签名的购买凭证，以及由 Apple App Attest 生成的设备密钥；保存的是上面说的代号、设备公钥、使用次数和费用，直到你要求删除。运行日志只有代号、结果、耗时和用量，写满后自动覆盖；访问日志含 IP 地址，保留约 10 天。</>,
        <><b>你可以怎么做</b>：随时在「设置 → Coast AI」里关闭，关闭后不再发送任何内容；截图辅助有单独的开关。聊天记录只存在你的设备上，可以在那里清空。想删除服务器上保存的信息，请发邮件到文末的地址。</>,
      ]} />
      <P>回答由 AI 生成，可能有误。合计等数字由 Coast 在你的设备上计算。AI 读出的金额，你确认后才会记账；截图自动记账时，AI 补上的商户和分类可能直接保存，之后可以修改。</P>
      <H>网络请求</H>
      <UL items={[
        <><b>汇率</b>：获取公开的货币汇率，用于多币种账户的折算。不包含任何个人信息或设备标识。</>,
        <><b>投资行情</b>：如果你记了带证券 / 基金代码的持仓，Coast 会在每天第一次打开 App 时自动查一次现价（可在「更新价格」页关掉）；你点「按代码查一遍现价」或记交易时输入代码，也会查询；补算过去月份时会查询历史月末收盘价。只发送代码本身（如 600519）到腾讯财经的公开行情接口，不包含任何账本数据、金额、持仓数量或设备标识。</>,
        <><b>App 图标搜索</b>：仅在你给账户选图标、主动搜索 App 时发出。只发送你输入的搜索词到 Apple 的 App Store 搜索接口，并从 Apple 下载图标图片。</>,
        <><b>购买统计</b>：Coast 使用第三方服务 RevenueCat 了解订阅情况（试用转化、续费、退款）。它收到的是一个随机的匿名 ID 和你在 Coast 内的购买记录（商品、时间、价格、是否试用 / 续费 / 退款），不包含你的任何账单、账户或资产数据，也不用于广告或跟踪。详见 RevenueCat 的{rc}。</>,
      ]} />
      <H>系统权限</H>
      <UL items={[<><b>通知</b>：仅用于你开启的提醒，例如每月更新资产快照、快捷记账「已记一笔」、消费模拟器冷静期到期、定投到期、免费试用到期前提醒，可随时在系统设置中关闭。</>, <><b>相册（仅添加）</b>：仅在你主动保存分享图时，向相册写入一张图片。Coast 只申请「添加」权限，不会浏览你的相册。</>, <><b>你选中的照片</b>：给账单笔记添加照片时，你在系统照片选择器里挑选，Coast 只拿到你选中的那几张，不需要相册权限；照片随账单保存在你的设备和 iCloud 中。</>, <><b>截图识别</b>：你发给 Coast 的截图（例如通过快捷指令）在手机本地用 Apple 的 Vision 文字识别处理，截图不会上传；识别出的文字也不会上传，除非你启用了 Coast AI 并打开截图辅助，这时手机没认准的文字会按「Coast AI」一节发送。只有你打开「把截图存进账单」时，截图才会随账单保存。</>, <><b>麦克风</b>：仅在你用语音记账或提问时使用，声音在设备上转成文字，录音不上传、不保存。</>]} />
      <H>购买</H>
      <P>Coast Pro 的订阅与买断均通过 Apple 的 App 内购买完成。支付由 Apple 处理，我们不接触你的任何支付信息。</P>
      <H>儿童隐私</H>
      <P>Coast 不面向儿童，也不会有意收集儿童的个人信息。未成年人使用 Coast AI 应先取得监护人同意。</P>
      <H>政策变更</H>
      <P>如本政策发生变更，我们会在此页面更新并调整生效日期。</P>
      <H>联系我们</H>
      <P>关于隐私的任何疑问，请发邮件至 {mail}。</P>
    </DocPage>
  )
}

import * as React from "react"
import { Languages, Menu, Monitor, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { getTheme, setTheme, type Theme } from "@/lib/theme"
import { APP_STORE, BASE, MAIL, X_HANDLE, X_URL, XHS_ID, XHS_NAME, asset, useLang, type Lang } from "@/lib/i18n"

const NAV = [
  // 功能、试算、定价原来各占一格，合成一个入口：首页本来就是一路往下读的产品介绍
  { href: `${BASE}#features`, zh: "产品介绍", en: "Product", home: true },
  // 常见问题、联系我各自是一页（faq.html / contact.html）；首页底部那两段还在，同一份内容
  { href: `${BASE}faq.html`, zh: "常见问题", en: "FAQ" },
  { href: `${BASE}guide.html`, zh: "使用手册", en: "Manual" },
  { href: `${BASE}changelog.html`, zh: "更新日志", en: "Changelog" },
  { href: `${BASE}contact.html`, zh: "联系我", en: "Contact" },
]

/** 右上角两个下拉：语言、亮暗模式。都是单选，选中项打勾 */
export function LangMenu() {
  const { lang, setLang, t } = useLang()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger nativeButton render={<Button variant="ghost" size="sm" className="h-8 gap-1.5 rounded-full border border-transparent px-3 text-xs font-medium text-muted-foreground hover:border-border/70 hover:bg-foreground/[0.04] hover:text-foreground" aria-label={t("语言", "Language")} />}>
        <Languages className="size-3.5" />{lang === "zh" ? "中文" : "EN"}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="rounded-xl">
        <DropdownMenuRadioGroup value={lang} onValueChange={(v) => setLang(v as Lang)}>
          <DropdownMenuRadioItem value="zh">中文</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="en">English</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const THEME_ICON = { auto: Monitor, light: Sun, dark: Moon } as const
export function ThemeMenu() {
  const { t } = useLang()
  const [theme, setThemeState] = React.useState<Theme>(() => (typeof window === "undefined" ? "auto" : getTheme()))
  const pick = (v: Theme) => { setTheme(v); setThemeState(v) }
  const Icon = THEME_ICON[theme]
  const label = { auto: t("自动", "Auto"), light: t("浅色", "Light"), dark: t("深色", "Dark") }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger nativeButton render={<Button variant="ghost" size="sm" className="h-8 gap-1.5 rounded-full border border-transparent px-3 text-xs font-medium text-muted-foreground hover:border-border/70 hover:bg-foreground/[0.04] hover:text-foreground" aria-label={t("外观", "Appearance")} />}>
        <Icon className="size-3.5" />{label[theme]}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="rounded-xl">
        <DropdownMenuRadioGroup value={theme} onValueChange={(v) => pick(v as Theme)}>
          <DropdownMenuRadioItem value="auto"><Monitor className="size-4" />{label.auto}</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="light"><Sun className="size-4" />{label.light}</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark"><Moon className="size-4" />{label.dark}</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function AppIcon({ className = "size-7 rounded-[8px]" }: { className?: string }) {
  return (
    <>
      <img src={`${asset("icon.png")}?v=1.1.8`} alt="" className={`${className} dark:hidden`} />
      <img src={`${asset("icon-dark.png")}?v=1.1.8`} alt="" className={`${className} hidden dark:block`} />
    </>
  )
}

export function AppleLogo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M16.37 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.8-3.5.8-.7 0-1.8-.8-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.5-1-2.5-3.6zM14.1 5.8c.6-.8 1.1-1.9.9-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1.1.1 2.1-.5 2.8-1.3z" />
    </svg>
  )
}

export function DownloadButton({ size = "default", className = "", full = false }: { size?: "sm" | "default" | "lg"; className?: string; full?: boolean }) {
  const { t } = useLang()
  const sizing = size === "lg"
    ? "h-12 px-6 text-[15px] font-semibold gap-2"
    : size === "sm"
      ? "h-8 px-3.5 text-[13px] font-medium gap-1.5"
      : "h-10 px-5 text-sm font-medium gap-2"
  return (
    <Button
      size={size}
      className={`coast-cta-btn rounded-full ${sizing} ${className}`}
      nativeButton={false}
      render={<a href={APP_STORE} rel="noopener" />}
    >
      <AppleLogo className={size === "lg" ? "size-4 -mt-0.5" : "size-3.5 -mt-0.5"} />
      {full ? t("App Store 免费下载", "Download on the App Store") : t("免费下载", "Download")}
    </Button>
  )
}

export function Header() {
  const { t } = useLang()
  const [scrolled, setScrolled] = React.useState(false)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const close = () => setMenuOpen(false)
  const pendingAnchor = React.useRef<string | null>(null)
  const pathname = typeof window === "undefined" ? "" : window.location.pathname
  const isActive = (href: string, home?: boolean) => {
    if (home) return pathname === BASE || pathname === `${BASE}index.html`
    return pathname === href
  }
  const onNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const [path, id] = href.split("#")
    const onHome = window.location.pathname === path || window.location.pathname === `${path}index.html`
    if (id && onHome) { e.preventDefault(); pendingAnchor.current = id }
    close()
  }
  const onMenuSettled = (open: boolean) => {
    const id = pendingAnchor.current
    if (open || !id) return
    pendingAnchor.current = null
    history.replaceState(null, "", `#${id}`)
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
  }
  React.useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on(); window.addEventListener("scroll", on, { passive: true })
    return () => window.removeEventListener("scroll", on)
  }, [])
  return (
    <header className="pointer-events-none fixed inset-x-0 top-3.5 z-30 px-3 md:px-6">
      <div className={`glass pointer-events-auto mx-auto flex h-14 w-full max-w-[1160px] items-center gap-1.5 rounded-full pl-3.5 pr-2.5 sm:gap-2 md:pl-5 ${scrolled ? "is-scrolled" : ""}`}>
        <a href={BASE} className="mr-auto flex items-center gap-2.5 text-[17px] font-semibold tracking-[-0.025em] text-foreground transition-opacity hover:opacity-85">
          <AppIcon className="size-7 rounded-[8px] border border-black/[0.06] shadow-[0_2px_8px_-2px_rgba(21,101,245,0.28)] dark:border-white/10" />
          <span>Coast</span>
        </a>
        <nav className="hidden items-center gap-1 text-[13.5px] xl:flex" aria-label={t("主导航", "Main navigation")}>
          {NAV.map((n) => {
            const active = isActive(n.href, n.home)
            return (
              <a
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-1.5 font-medium transition-colors ${active ? "bg-foreground/[0.06] text-foreground" : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground"}`}
              >
                {t(n.zh, n.en)}
              </a>
            )
          })}
        </nav>
        <div className="mx-1 hidden h-4 w-px bg-border/80 xl:block" aria-hidden="true" />
        <LangMenu />
        <ThemeMenu />
        <DownloadButton size="sm" className="ml-0.5 hidden sm:inline-flex" />
        <Sheet open={menuOpen} onOpenChange={setMenuOpen} onOpenChangeComplete={onMenuSettled}>
          <SheetTrigger render={<Button variant="ghost" size="icon-sm" className="size-8 rounded-full xl:hidden" aria-label="Menu" />}>
            <Menu className="size-4" />
          </SheetTrigger>
          <SheetContent side="right" className="w-72">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
                <AppIcon className="size-6 rounded-[7px] border border-black/[0.06] dark:border-white/10" />Coast
              </SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4">
              {NAV.map((n) => (
                <a key={n.href} href={n.href} onClick={(e) => onNav(e, n.href)} className="rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors hover:bg-muted">{t(n.zh, n.en)}</a>
              ))}
              <Separator className="my-3" />
              <a href={`${BASE}privacy.html`} onClick={close} className="rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted">{t("隐私政策", "Privacy")}</a>
              <div className="mt-4 px-1" onClick={close}><DownloadButton full className="w-full" /></div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}

export function Footer() {
  const { t } = useLang()
  return (
    <footer className="site-footer">
      <div className="footer-identity">
        <a href={BASE} className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-foreground">
          <AppIcon className="size-6 rounded-[7px] border border-black/[0.06] dark:border-white/10" />Coast
        </a>
        <span className="text-muted-foreground">
          © 2026 Leon · <a href={`mailto:${MAIL}`} className="transition-colors hover:text-foreground">{MAIL}</a> · <a href={X_URL} rel="noopener" className="transition-colors hover:text-foreground">X @{X_HANDLE}</a> · <span title={t(`小红书号 ${XHS_ID}`, `Xiaohongshu ID ${XHS_ID}`)}>{t("小红书", "Xiaohongshu")} @{XHS_NAME}</span>
        </span>
      </div>
      <nav className="footer-links" aria-label={t("页脚导航", "Footer navigation")}>
        <a href={`${BASE}guide.html`} className="transition-colors hover:text-foreground">{t("使用手册", "Manual")}</a>
        <a href={`${BASE}faq.html`} className="transition-colors hover:text-foreground">{t("常见问题", "FAQ")}</a>
        <a href={`${BASE}contact.html`} className="transition-colors hover:text-foreground">{t("联系我", "Contact")}</a>
        <a href={`${BASE}privacy.html`} className="transition-colors hover:text-foreground">{t("隐私政策", "Privacy")}</a>
        <a href={`${BASE}changelog.html`} className="transition-colors hover:text-foreground">{t("更新日志", "Changelog")}</a>
        <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/" rel="noopener" className="transition-colors hover:text-foreground">EULA</a>
        <a href={APP_STORE} rel="noopener" className="transition-colors hover:text-foreground">App Store</a>
      </nav>
    </footer>
  )
}

/** 子页面（隐私 / 日志 / 手册）的统一窄版容器 */
export function DocPage({ title, subtitle, children, wide = false }: { title: string; subtitle?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <>
      <Header />
      <main className={`mx-auto w-full px-6 pb-24 pt-32 md:px-10 ${wide ? "max-w-[1160px]" : "max-w-[760px]"}`}>
        <h1 className="text-3xl font-semibold tracking-[-0.03em] md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2.5 text-muted-foreground">{subtitle}</p>}
        <div className="prose-coast mt-10">{children}</div>
      </main>
      <Footer />
    </>
  )
}

/** 苹果官方 iPhone 18 Pro Max Black PNG；透明屏幕开口 1320 × 2868，外框和灵动岛覆盖在截图上方。 */
export function Device({ src, alt = "", width = 300, className = "", priority = false }: { src: string; alt?: string; width?: number; className?: string; priority?: boolean }) {
  const darkSrc = src.includes("/assets/screen-") ? src.replace(/\.webp(?=\?|$)/, ".dark.webp") : src
  return (
    <div className={`device-mockup ${className}`} style={{ width: width * 1470 / 1320 }}>
      <img className="device-frame" src={`${asset("iphone-mockup.png")}?v=apple-18-20261103`} alt="" aria-hidden="true" width={1470} height={3000} loading="eager" decoding={priority ? "sync" : "async"} draggable={false} />
      <div className="device-screen">
        <img className="device-capture-light" src={src} alt={alt} width={1320} height={2868} loading="eager" decoding={priority ? "sync" : "async"} fetchPriority={priority ? "high" : "auto"} draggable={false} />
        <img className="device-capture-dark" src={darkSrc} alt={alt} width={1320} height={2868} loading="eager" decoding={priority ? "sync" : "async"} fetchPriority={priority ? "high" : "auto"} draggable={false} />
      </div>
    </div>
  )
}

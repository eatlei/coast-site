import * as React from "react"

/* ---------- 版式原语：全站统一的章节层级与呼吸感 ---------- */
export function Tag({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`eyebrow-pill ${className}`}>
      {children}
    </div>
  )
}
export function H2({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <h2 className={`mt-4 max-w-[680px] text-[30px] font-semibold leading-[1.18] tracking-[-0.03em] md:text-[42px] ${className}`}>{children}</h2>
}
export function Lead({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`mt-4 max-w-[560px] text-[16px] leading-[1.75] text-muted-foreground md:text-[17px] ${className}`}>{children}</p>
}
export function Section({ id, className = "", children, innerRef }: { id?: string; className?: string; children: React.ReactNode; innerRef?: React.Ref<HTMLElement> }) {
  return <section id={id} ref={innerRef} className={`px-5 py-20 md:px-10 md:py-28 ${className}`}>{children}</section>
}

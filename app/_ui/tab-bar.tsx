'use client'

import * as React from 'react'
import Link from 'next/link'
import { useSelectedLayoutSegment } from 'next/navigation'

import { cn } from '@/app/_ui/utils'

/**
 * 記録・収支・精算の切り替え（設計「下部ナビ」）。画面の下端に置き、右端に `action` を添える。
 *
 * **どれを選んでいるかは、いまの場所から決める**（`docs/adr/0009-web-ui.md`「上端を共有する」）。
 * 見るのは URL そのものではなく、このレイアウトの下でいま出ている区間である。**シートが重なって
 * URL が変わっても、下に見えている画面の選択は変わらない**（同「ボトムシートと URL」）。
 *
 * **他のタブの中身を先に取りにいく**（同「直前に見たものを取り直さない」）。
 */
export function TabBar({
  tabs,
  action,
  className,
}: {
  readonly tabs: readonly {
    readonly href: string
    readonly label: string
    readonly icon: React.ReactNode
    /** このタブを選んでいるときに、レイアウトの下に出ている区間。レイアウト自身のページなら `null`。 */
    readonly segment: string | null
  }[]
  readonly action?: React.ReactNode
  readonly className?: string
}) {
  const selected = useSelectedLayoutSegment()

  return (
    <div
      data-bottom-bar
      className={cn('shrink-0 border-t border-border pt-1.5 pr-3 pb-6 pl-1', className)}
    >
      <nav aria-label="表示の切り替え" className="flex items-center gap-2">
        <div className="flex min-w-0 flex-1">
          {tabs.map((tab) => {
            const current = tab.segment === selected

            return (
              <Link
                key={tab.href}
                href={tab.href}
                prefetch
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'relative flex h-13 flex-1 flex-col items-center justify-center gap-1 text-xs transition-colors',
                  current ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {current ? (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1.5 right-[30%] left-[30%] h-0.5 rounded-b-xs bg-primary"
                  />
                ) : null}
                <span className="flex items-center justify-center [&_svg]:size-5">{tab.icon}</span>
                {tab.label}
              </Link>
            )
          })}
        </div>
        {action}
      </nav>
    </div>
  )
}

/** 下部ナビの右端に置く操作。四角く、塗りつぶす。 */
export function TabBarAction({ className, ...props }: React.ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        'flex size-13 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground [&_svg]:size-5.5',
        className,
      )}
      {...props}
    />
  )
}

/**
 * その場所にいるときだけ出す。上端は切り替えても作り直されないため、出し分けもここで行う。取得はしない。
 *
 * `segment` の意味は `TabBar` と同じである。
 */
export function OnlyAt({
  segment,
  children,
}: {
  readonly segment: string | null
  readonly children: React.ReactNode
}) {
  return useSelectedLayoutSegment() === segment ? <>{children}</> : null
}

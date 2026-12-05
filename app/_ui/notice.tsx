import * as React from 'react'
import Link from 'next/link'
import { ChevronLeftIcon } from 'lucide-react'

import { cn } from '@/app/_ui/utils'

/**
 * 伝えごとの表示（設計「トースト」「入力エラー」）。
 *
 * **何を伝えるかはここで決めない。** 文言はビューモデルとして届く（`docs/adr/0009-web-ui.md`）。
 */
export function Notice({
  tone = 'neutral',
  className,
  ...props
}: React.ComponentProps<'p'> & { readonly tone?: 'neutral' | 'error' }) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'text-sm leading-relaxed',
        tone === 'error' ? 'text-destructive' : 'text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}

/** 何も無いことの表示（設計「空状態」）。 */
export function Empty({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex flex-1 flex-col items-center justify-center gap-2.5 px-10 py-14 text-center text-sm leading-loose text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}

/**
 * 画面の上端（設計の各画面）。左に戻る導線か見出し、右肩に操作を置く。
 *
 * **押せるものは 44px 四方を取る。** 指で押す前提（`docs/overview.md`）のため、見た目より広く取る。
 */
export function AppBar({ className, ...props }: React.ComponentProps<'header'>) {
  return (
    <header
      className={cn(
        'flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border px-1.5 text-sm',
        className,
      )}
      {...props}
    />
  )
}

/** 上端の左の戻る導線。行き先の名前を添える。 */
export function AppBarBack({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn('flex min-h-11 min-w-0 items-center gap-2 px-2.5', className)}
      {...props}
    >
      <ChevronLeftIcon aria-hidden className="size-4.5 shrink-0 text-subtle" />
      <span className="truncate">{children}</span>
    </Link>
  )
}

/** 上端の左の見出し（戻る先が無い画面）。 */
export function AppBarTitle({ className, ...props }: React.ComponentProps<'span'>) {
  return <span className={cn('truncate px-2.5', className)} {...props} />
}

/** 上端の右肩の操作。印だけを出し、名前は読み上げに渡す。 */
export function AppBarAction({
  label,
  className,
  children,
  ...props
}: React.ComponentProps<typeof Link> & { readonly label: string }) {
  return (
    <Link
      aria-label={label}
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground [&_svg]:size-4.5',
        className,
      )}
      {...props}
    >
      {children}
    </Link>
  )
}

/** 画面の本体。スマホ前提の幅に収める（`docs/overview.md`）。 */
export function Screen({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('mx-auto flex min-h-dvh w-full max-w-md flex-col bg-card', className)}
      {...props}
    />
  )
}

/** 見出しの上に置く小さなラベル。 */
export function Eyebrow({ className, ...props }: React.ComponentProps<'p'>) {
  return <p className={cn('text-xs tracking-wide text-muted-foreground', className)} {...props} />
}

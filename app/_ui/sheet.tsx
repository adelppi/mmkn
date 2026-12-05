'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { XIcon } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'

import { Screen } from '@/app/_ui/notice'
import { cn } from '@/app/_ui/utils'

/**
 * 下から出るシート（設計「シート」）。入力と確認を、いま見ている画面の上に重ねて出す。
 *
 * **開いているあいだ、外は操作できない。** フォーカスはシートの中に閉じ込め、Esc・幕・閉じるで閉じる。
 */
export const Sheet = DialogPrimitive.Root
export const SheetTrigger = DialogPrimitive.Trigger
export const SheetClose = DialogPrimitive.Close
export const SheetDescription = DialogPrimitive.Description

/**
 * シートの中にいるか。**同じ画面を、シートとしてもページとしても出す**ために持つ
 * （`docs/adr/0009-web-ui.md`「ボトムシートと URL」）。
 */
const InSheet = React.createContext(false)

export function SheetContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/40" />
      <DialogPrimitive.Content
        // 開いた時点では中のどれにも合わせず、シートそのものに合わせる。最初の入力欄に合わせると、
        // スマホでは開いただけでキーボードが上がり、シートの半分が隠れる。
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus()
        }}
        className={cn(
          'fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92dvh] w-full max-w-md flex-col rounded-t-2xl bg-card text-sm shadow-[0_-8px_30px_rgba(27,26,23,0.12)] outline-none',
          className,
        )}
        {...props}
      >
        <span aria-hidden="true" className="mt-2 h-1 w-9 shrink-0 self-center rounded-sm bg-input" />
        <InSheet.Provider value>{children}</InSheet.Provider>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

/** 閉じる印。シートでもページでも同じ形で右肩に置く。 */
const closeClassName =
  'flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground'

const CloseMark = () => (
  <>
    <XIcon className="size-4.5" />
    <span className="sr-only">閉じる</span>
  </>
)

/**
 * 場所を持つシート。**閉じることは、開く前の場所へ戻ることである。**
 *
 * 画面の中から開いたときだけ、ここを通って重なる。直接開いたときは同じ中身がページとして出る。
 */
export function RoutedSheet({ children }: { readonly children: React.ReactNode }) {
  const router = useRouter()

  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) router.back()
      }}
    >
      <SheetContent aria-describedby={undefined}>{children}</SheetContent>
    </Sheet>
  )
}

/** シートにもページにもなる画面の外枠。ページのときは `Screen` になる。 */
export function Panel({ children }: { readonly children: React.ReactNode }) {
  return React.useContext(InSheet) ? <>{children}</> : <Screen>{children}</Screen>
}

/**
 * 見出しと閉じる印。`children` を渡すと、見出しは読み上げにだけ残り、見た目は `children` に替わる。
 *
 * シートのときの「閉じる」はシートを閉じることで、ページのときは `closeHref` への移動である。
 */
export function PanelHeader({
  title,
  closeHref,
  children,
}: {
  readonly title: React.ReactNode
  /** ページとして出るときの閉じる先。シートとしてしか出ないものには要らない。 */
  readonly closeHref?: string
  readonly children?: React.ReactNode
}) {
  const inSheet = React.useContext(InSheet)
  const Title = inSheet ? DialogPrimitive.Title : 'h1'

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-between gap-2 pr-1.5 pl-4',
        inSheet ? 'pt-1.5 pb-1' : 'min-h-14 border-b border-border',
      )}
    >
      <Title className={cn('truncate text-base font-medium', children !== undefined && 'sr-only')}>
        {title}
      </Title>
      {children}
      {inSheet ? (
        <SheetClose className={closeClassName}>
          <CloseMark />
        </SheetClose>
      ) : closeHref === undefined ? null : (
        <Link href={closeHref} className={closeClassName}>
          <CloseMark />
        </Link>
      )}
    </div>
  )
}

/** 中身。**あふれたらここだけが動く。** */
export function PanelBody({ className, ...props }: React.ComponentProps<'div'>) {
  const inSheet = React.useContext(InSheet)

  return (
    <div
      className={cn(
        'flex min-h-0 flex-col gap-6 overflow-y-auto px-4 pt-3 pb-4',
        // ページのときは下端の操作を画面の底へ押しやる
        !inSheet && 'flex-1',
        className,
      )}
      {...props}
    />
  )
}

/** 下端の操作。中身がどれだけあっても動かない。 */
export function PanelFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('flex shrink-0 flex-col gap-2 px-4 pt-1 pb-7', className)} {...props} />
}

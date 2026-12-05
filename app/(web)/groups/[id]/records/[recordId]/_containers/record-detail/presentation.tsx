'use client'

import Link from 'next/link'
import { ChevronLeftIcon, PencilIcon, Trash2Icon } from 'lucide-react'
import { useActionState } from 'react'

import { Button } from '@/app/_ui/button'
import { Row } from '@/app/_ui/field'
import { Money } from '@/app/_ui/money'
import { AppBar, Empty, Notice, Screen } from '@/app/_ui/notice'
import {
  PanelFooter,
  PanelHeader,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTrigger,
} from '@/app/_ui/sheet'
import { useUnreachableGuard } from '@/app/_ui/toast'
import type { FormAction } from '@/src/adapter/web/presenter/form'
import type { NoticeView } from '@/src/adapter/web/presenter/notice'
import type { RecordDetailView, RecordFormView } from '@/src/adapter/web/presenter/record'

/** 記録の詳細（設計 08）。 */
export function RecordDetailPresentation(
  props: RecordDetailView & {
    readonly deleteAction: FormAction<RecordFormView>
    readonly deleteInitial: RecordFormView
    readonly editHref: string
    readonly unreachable: NoticeView
  },
) {
  const guarded = useUnreachableGuard(props.deleteAction, props.unreachable)
  const [deleted, remove, pending] = useActionState(guarded, props.deleteInitial)

  if (props.kind !== 'ok') {
    return (
      <Screen>
        <AppBar>記録の詳細</AppBar>
        <Empty>
          <Notice>{props.message}</Notice>
          <Button asChild variant="outline" className="font-normal">
            <Link href={props.groupsHref}>グループ一覧へ</Link>
          </Button>
        </Empty>
      </Screen>
    )
  }

  // 削除が通らなかったことは、確認のシートの中にも、閉じたあとの画面にも出す。
  const failure =
    deleted.kind === 'conflict' ? (
      <div className="flex flex-col gap-2 rounded-lg border border-destructive-border p-4">
        <Notice tone="error">{deleted.message}</Notice>
        <Button asChild variant="outline" size="sm" className="self-start font-normal">
          <Link href={deleted.reloadHref}>最新を読み込む</Link>
        </Button>
      </div>
    ) : deleted.kind === 'denied' || deleted.kind === 'invalid' ? (
      <Notice tone="error">{deleted.message}</Notice>
    ) : null

  return (
    <Screen>
      <AppBar>
        <Link href={props.groupHref} className="flex min-w-0 items-center gap-2">
          <ChevronLeftIcon className="size-4.5 shrink-0 text-subtle" />
          <span className="truncate">{props.title}</span>
        </Link>
        <Link href={props.editHref} className="shrink-0 text-muted-foreground">
          <PencilIcon className="size-4" />
          <span className="sr-only">編集</span>
        </Link>
      </AppBar>

      <div className="flex flex-1 flex-col gap-6 p-4">
        <div className="flex items-baseline justify-between rounded-lg bg-muted p-4">
          <span className="tabular text-sm tracking-[0.08em] text-muted-foreground">
            {props.currency}
          </span>
          <Money {...props.money} className="text-xl" />
        </div>

        <div className="flex flex-col">
          {props.transferNames === undefined ? (
            <>
              <Row label="内容">{props.description === '' ? '（内容なし）' : props.description}</Row>
              <Row label="支払った人">{props.payerName}</Row>
            </>
          ) : (
            <>
              <Row label="送った人">{props.transferNames.sender}</Row>
              <Row label="受け取った人">{props.transferNames.recipient}</Row>
            </>
          )}
          <Row label="発生日">
            <span className="tabular">{props.occurredOn}</span>
          </Row>
          <Row label="登録した人">{props.recordedBy}</Row>
        </div>

        {props.shares.length === 0 ? null : (
          <section className="flex flex-col gap-2">
            <h2 className="text-xs text-subtle">
              負担する人　<span className="tabular">{props.shares.length}</span> 人
            </h2>
            <ul className="rounded-lg border border-border">
              {props.shares.map((share) => (
                <li
                  key={share.displayName + share.money.digits}
                  className="flex items-baseline justify-between gap-3 border-b border-border/70 px-4 py-2.5 text-sm last:border-b-0"
                >
                  <span className="truncate">{share.displayName}</span>
                  <Money {...share.money} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {failure}

        {/* 確認は場所を持たないシートで出す（`docs/adr/0009-web-ui.md`「ボトムシートと URL」）。 */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" className="mt-auto h-11 font-normal text-destructive">
              <Trash2Icon />
              削除する
            </Button>
          </SheetTrigger>
          <SheetContent>
            <PanelHeader title="この記録を削除しますか" />
            <PanelFooter>
              <SheetDescription className="mb-3 text-muted-foreground">
                削除すると元に戻せません。
              </SheetDescription>
              {failure === null ? null : <div className="mb-3">{failure}</div>}
              <form action={remove}>
                <input type="hidden" name="type" value={props.form.type} readOnly />
                <input type="hidden" name="groupId" value={props.form.groupId} readOnly />
                <input type="hidden" name="recordId" value={props.form.recordId} readOnly />
                <input type="hidden" name="version" value={props.form.version} readOnly />
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={pending}
                  className="h-11 w-full font-normal"
                >
                  削除する
                </Button>
              </form>
              <SheetClose asChild>
                <Button variant="outline" className="h-11 font-normal">
                  やめる
                </Button>
              </SheetClose>
            </PanelFooter>
          </SheetContent>
        </Sheet>
      </div>
    </Screen>
  )
}

'use client'

import Link from 'next/link'
import { useActionState } from 'react'

import { Button } from '@/app/_ui/button'
import { Money } from '@/app/_ui/money'
import { Empty, Notice } from '@/app/_ui/notice'
import { useAnnounceOnChange, useUnreachableGuard } from '@/app/_ui/toast'
import { TodayField } from '@/app/_ui/today'
import type { FormAction } from '@/src/adapter/web/presenter/form'
import type { NoticeView } from '@/src/adapter/web/presenter/notice'
import type {
  SettlementTransferView,
  SettlementView,
} from '@/src/adapter/web/presenter/settlement'

/**
 * 精算（設計 05）。**「送金した」は金額を送らない**（`docs/domain/settlement.md`「清算案の送金を記録する」）。
 *
 * 記録できたことは知らせで伝え、画面に残すのは、続きの操作がいるときだけである。
 */
export function SettlementListPresentation(
  props: SettlementView & {
    readonly groupId: string
    readonly action: FormAction<SettlementTransferView>
    readonly initial: SettlementTransferView
    readonly unreachable: NoticeView
  },
) {
  const guarded = useUnreachableGuard(props.action, props.unreachable)
  const [registered, register, pending] = useActionState(guarded, props.initial)

  useAnnounceOnChange(registered, toNotice(registered))

  // **props はビューモデルそのもの。** 操作の口だけを別に受け取っているため、
  // タグで分けるときはビューモデルの形に置き直す。
  const view: SettlementView = props

  if (view.kind !== 'ok' && view.kind !== 'settled') {
    return (
      <Empty>
        <Notice>{view.message}</Notice>
        <Button asChild variant="outline" className="font-normal">
          <Link href={view.groupsHref}>グループ一覧へ</Link>
        </Button>
      </Empty>
    )
  }

  if (view.kind === 'settled') {
    return (
      <Empty>
        <span className="tabular text-base text-foreground">±0</span>
        {view.message}
      </Empty>
    )
  }

  return (
    <div className="flex flex-1 flex-col pb-4">
      {registered.kind === 'changed' ? (
        <div className="mx-4 mt-4 flex flex-col gap-2 rounded-lg border border-destructive-border p-4">
          <Notice tone="error">{registered.message}</Notice>
          <Button asChild variant="outline" className="self-start font-normal">
            <Link href={registered.reloadHref}>最新の清算案を見る</Link>
          </Button>
        </div>
      ) : null}

      {view.currencies.map((currency) => (
        <section key={currency.currency}>
          <h2 className="flex items-baseline justify-between px-4 pt-6 pb-2">
            <span className="tabular text-sm tracking-[0.08em]">{currency.currency}</span>
            <span className="text-xs text-muted-foreground">{currency.countLabel}</span>
          </h2>
          <ul>
            {currency.rows.map((row) => (
              <li
                key={`${row.senderMemberId}-${row.recipientMemberId}`}
                className="flex min-h-16 items-center justify-between gap-3 border-b border-border/70 px-4 py-2.5"
              >
                <span className="truncate text-sm">
                  {row.senderName} → {row.recipientName}
                </span>
                <span className="flex shrink-0 items-center gap-3">
                  <Money {...row.money} />
                  <form action={register}>
                    <input type="hidden" name="groupId" value={props.groupId} readOnly />
                    <input type="hidden" name="sender" value={row.senderMemberId} readOnly />
                    <input type="hidden" name="recipient" value={row.recipientMemberId} readOnly />
                    <input type="hidden" name="currency" value={row.currency} readOnly />
                    <TodayField name="occurredOn" />
                    <Button type="submit" variant="outline" disabled={pending} className="font-normal">
                      {row.actionLabel}
                    </Button>
                  </form>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="px-4 pt-6 text-xs leading-loose text-muted-foreground">{view.note}</p>
    </div>
  )
}

/** 送金の記録の結果を、知らせに直す。**清算案が変わっていたときは、続きの操作がいるため知らせにしない。** */
const toNotice = (view: SettlementTransferView): NoticeView | undefined => {
  if (view.kind === 'registered') return { tone: 'done', message: view.message }
  if (view.kind === 'failed') return { tone: 'failed', message: view.message }

  return undefined
}

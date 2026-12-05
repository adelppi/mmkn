import Link from 'next/link'

import { Button } from '@/app/_ui/button'
import { Empty, Notice } from '@/app/_ui/notice'
import { Panel, PanelFooter, PanelHeader } from '@/app/_ui/sheet'
import type { AccountView } from '@/src/adapter/web/presenter/account'

/**
 * アカウント（設計 12）。**ログイン手段の追加と削除は持たない**（`docs/features.md`）。
 *
 * 一覧から開いたときはシートとして重なる（`app/_ui/sheet.tsx`）。
 */
export function AccountPresentation(
  props: AccountView & { readonly logOutAction: () => void },
) {
  if (props.kind === 'notAuthenticated') {
    return (
      <Panel>
        <PanelHeader title="アカウント" closeHref={props.loginHref} />
        <Empty>
          <Notice>{props.message}</Notice>
          <Button asChild variant="outline" className="font-normal">
            <Link href={props.loginHref}>ログインする</Link>
          </Button>
        </Empty>
      </Panel>
    )
  }

  return (
    <Panel>
      <PanelHeader title={props.name} closeHref={props.groupsHref} />

      <PanelFooter className="pt-3">
        <form action={props.logOutAction}>
          <Button type="submit" variant="outline" className="h-11 w-full font-normal">
            ログアウト
          </Button>
        </form>
      </PanelFooter>
    </Panel>
  )
}

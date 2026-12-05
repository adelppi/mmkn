import { SettingsIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { AppBar, AppBarAction, AppBarBack, Notice } from '@/app/_ui/notice'
import type { GroupHeaderView } from '@/src/adapter/web/presenter/group'

/**
 * グループの上端（設計 03〜05 に共通。`docs/adr/0009-web-ui.md`「上端を共有する」）。
 *
 * `children` は上端の下に入るもの（設計 03 の「あなたの収支」）。**出し分けは渡す側が決める。**
 * タブは下端にある（`../group-nav`）。
 */
export function GroupHeaderPresentation(props: GroupHeaderView & { readonly children?: ReactNode }) {
  if (props.kind !== 'ok') {
    return (
      <>
        <AppBar>
          <AppBarBack href={props.groupsHref} className="text-muted-foreground">
            もどる
          </AppBarBack>
        </AppBar>
        <Notice className="p-4">{props.message}</Notice>
      </>
    )
  }

  return (
    <>
      <AppBar>
        <AppBarBack href={props.groupsHref}>{props.name}</AppBarBack>
        <AppBarAction href={props.settingsHref} label="設定">
          <SettingsIcon />
        </AppBarAction>
      </AppBar>

      {props.children}
    </>
  )
}

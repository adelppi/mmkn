import type { ReactNode } from 'react'

/**
 * `sheet` は、画面の中から開いた入力・確認を、いまの画面の上に重ねる場所
 * （`docs/adr/0009-web-ui.md`「ボトムシートと URL」）。何も開いていなければ空である。
 */
export default function WebLayout({
  children,
  sheet,
}: {
  readonly children: ReactNode
  readonly sheet: ReactNode
}) {
  return (
    <>
      {children}
      {sheet}
    </>
  )
}

/**
 * シートを開いていない場所。**移った先が重なる場所でなければ、ここが空を返してシートを閉じる**
 * （`docs/adr/0009-web-ui.md`「ボトムシートと URL」）。空を返す受け口が無いと、画面の中での移動では
 * 前のシートが残る。
 */
export default function NoSheet() {
  return null
}

# セキュリティ方針と残存リスク

最終監査: 2026-11-30（Next.js 16.4.6 への更新時）

2026-11-30: いいね機能を削除（localStorage と GA4 の `like` / `unlike` イベントは使わなくなった）。

## 脅威モデル

ユーザー入力の受け口（フォーム / API route / 認証 / DB）を持たない静的生成サイト。
攻撃面は (1) URL のルートパラメータ、(2) 配信ヘッダー、(3) 依存関係、(4) ビルド時に読む
`content/**/*.mdx` の 4 つに限られる。

## 実装している防御

### ルートパラメータ

- `lib/i18n.ts` の `isLang()` でロケールを `'ar' | 'en'` に絞る。各 page / layout は
  キャストではなくこの絞り込みを通す。
- `lib/mdx.ts` の `isSafeSlug()` で slug を kebab-case のみ許可し、`..`・パス区切り・
  絶対パス・NUL バイトを fs 呼び出し前に落とす。`resolveMdxPath()` が
  `path.join` 後のパスが `content/<lang>` 直下であることを再確認する（二重防御）。
- `getMdxBySlug()` は未知の slug で例外ではなく `null` を返し、page 側が `notFound()` を呼ぶ。
  ファイルシステムのエラーがレスポンスに出ない。
- 両 page に `export const dynamicParams = false`。`generateStaticParams()` が返した組み合わせ
  以外は Next.js のルーティング層で 404 になり、アプリのコードに到達しない。

検証済み（`next start` に対する実リクエスト）:

| パス | 結果 |
| --- | --- |
| `/en/moved-to-saudi-arabia` | 200 |
| `/en/starting-again`（削除済みの記事） | 404 |
| `/en/does-not-exist` | 404 |
| `/en/..%2F..%2Fpackage` | 404 |
| `/en/%2e%2e%2f%2e%2e%2fcontent%2far%2fmoved-to-saudi-arabia` | 404 |
| `/e.n/moved-to-saudi-arabia`（proxy の matcher を回避するドット入りロケール） | 404 |
| `/xx/moved-to-saudi-arabia` | 307 → `/ar/xx/...` → 404 |

`lib/content.test.ts` が全記事の ar / en 両方の存在を確認する。言語スイッチと hreflang は
同じ slug の他言語版へリンクするので、片方だけの記事は 404 への導線になる。

### frontmatter

`validateFrontmatter()` が必須フィールドの型・`date` の形式・ファイル名と `slug` の一致を
ビルド時に検証する。`ogImage` はサイト相対パスのみ許可（OG/Twitter メタデータの参照先を
第三者ホストに向けられないようにする）。違反は明確なメッセージでビルドを失敗させる。

### 配信ヘッダー（`next.config.ts`）

CSP, HSTS（2年 + preload）, `X-Content-Type-Options`, `Referrer-Policy`,
`X-Frame-Options`, `Permissions-Policy`（未使用 API は全て拒否）,
`Cross-Origin-Opener-Policy: same-origin`。`poweredByHeader: false`。

## 受け入れたトレードオフ

### CSP の `script-src 'unsafe-inline'`

Next.js のハイドレーション用ブートストラップと GA4 スニペットがインラインスクリプトのため。
nonce 方式はリクエストごとに proxy で nonce を発行する必要があり、全ページが静的生成から
外れる。ユーザー由来の HTML を一切描画しないサイトである限りこの交換は許容する。
**フォームやコメントなどユーザー入力の描画を追加する場合は、nonce 方式へ移行すること。**

### 開発サーバーでは GA4 を読み込まない

`.env.local` の `NEXT_PUBLIC_GA_ID` はローカルと本番で共通のため、`next dev` での確認操作が
本番の GA4 プロパティに混ざっていた。`app/[lang]/layout.tsx` で `NODE_ENV === 'production'`
のときだけ読み込む（本番ビルドの HTML に gtag が入ることを確認済み）。

## 依存関係

- `next` は 16.4.6 以上を維持する。16.4.2 にはキャッシュ漏えい・SVG 拒否の迂回など moderate の
  勧告が 7 件あった（16.4.5 以降で修正）。16.2.9 には critical（RCE / キャッシュポイズニング /
  proxy バイパス）を含む多数の勧告があった。
- frontmatter の読み取りは `gray-matter` をやめ `js-yaml@4` に直接依存（`JSON_SCHEMA`、
  YAML の型強制とカスタムタグを無効化）。`gray-matter` が固定していた `js-yaml@3` 系の
  CPU 枯渇勧告（修正がバックポートされない）をツリーから除去するため。
- `@next/third-parties` と `eslint-config-next` は `next` と同じ 16.4.x に揃える。
- dev 依存の `typescript-eslint` は 8.74 以上（8.72 以下は `minimatch` の DoS 勧告に該当）。
- `postcss-selector-parser` は `overrides` で `^7.1.6` に固定（`@tailwindcss/typography`
  が脆弱な 6.0.10 を pin している）。生成 CSS がバイト単位で同一であることを確認済み。

## 定期的に実行すること

```bash
npm audit --omit=dev   # 本番ツリー: 0 件を維持
npm audit              # dev も含む: 0 件を維持
npx tsc --noEmit && npm run lint && npm run build
```

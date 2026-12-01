# 開発版をスマホのホーム画面にインストールする

開発版を GitHub Pages で公開し、スマホのブラウザから「ホーム画面に追加」する。

- 公開アドレス：https://shotakos1202.github.io/new-kusamura-monster-3d/
- main に push するたびに `.github/workflows/pages.yml` が自動でビルドして公開する（1〜2分）

## 1回だけやる設定（GitHub）

1. リポジトリの Settings → General → 一番下の Danger Zone →「Change visibility」→ Public（無料プランの GitHub Pages は公開リポジトリのみ）
2. Settings → Pages →「Build and deployment」の Source を「GitHub Actions」にする
3. Actions タブ →「開発版を公開」→「Run workflow」

## スマホでインストール

1. Chrome で公開アドレスを開く
2. 右上の「︙」→「ホーム画面に追加」→「インストール」
3. ホーム画面のアイコンから起動すると、アドレスバーなしの全画面で遊べる

- 一度読み込んだ3Dモデルなどは保存されるので、2回目からは速く、電波が弱くても動く
- 画面やプログラムは毎回ネットで最新を確認するので、更新はすぐ届く（届かない時はアプリを一度閉じて開き直す）

## 注意

- 公開リポジトリなので、ソースコードやモデルは誰でも見られる。アドレスを配らなければ、まず見つかることはない
- 非公開に戻したくなったら、Cloudflare Pages（無料・非公開リポジトリのまま公開できる）に切り替える。ビルドコマンド `python3 tools/build_game.py`、出力ディレクトリ `dist/game`

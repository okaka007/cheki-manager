# Cheki Manager

初心者向けの「まず最低限動く」チェキ管理アプリです。

## 技術スタック
- Next.js (App Router)
- Tailwind CSS
- Prisma + SQLite

## 1. セットアップ
```bash
cp .env.example .env
npm install
npm run db:generate
npm run db:push
mkdir -p public/uploads
npm run dev
```

## 2. 今できること（MVP）
- 画像登録（ローカル保存）
- 画像は JPG / PNG / WEBP（5MB以下）
- メンバー名登録
- 撮影日登録
- タグ登録（カンマ区切り）
- メンバー名・タグ検索
- 一覧表示（撮影日降順）

## DB設計
- `Cheki`: 画像パス、メンバー名、撮影日
- `Tag`: タグマスタ（ユニーク）
- `ChekiTag`: 中間テーブル（多対多）

## 次のステップ（推奨）
- 画像サイズ制限
- 編集・削除機能

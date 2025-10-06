# MemoApp - 最高のメモアプリ

シンプルで美しく、機能豊富なメモアプリです。Googleスプレッドシートをデータベースとして使用し、クラウド同期機能を提供します。

## 特徴

- 📝 **シンプルなテキストメモ**: クリーンで使いやすいエディター
- 📁 **階層フォルダ**: メモを整理しやすくするフォルダ機能
- 🔍 **高速検索**: タイトルと内容の全文検索
- 🌙 **ダークモード**: ライト/ダークテーマの切り替え
- 📱 **レスポンシブデザイン**: PC・スマートフォン両対応
- ☁️ **クラウド同期**: Googleスプレッドシートによる自動同期
- ⚡ **自動保存**: 3秒間隔での自動保存機能

## 技術スタック

### フロントエンド
- React 18 + TypeScript
- Tailwind CSS
- Context API (状態管理)

### バックエンド
- Google Apps Script (GAS)
- Google Sheets (データベース)

## セットアップ手順

### 1. リポジトリのクローン

```bash
git clone <repository-url>
cd memoApp
```

### 2. 依存関係のインストール

```bash
npm install
```

### 3. Google Apps Script の設定

1. [Google Apps Script](https://script.google.com/) にアクセス
2. 新しいプロジェクトを作成
3. `gas/Code.gs` の内容をコピーしてGASエディタに貼り付け
4. スプレッドシートIDを設定（`SPREADSHEET_ID` を実際のIDに置き換え）
5. Web Appとして公開
6. 公開URLをコピー

### 4. 環境変数の設定

```bash
cp env.example .env
```

`.env` ファイルを編集し、GASのWeb App URLを設定：

```
REACT_APP_API_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
```

### 5. アプリケーションの起動

```bash
npm start
```

ブラウザで `http://localhost:3000` にアクセスしてアプリケーションを確認できます。

## 使用方法

### フォルダの作成
- サイドバーの「フォルダを作成」ボタンをクリック
- フォルダ名を入力して作成
- 右クリックでサブフォルダの作成や名前変更、削除が可能

### メモの作成
- メモリストの「新しいメモ」ボタンをクリック
- タイトルと内容を入力して作成
- 自動保存機能により3秒間隔で保存されます

### メモの編集
- メモリストからメモを選択
- エディターでタイトルと内容を編集
- Ctrl+S（Cmd+S）で手動保存も可能

### 検索
- ヘッダーの検索ボックスにキーワードを入力
- タイトルと内容の両方から検索されます

### メモの移動
- メモを右クリックして「移動」を選択
- 移動先のフォルダを選択

## プロジェクト構造

```
memoApp/
├── public/                 # 静的ファイル
├── src/
│   ├── components/         # Reactコンポーネント
│   │   ├── Layout.tsx     # メインレイアウト
│   │   ├── Header.tsx     # ヘッダー
│   │   ├── Sidebar.tsx    # サイドバー
│   │   ├── MainContent.tsx # メインコンテンツ
│   │   ├── MemoEditor.tsx # メモエディター
│   │   └── ...
│   ├── context/           # Context API
│   │   └── AppContext.tsx # アプリケーション状態管理
│   ├── hooks/             # カスタムフック
│   │   └── useTheme.ts    # テーマ管理
│   ├── services/          # API サービス
│   │   └── api.ts         # GAS API クライアント
│   ├── types/             # TypeScript型定義
│   │   └── index.ts       # 共通型定義
│   ├── App.tsx            # メインアプリケーション
│   └── index.tsx          # エントリーポイント
├── gas/                   # Google Apps Script
│   ├── Code.gs           # GAS API コード
│   └── README.md         # GAS セットアップ手順
├── package.json          # 依存関係
├── tailwind.config.js    # Tailwind CSS設定
└── README.md            # このファイル
```

## 開発

### 開発サーバーの起動

```bash
npm start
```

### ビルド

```bash
npm run build
```

### テスト

```bash
npm test
```

## ライセンス

MIT License

## 貢献

プルリクエストやイシューの報告を歓迎します。

## サポート

問題が発生した場合は、GitHubのIssuesページで報告してください。

# Google Apps Script セットアップ手順

## 1. Google Apps Script プロジェクトの作成

1. [Google Apps Script](https://script.google.com/) にアクセス
2. 「新しいプロジェクト」をクリック
3. プロジェクト名を「MemoApp API」に変更

## 2. スプレッドシートの作成

1. [Google Sheets](https://sheets.google.com/) で新しいスプレッドシートを作成
2. スプレッドシート名を「MemoApp Database」に変更
3. スプレッドシートのURLからIDをコピー（`/d/` と `/edit` の間の文字列）

## 3. GASコードの設定

1. `Code.gs` の内容をコピーしてGASエディタに貼り付け
2. `SPREADSHEET_ID` を実際のスプレッドシートIDに置き換え
3. 「保存」をクリック

## 4. Web Appとして公開

1. 「デプロイ」→「新しいデプロイ」をクリック
2. 種類を「ウェブアプリ」に設定
3. 説明を「MemoApp API v1.0」に設定
4. 実行者を「自分」に設定
5. アクセスできるユーザーを「全員」に設定
6. 「デプロイ」をクリック
7. 表示されるWebアプリのURLをコピー

## 5. 初期化

1. GASエディタで `initializeSheets` 関数を実行
2. スプレッドシートに `folders` と `memos` シートが作成されることを確認

## 6. フロントエンドでの使用

コピーしたWebアプリのURLをフロントエンドの設定で使用します。

例：
```
const API_BASE_URL = 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec';
```

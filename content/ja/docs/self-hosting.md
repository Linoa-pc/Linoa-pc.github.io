---
title: "Linoaのセルフホスト"
description: "Linoa ServerとWebクライアントの運営方法：ビルド、設定、公開ホスト名、TURN、バックアップ、鍵管理。"
lead: "Linoa ServerはSQLiteを使うGoバイナリです。ビルド済みWebクライアントを同一オリジンで配信し、連合エンドポイントを公開し、リバースプロキシやトンネルの背後で公開ホスト名として動かせます。"
---

## クイックスタート（Docker Compose）

Linoaサーバーを最短で立てるにはDocker Composeを使います。用意するもの:

- DockerとComposeプラグイン
- このサーバーを指すドメイン名
- CaddyにHTTPS証明書を自動取得させる場合は、外部から到達できる80番・443番ポート

```bash
git clone https://github.com/Linoa-pc/Linoa.git
cd Linoa
cp .env.example .env
```

`.env` を開き、最低限次の2つを自分の環境に合わせて変更します:

```dotenv
LINOA_SERVER_NAME=chat.example.org
LINOA_CORS_ORIGIN=https://chat.example.org
```

サーバーと同梱のCaddyリバースプロキシを起動します:

```bash
docker compose up -d --build
```

CaddyがTLS証明書を自動取得・更新し、Linoaの全トラフィック（REST API、`/gateway/` WebSocket、`/federation/`、`/.well-known/`、Webクライアント）をサーバーへ転送します。`https://chat.example.org` を開き、最初に登録したアカウントがサーバー管理者になります。SQLiteデータベース、サーバーID、署名鍵、VAPID鍵、メディアはDockerボリューム `linoa-data` に永続保存されます。

<Callout title="独自のリバースプロキシやCloudflare Tunnelを使う場合" tone="info">
Linoaサービスだけを起動し、リバースプロキシやトンネルの転送先を `http://127.0.0.1:8080` に設定します:

```bash
docker compose up -d --build linoa
```

`linoa` サービスは8080番ポートをループバックにのみ公開します。平文HTTPでインターネットへ直接公開せず、必ず前段でHTTPSを終端してください。
</Callout>

### 環境変数

| 変数 | 用途 |
| --- | --- |
| `LINOA_SERVER_NAME` | スキームなしの恒久的な公開ホスト名（例: `chat.example.org`）。CaddyのTLSサイトアドレスにも使われます。 |
| `LINOA_DISPLAY_NAME` | 初回起動時にUIとdescriptorへ表示されるサーバー名。 |
| `LINOA_REGISTRATION_MODE` | 初回の登録ポリシー: `open`、`invite`、`closed`。最初のアカウントは常に登録可能です。 |
| `LINOA_CORS_ORIGIN` | API呼び出しを許可するブラウザオリジン（例: `https://chat.example.org`）。 |
| `LINOA_LISTEN`、`LINOA_DATA_DIR`、`LINOA_CLIENT_DIR` | 待ち受けアドレス（Docker内では `0.0.0.0:8080`）、データディレクトリ（`/data`）、ビルド済みクライアント（`/app/client`）。通常はComposeの設定のままで問題ありません。 |
| `LINOA_TURN_URLS`、`LINOA_TURN_SECRET`、`LINOA_TURN_TTL` | 音声・ビデオ通話用の任意のSTUN/TURN設定。 |
| `LINOA_SMTP_ADDR`、`LINOA_SMTP_FROM`、`LINOA_SMTP_USERNAME`、`LINOA_SMTP_PASSWORD`、`LINOA_SMTP_TLS` | 登録時のメール確認を使う場合の任意のSMTP設定。 |
| `LINOA_PUSH_RELAY_URL`、`LINOA_PUSH_RELAY_SECRET` | APNs/FCMトークン向けの任意のモバイルPushリレーブリッジ設定。 |

コマンドラインフラグを明示した場合は、環境変数よりフラグが優先されます。

### よく使うコマンド

```bash
# サーバーログを追う
docker compose logs -f linoa

# データを消さずに停止
docker compose down

# アップグレード（新しいソースを取得して再ビルド）
git pull
docker compose up -d --build

# バックアップは管理UIから取得するか、Dockerボリュームをコピー
```

<Callout title="データはDockerボリュームにあります" tone="warn">
`docker compose down -v` は `linoa-data` ボリュームを削除し、サーバーIDや署名鍵を含む全データを失います。事前にバックアップし、同じデータディレクトリで初回起動した後は `LINOA_SERVER_NAME` を変更しないでください。
</Callout>

## 必要なもの

- サーバーのビルドにGo 1.27以上
- WebクライアントのビルドにNode.js 24以上とnpm
- 連合を行う場合はHTTPS付きの公開ホスト名（直接TLS終端、リバースプロキシ、Cloudflare Tunnelなど）
- 任意：NAT越えの音声／ビデオ用にcoturnなどのTURNサービス

## 手動ビルド（Dockerを使わない場合）

```bash
# サーバー
cd server
go build -o bin/linoa-server ./cmd/linoa-server

# Webクライアント
cd ../client
npm install
npm run build
# 出力: client/dist
```

## 起動

Webクライアントを同一オリジンで配信する最小構成の例です。

```bash
./bin/linoa-server \
  -listen 127.0.0.1:8080 \
  -server chat.example.org \
  -data-dir /var/lib/linoa \
  -client-dir ../client/dist \
  -registration invite \
  -cors-origin https://chat.example.org
```

サーバーはループバックで待ち受け、`-server` を恒久的な公開IDとして使います。公開サーバー名では記述子のエンドポイントに `https://` と `wss://` が広告されます。

| フラグ | 用途 |
| --- | --- |
| `-listen` | 待ち受けアドレス（例：`127.0.0.1:8080`）。 |
| `-server` | 恒久的な公開サーバー名（`host` または `host:port`）。 |
| `-data-dir` | SQLite、サーバー鍵／ID、VAPID鍵、メディアブロブの保存先。 |
| `-client-dir` | 配信するビルド済みWebクライアントのディレクトリ。 |
| `-display-name` | UIと記述子に表示する人間向けサーバー名。 |
| `-registration` | `open`、`invite`、`closed`。 |
| `-cors-origin` | 開発や別ホストクライアント用の、カンマ区切り許可オリジン。 |
| `-turn-urls`、`-turn-secret`、`-turn-ttl` | STUN/TURN設定。`LINOA_TURN_*` 環境変数でも指定可能。 |

<Callout title="サーバーIDは不変です" tone="warn">
初回起動時に `<data-dir>/server-identity.json` へサーバー名が書き込まれます。同じデータディレクトリを別の `-server` で再起動すると拒否されます。ハンドル、署名、連合IDがそれに依存しているためです。新しい名前で動かす場合は新しいデータディレクトリを使い、移行を計画してください。
</Callout>

## 初回セットアップ

最初に登録したアカウントがサーバー管理者になります。新規サーバーではクライアントがセットアップウィザードを表示し、管理者がサーバー表示名、説明、登録ポリシー、公開ディレクトリ設定を行います。以降のユーザーは設定されたポリシーまたはサーバー招待コードで登録します。

## HTTPSと連合

連合ピアはWebFingerと `https://<server>/.well-known/linoa` でサーバーを発見します。リバースプロキシは次を転送する必要があります。

- `/api/` — クライアントREST API
- `/gateway/` — WebSocketゲートウェイ（Upgradeヘッダー必須）
- `/federation/` — 署名付きサーバー間API
- `/.well-known/` — 記述子とWebFinger
- `/` — WebクライアントのアセットとSPAルート

Cloudflare Tunnelでローカルテストする場合は、サーバーをループバックで `-server linoa-test.example.org` として起動し、トンネルのingressでそのホスト名を `http://127.0.0.1:8080` へ向けます。公開環境ではサーバー名を平文HTTPで公開しないでください。

## リバースプロキシ例

```nginx
server {
  listen 443 ssl;
  server_name chat.example.org;

  location / {
    proxy_pass http://127.0.0.1:8080;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto https;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}
```

## 音声とTURN

TURN共有シークレットを設定すると、認証済みクライアントが `GET /api/v1/voice/ice-servers` から短期TURN認証情報を受け取れます。

```bash
linoa-server \
  -listen 127.0.0.1:8080 -server chat.example.org -data-dir /var/lib/linoa \
  -turn-urls "stun:stun.example.org:3478,turn:turn.example.org:3478?transport=udp" \
  -turn-secret "$COTURN_STATIC_AUTH_SECRET" \
  -turn-ttl 3600
```

ユーザー名は `<unix-expiry>:<user_id>`、資格情報はHMAC-SHA1(secret, username)をBase64化したもので、coturnのREST資格情報方式に一致します。TURN未設定時はクライアントがビルド時の `VITE_ICE_SERVERS` / `VITE_STUN_URL` / `VITE_TURN_*` にフォールバックします。

## サーバー鍵

署名鍵とその恒久履歴は `<data-dir>/server-keys.json` に保存されます。各鍵には状態、有効期間、必要に応じてローテーション証明が記録されます。

```bash
# 計画ローテーション：署名付き遷移証明で旧鍵を退役
linoa-server -data-dir /var/lib/linoa -rotate-key

# 鍵紛失・漏洩：アクティブ鍵を失効させ新しいルート鍵を生成
linoa-server -data-dir /var/lib/linoa -revoke-key
```

ローテーションは25時間の重複期間を保ち、遷移前後のイベントをピアが検証できるようにします。失効後の新しいルート鍵には自動継続証明がないため、ピア運用者がフィンガープリントを確認して別経路で再信頼する必要があります。記述子から過去の鍵を削除しないでください。

## 運用とバックアップ

- **管理UI** — 独立した `/admin` ページでユーザー、コミュニティ、サーバー招待、連合ブロックリスト、サーバー設定、メトリクス、監査ログ、バックアップを扱えます。
- **メトリクス** — 稼働時間、ユーザー、コミュニティ、メンバー、メッセージ、E2EE封筒、セッション、デバイス、招待。
- **監査ログ** — 管理・セキュリティ上重要な操作のフィルタ可能な記録。
- **バックアップ** — 管理画面のバックアップは、一貫したSQLiteスナップショット（`VACUUM INTO`）、サーバーIDと鍵、VAPID鍵、メディアブロブを含むZIPを生成します。秘密鍵を含むため安全に保管してください。
- **復元** — サーバーを停止し、バックアップからデータディレクトリを復元します。DBスナップショットがOriginシーケンスを巻き戻した可能性がある場合はエポックのローテーションを検討してください。
- **E2EEバックアップ** — ユーザーはパスフレーズ暗号化したE2EEバックアップをサーバーに保存できます。サーバーは復号できません。

## Web Push

VAPID鍵は `<data-dir>/vapid.json` に自動生成されます。クライアントは `/api/v1/push/subscriptions` で購読し、ゲートウェイがサーバー同期された通知設定に従って内容なしのwake通知を送ります。プッシュエンドポイント検証はプライベート・ループバック・リンクローカル宛てを拒否します。信頼できるローカルプッシュゲートウェイでのテストに限り `LINOA_PUSH_ALLOW_PRIVATE=1` を使用してください。

## サービスとしての運用

systemdやコンテナオーケストレーターなどのプロセス管理を使います。データディレクトリは永続ストレージに置き、専用の非特権ユーザーでプロセスを動かし、ループバックリスナーの前段でTLSを終端し、`/healthz` を監視します。同じデータディレクトリへ書き込むサーバープロセスは1つだけにしてください。

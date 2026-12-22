---
title: "外部アプリとOAuth"
description: "OAuth 2.0 Authorization Code + PKCE、スコープ付きトークン、同意画面、アプリ管理で外部クライアントやサービスをLinoaに接続する方法。"
lead: "LinoaはOAuth 2.0 Authorization Code + PKCEに対応しています。パスワードを渡す代わりに、明示的で失効可能なスコープを使って、サードパーティのクライアント、ボット、ダッシュボード、連携サービスがユーザーの代わりに操作できるようになります。"
---

## OAuthでできること

サーバーのdescriptorが `oauth.pkce` フィーチャーフラグを広告していれば、外部アプリケーションを接続できます。接続したアプリは、スコープ付きのアクセストークンとローテーションするリフレッシュトークンを受け取り、アプリ専用のデバイスに関連付けられます。ユーザーはLinoaの同意画面でアクセスを承認し、**Apps & integrations → Connected apps** からいつでも接続を解除できます。

OAuthトークンは通常のログインセッションより意図的に狭い権限です。`/api/v1/auth/*`、`/api/v1/server/*`、`/api/v1/bots/*`、`/api/v1/oauth/*` にはアクセスできず、アカウント削除やデバイス失効も行えません。

## アプリを登録する

Linoa Webクライアントにログインし、サイドバーのメニューから **Apps** を開くと **Apps & integrations → Developer apps** が表示されます。通常のセッショントークンを使ってREST APIから登録することもできます。

```http
POST /api/v1/oauth/apps
Authorization: Bearer <session access token>
Content-Type: application/json

{
  "name": "My Linoa Client",
  "description": "A custom desktop client",
  "redirect_uris": ["http://127.0.0.1:3000/callback"],
  "scopes": ["profile", "read", "write", "gateway", "e2ee"],
  "client_type": "public"
}
```

レスポンスには `client_id` が含まれ、`confidential` クライアントの場合は一度だけ表示される `csec_` プレフィックス付きの `client_secret` も返ります。publicクライアントはPKCEのみを使い、デスクトップやモバイルアプリ向けです。confidentialクライアントはトークンエンドポイントでシークレットによる認証が必要で、サーバー側のサービス向けです。

リダイレクトURIのルール:

- 登録したURIと完全一致。1アプリあたり最大5件。
- `https://`、ループバック `http://`（`localhost`、`127.0.0.1`、`::1`）、または `linoa://` コールバック。
- フラグメントとユーザー情報は不可。
- すべてのアプリで `S256` のPKCEが必須。

## スコープ

| スコープ | 許可される内容 |
|---|---|
| `profile` | ユーザープロフィールの読み取り（ログイン中ユーザー自身を含む）。 |
| `read` | コミュニティ、チャンネル、メッセージ、メンバー、検索、ブックマーク、通知設定の読み取り。 |
| `write` | メッセージやリアクションの送信・管理、既読状態、ブックマーク、プロフィール変更、権限内のコミュニティ操作。 |
| `gateway` | リアルタイムWebSocketゲートウェイへアプリデバイスとして接続。 |
| `e2ee` | E2EEエンドポイント（デバイス鍵、KeyPackage、封筒、添付、バックアップ）の利用。 |

作成時に `scopes` を省略したアプリは、対応する全スコープを許可されます。認可時に要求するスコープは、アプリの登録スコープのサブセットである必要があります。

## 認可フロー

1. **PKCEの値を生成する。** `[A-Za-z0-9._~-]` の43〜128文字のランダムな `code_verifier` を作り、`code_challenge = base64url(SHA-256(code_verifier))` を計算します。

2. **ブラウザで認可ページを開く:**

```
https://<server>/oauth/authorize?
  response_type=code&
  client_id=<client_id>&
  redirect_uri=<registered redirect URI>&
  scope=profile+read&
  state=<random state>&
  code_challenge=<challenge>&
  code_challenge_method=S256
```

ユーザーが未ログインの場合、Linoaクライアントが先にログインを求め、その後、アプリ名、開発者、リダイレクト先ホスト、要求された各スコープを表示する同意画面を出します。ユーザーが **Authorize** または **Deny** を選択します。拒否時は `error=access_denied` 付きでリダイレクトされ、承認時は単回利用の `code` と元の `state` 付きでリダイレクトされます。認可コードの有効期限は5分です。

3. **公開トークンエンドポイントでコードを交換する**（フォームエンコードまたはJSON）:

```bash
curl -X POST https://<server>/api/v1/oauth/token \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  -d grant_type=authorization_code \
  -d code=<code> \
  -d redirect_uri=<registered redirect URI> \
  -d client_id=<client_id> \
  -d code_verifier=<verifier>
```

confidentialクライアントは `client_secret` も送信します（またはHTTP Basicのユーザー名に `client_id`、パスワードにシークレットを指定）。レスポンス:

```json
{
  "access_token": "...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "...",
  "scope": "profile read",
  "app_id": "app_..."
}
```

アクセストークンの有効期限は1時間、リフレッシュトークンは30日です。認可のたびに `App: <アプリ名>` というデバイスが作成され、接続がユーザーのデバイス一覧にも表示されます。

## APIを呼び出す

通常のLinoaクライアントトークンと同じようにアクセストークンを使います。

```bash
curl https://<server>/api/v1/users/@me \
  -H "Authorization: Bearer <access_token>"
```

サーバーはリクエストごとに付与されたスコープを強制します。

- `GET /users/*` には `profile` または `read`、その他の `GET` には `read` が必要。
- 変更系リクエストには `write` が必要。
- `/e2ee/*`、identity-keyのアップロード、デバイスのkey/key-packages/certificateエンドポイントには `e2ee` が必要。
- ゲートウェイには `gateway` が必要。
- アカウントセキュリティ、管理、ボット管理、OAuth管理のルートはOAuthトークンでは利用できない。

スコープ不足の場合は `403 insufficient_scope` が返ります。

E2EEリレーを使う場合、アプリデバイスは通常のクライアントデバイスと同様に、自身のidentity keyとKeyPackageを公開し、自身の `device_id` の封筒を取得します。

## リフレッシュと失効

リフレッシュトークンは使用のたびにローテーションします。

```bash
curl -X POST https://<server>/api/v1/oauth/token \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  -d grant_type=refresh_token \
  -d refresh_token=<current refresh token> \
  -d client_id=<client_id>
```

使用済みの古いリフレッシュトークンを再生すると `invalid_grant` になり、トークンファミリー全体とアプリデバイスが失効します。毎回新しいリフレッシュトークンを保存してください。

クライアントは公開失効エンドポイントで自身のトークン（アクセスまたはリフレッシュ）を失効できます。

```bash
curl -X POST https://<server>/api/v1/oauth/revoke \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  -d token=<access or refresh token> \
  -d client_id=<client_id>
```

ユーザーは **Apps & integrations → Connected apps** からいつでもアプリを切断でき、アプリの所有者は **Developer apps** からアプリを削除できます。アプリの削除や接続の失効により、そのトークン、アプリデバイス、KeyPackageは即座に失効・削除されます。

## API一覧

| エンドポイント | 認証 | 用途 |
|---|---|---|
| `GET /api/v1/oauth/apps` | セッション | ユーザーが所有するアプリ一覧 |
| `POST /api/v1/oauth/apps` | セッション | アプリを登録 |
| `DELETE /api/v1/oauth/apps/{app_id}` | セッション | アプリを削除し全トークンを失効 |
| `GET /api/v1/oauth/connected` | セッション | アカウントに接続されたアプリ一覧 |
| `DELETE /api/v1/oauth/connected/{token_id}` | セッション | 接続済みアプリを1件失効 |
| `GET /api/v1/oauth/authorize` | セッション | 認可リクエストを検証・プレビュー |
| `POST /api/v1/oauth/authorize` | セッション | 認可リクエストを承認・拒否 |
| `POST /api/v1/oauth/token` | 公開 | 認可コードを交換、またはトークンをリフレッシュ |
| `POST /api/v1/oauth/revoke` | 公開 | アクセス/リフレッシュトークンを失効 |

リクエスト・エラー形式を含む規範的な定義は[クライアントAPI仕様](https://github.com/Linoa-pc/Linoa/blob/main/docs/spec/05-client-api.md) §11を参照してください。

---
title: "Linoa Protocol v0.2"
description: "Linoa Protocol v0.2 概要：識別子、イベント、署名、redaction、連合、E2EE、同期、ゲートウェイ、拡張。"
lead: "Linoa Protocolは、クライアント、サーバー、連合、音声シグナリングが共有するワイヤー仕様です。実装非依存であり、GoサーバーとTypeScriptクライアントは仕様を実践するための存在で、仕様そのものを定義するものではありません。v0.2が現在のドラフトです。"
---

<Callout title="仕様の構成">
v0.2は、概要、識別子とディスカバリ、イベント、サーバー認証、連合API、クライアントAPI、ゲートウェイ、同期とオフライン、E2EE、バージョニング／拡張、セキュリティ考慮、音声シグナリングの各文書に分かれています。散文仕様に加えて機械可読なスキーマと例も付属します。
</Callout>

## 識別子とディスカバリ

- **ハンドル** — ユーザーは `localpart@server`、コミュニティは表示上 `!localpart@server`。
- **オブジェクトID** — 型プレフィックス付きULID：`usr_`、`com_`、`chn_`、`rol_`、`evt_`、`att_`、`dev_`、`ses_`、E2EE系の `ikey_`、`dkey_`、`clm_`、`env_` など。
- **WebFinger** — ハンドルをアクター／プロフィールエンドポイントへ解決。
- **サーバー記述子** — `/.well-known/linoa` がサーバーID、エンドポイント、プロトコル版、機能フラグ、制限、恒久的な鍵履歴を公開。
- **サーバー名** — 正規化された小文字の host または host:port。恒久的なIDで、リファレンスサーバーは固定済みIDファイルと異なる設定では起動しません。

## イベントモデル

コミュニティ状態は署名付きイベントの追記専用ログです。各イベントはコミュニティ内で連続した `seq` と安定した `event_id` を持ちます。メッセージIDは `message.created` イベントのIDです。既読状態とタイピングはイベントではありません。

```json
{
  "event_id": "evt_01...",
  "community_id": "com_01...",
  "seq": 42,
  "type": "message.created",
  "actor": "bob@server-b.example",
  "origin_server": "server-b.example",
  "origin_epoch": "ep_01...",
  "origin_seq": 57,
  "channel_id": "chn_01...",
  "created_at": "2026-12-17T12:00:00.000Z",
  "payload": { "content": "Hello" },
  "payload_sha256": "<64 lowercase hex>",
  "origin_signature": { "signer": "server-b.example", "key_id": "key_01...", "alg": "ed25519", "value": "..." },
  "actor_signature": null,
  "signatures": [{ "role": "authority", "signer": "server-a.example", "key_id": "key_01...", "alg": "ed25519", "value": "..." }]
}
```

- `payload_sha256` は `payload` のJCS正規形に対するSHA-256です。
- **Origin署名** はアクターのホームサーバーがOriginコア（Originエポック／シーケンス、チャンネル、時刻、ペイロードハッシュ）に署名したものです。
- **権威署名** はホストがシーケンス割り当て後に追加し、Origin署名と任意のアクター署名を含むイベント全体を束縛します。
- **Originエポック** — `(origin_server, origin_epoch, origin_seq)` で投稿を重複排除します。競合時はOriginがエポックを更新して再試行します。

## 検証可能なredaction

メッセージを削除すると `message.deleted` イベントを追記し、対象の `message.created` と、それを対象とするすべての `message.edited` のペイロードを厳密に `{"redacted": true}` へ置き換えます。ハッシュと署名は変わらないため、内容と添付ブロブを消しつつ履歴の検証可能性を保ちます。任意のアクター署名やホストポリシーによる消去も同じ仕組みを使います。

## イベント型

| グループ | 例 |
| --- | --- |
| コミュニティライフサイクル | `community.created`、`updated`、`deleted`、`authority_changed` |
| チャンネル・ロール | `channel.created/updated/deleted`、`role.created/updated/deleted` |
| メンバーシップ | `member.joined/left/kicked/banned/unbanned`、`roles_updated`、`timed_out`、`profile_updated` |
| メッセージ | `message.created/edited/deleted`、`reaction.added/removed` |
| 拡張 | `x-linoa-pins.pinned/unpinned` などベンダープレフィックス付きイベント |

## 連合API

連合は `/federation/v1` 配下の署名付きHTTPS APIです。ホストベースモデルと移行手順は[連合](/ja/docs/federation)ガイドで説明しています。主要エンドポイントはコミュニティ記述子、参加／退出、候補イベント投稿、イベントpullとinbox配送、メディア／添付、プロフィールとアバター、招待、E2EE封筒配送、音声シグナリング、ホスト移行をカバーします。

リクエストにはサーバーID、鍵ID、タイムスタンプ、署名、プロトコル版のヘッダーが付きます。すべての呼び出しにリプレイ保護、記述子の鍵継続性検証、有効期間検証が適用されます。

## クライアントAPIとゲートウェイ

クライアントはホームサーバーとだけ通信します。`/api/v1` のREST APIが認証、アカウント、デバイス、コミュニティ、チャンネル、メッセージ、リアクション、添付、既読状態、検索、E2EEのKeyPackage／メールボックス、通知設定、音声ICEサーバー、管理操作を扱います。

サードパーティアプリはOAuth 2.0 Authorization Code + PKCEで接続でき、`profile`、`read`、`write`、`gateway`、`e2ee` のスコープ付きトークンを利用します。ユーザーは同意画面でアクセスを承認し、接続済みアプリを確認・失効できます。詳しくは[外部アプリとOAuth](/ja/docs/apps)を参照してください。

`/gateway/v1` のWebSocketゲートウェイがリアルタイムストリームを提供します。コミュニティイベントストリーム（イベントと可視性スタブ）、チャンネル購読、タイピング、既読状態、音声ルーム操作を運びます。クライアントはチャンネル履歴をRESTで遅延読み込みし、ゲートウェイのカーソルでライブ配送を受けます。

## 同期とオフライン動作

- イベントシーケンスは連続・順序付きで、受信側はコミュニティごとのカーソルを進め、欠番を `?since=` のpullで修復します。
- 書き込みリクエストは冪等キーを使い、タイムアウト後の再試行で重複しません。
- クライアントは送信メッセージをローカルにキューし、接続復帰時に同じ冪等キーで送信できます。
- 可視性スタブは正本イベントを保存せずにシーケンス位置を占有します。

## エンドツーエンド暗号化

プライベートな1対1・グループDMはMLS（RFC 9420）と暗号スイート `MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519` を使います。デバイス資格情報はハンドルとデバイスIDを結び、任意のユーザーID鍵がデバイスを証明します。会話ごとにsequencerがあり連続した封筒シーケンスを割り当て、封筒はサーバーにとって不透明で、デバイスごとのメールボックスへ配送されackされます。信頼モデルは[セキュリティとプライバシー](/ja/docs/security)を参照してください。

## 音声シグナリング

音声ルームはチャンネルごとのメモリ内ルームで、ホストが権威を持ちます。ゲートウェイ操作が参加、参加結果、ピア参加／退出、シグナル、退出を扱い、リモート参加者は署名付き連合ルートで中継されます。メディア自体はWebRTCメッシュで、必要に応じてTURNを経由します。詳細は[音声・ビデオ](/ja/docs/voice)を参照してください。

## バージョニングと拡張

- 記述子はプロトコル版と、`federation.host`、`federation.participant`、`e2ee.mls`、`voice.webrtc`、`oauth.pkce`、`discovery.directory` などの機能フラグを広告します。
- 未知のフィールドやイベント型は設計上許容され、ベンダー拡張は `x-<vendor>-` 名を使います。
- 予約されたフックには `authority.mode: "replicated"`、`causality`、`actor_signature` の強制、イベント単位のレプリカ証明が含まれます。
- 破壊的変更はプロトコル版の更新が必要で、追加機能は記述子と機能フラグで交渉します。

## 適合性

リファレンス実装は仕様を規範として扱い、Goテストで署名付き記述子、鍵ローテーションと失効、3サーバー連合、ホスト移行、MLSリレー、音声シグナリング、権限強制を検証します。サードパーティ実装は仕様付属のJSONスキーマと例で検証することを推奨します。

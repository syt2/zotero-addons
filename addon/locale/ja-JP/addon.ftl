addon-name = Zotero アドオンマーケット
menuitem-addons = アドオンマーケット
filter-all-tags = すべてのタグ
menu-tags = タグ
name = 名前
description = 説明
stars = ⭐️
state = インストール状態
unknown = 不明
menu-name = 名前
menu-desc = 説明
menu-star = ⭐️
menu-author = 作者
menu-install-state = ローカル状態
menu-remote-update-time = リリース日時
menu-remote-version = 最新バージョン
menu-local-version = ローカルバージョン
menu-download-latest-count = ダウンロード数@最新
menu-download-all-count = ダウンロード数@合計
install-failed = { $name } のインストールに失敗しました
install-succeed = { $name } のインストールに成功しました
download-failed = { $name } のダウンロードに失敗しました
uninstall-succeed = { $name } のアンインストールに成功しました
uninstall-failed = { $name } のアンインストールに失敗しました
uninstall-confirm-title = アドオンをアンインストールしますか？
install-failed-uncompatible = このアドオンは現在のZoteroバージョンに対応していません。
uninstall-confirm-message = { $name } をアンインストールしてもよろしいですか？
uninstall-confirm-confirm = アンインストール
update-all-uncompatible-title = 非対応アドオンを更新しますか？
update-all-uncompatible-message = 非対応のアドオンが見つかりました。これらを更新しますか？
update-all-uncompatible-confirm = 更新
installing = { $name } をインストール中
downloading = { $name } をダウンロード中
downloading-source = ソース { $name }
update-succeed = 更新に成功しました
state-unknown = ⚠️ 不明
state-uncompatible = ❌ 非対応
state-installed = ✅ インストール済み
state-notInstalled = 🚧 未インストール
state-pendingUninstall = 🚮 アンインストール済み
state-outdate = ⬆️ 更新可能
state-disabled = 🚫 無効
scheme-config-success = ソースの設定に成功しました
scheme-install-confirm-title = 不明なアドオンをインストールしますか？
scheme-install-confirm-message = 不明なソースからアドオンをインストールしてもよろしいですか？
scheme-install-confirm-confirm = インストール

source-custom = カスタム
source-auto = 自動
source-zotero-scraper-github = GitHub
source-zotero-scraper-gitee = Gitee
source-zotero-scraper-ghproxy = gh-proxy
source-zotero-scraper-ghfast = ghFast
source-zotero-scraper-ghproxynet = ghProxyNet
source-zotero-scraper-jsdelivr = jsDelivr

menu-install = インストール
menu-update = 更新
menu-reinstall = 再インストール
menu-install-and-update = インストール & 更新
menu-uninstall = アンインストール
menu-remove = 削除
menu-uninstall-undo = 復元
menu-homepage = ホームページ
menu-refresh = アドオンリストを更新
menu-systemAddon = インストール済みアドオンを管理
menu-updateAllIfNeed = アップグレード可能なアドオンを更新
menu-enable = 有効化
menu-disable = 無効化
menu-items-count = 件
menu-open-xpi-location = ファイルマネージャーで表示
menu-history-versions = 過去のバージョン…
menu-rollback-previous = 利用可能な1つ前のバージョンに戻す

source-github = GitHub
source-gitee = Gitee
source-jsdelivr = jsDelivr
source-ghproxy = gh-proxy
source-ghfast = ghFast
source-ghproxynet = ghProxyNet
source-kgithub = kGitHub
source-others = 不明

release-uncompatible-description = このバージョンは ({ $minVersion })-({ $maxVersion }) 向けです。現在のZoteroバージョン ({ $currentVersion }) と互換性がない可能性があります。
release-previous-major-description = This release has not declared support for Zotero { $currentVersion }; the version targeting Zotero { $targetVersion } will be used. Install it only after confirming compatibility.

guide-guide-done = 完了
guide-open-addons-table-title = アドオンマーケットを開く
guide-open-addons-table-message = クリックしてアドオンマーケットに入り、Zotero内で直接アドオンを検索・インストールできます。
guide-addons-table-switch-source-title = ソースを切り替え
guide-addons-table-switch-source-message = ページが空白、エラーが発生、またはアドオンを取得できない場合は、ソースを切り替えてみてください。

send-button-status-login = ログイン

history-version-title = 過去のバージョン
column-version = バージョン
column-release-date = リリース日
column-compatibility = 互換性
compatibility-unknown = ❓
compatibility-compatible = ✅ ({ $minVersion } - { $maxVersion })
compatibility-incompatible = ⚠️ ({ $minVersion } - { $maxVersion })
menu-install-version = このバージョンをインストール
menu-goto-release = リリースページへ

# ロールバック / 履歴
rollback-previous-button = 利用可能な1つ前のバージョンに戻す
rollback-previous-confirm-title = アドオンを戻しますか？
rollback-previous-confirm-message = { $name } を { $currentVersion } から利用可能な1つ前のバージョン { $targetVersion } に戻しますか？
rollback-previous-confirm-confirm = 戻す
rollback-previous-not-found = 現在のバージョン（{ $currentVersion }）より前の利用可能なバージョンが見つかりません。
rollback-previous-no-download = 利用可能な1つ前のバージョン { $targetVersion } のダウンロード可能な XPI が見つかりません。

xpi-drop-title = ファイルからアドオンをインストール
xpi-drop-message = 以下の XPI ファイルをインストールしますか？
    { $files }
xpi-drop-invalid = このファイルは有効なアドオンパッケージではありません。

xpi-drop-install = インストール
xpi-drop-cancel = キャンセル

showCompatibleAddons = 互換バージョンのみ
showAllAddons = すべてのアドオンを表示
filterByTag = タグ：
addonScope = 互換性：

empty-state-switch-source = No add-ons loaded. Try refreshing or switching sources below.
empty-state-custom-empty = Enter a custom source URL below, or switch sources.
empty-state-custom-failed = Failed to load custom source. Check the URL or switch sources.
empty-state-no-match = No matching add-ons

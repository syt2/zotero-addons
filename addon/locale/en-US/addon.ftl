addon-name = Add-on Market for Zotero
menuitem-addons = Add-on Market
filter-all-tags = All Tags
menu-tags = Tags
name = Name
description = Description
stars = ⭐️
state = Install status
unknown = Unknown
menu-name = Name
menu-desc = Description
menu-star = ⭐️
menu-author = Author
menu-install-state = Local status
menu-remote-update-time = Release time
menu-remote-version = Latest version
menu-local-version = Local version
menu-download-latest-count = Downloads@latest
menu-download-all-count = Downloads@all
install-failed = Install { $name } failed
install-succeed = Install { $name } succeed
download-failed = Download { $name } failed
uninstall-succeed = Uninstall { $name } succeed
uninstall-failed = Uninstall { $name } failed
uninstall-confirm-title = Uninstall add-on?
install-failed-uncompatible = This Add-on is not adapted to current version of Zotero.
uninstall-confirm-message = Are you sure you want to uninstall { $name }? 
uninstall-confirm-confirm = Uninstall
update-all-uncompatible-title = Update uncompatible add-ons?
update-all-uncompatible-message = Found uncompatible add-ons, do you want to update these uncompatible add-ons?
update-all-uncompatible-confirm = Update
installing = Installing { $name } 
downloading = Downloading { $name } 
downloading-source = source { $name } 
update-succeed = Update succeed
state-unknown = ⚠️ Unknown
state-uncompatible = ❌ Uncompatible
state-installed = ✅ Installed
state-notInstalled = 🚧 Not installed 
state-pendingUninstall = 🚮 Uninstalled
state-outdate = ⬆️ Upgradable
state-disabled = 🚫 Disabled
scheme-config-success = Config source succeed
scheme-install-confirm-title = Install unknown add-on?
scheme-install-confirm-message = Are you sure you want to install add-on from unknown source? 
scheme-install-confirm-confirm = Install

source-custom = Custom
source-auto = Auto
source-zotero-scraper-github = GitHub
source-zotero-scraper-gitee = Gitee
source-zotero-scraper-ghproxy = gh-proxy
source-zotero-scraper-ghfast = ghFast
source-zotero-scraper-ghproxynet = ghProxyNet
source-zotero-scraper-jsdelivr = jsDelivr

menu-install = Install
menu-update = Update
menu-reinstall = Reinstall
menu-install-and-update = Install & Update
menu-uninstall = Uninstall
menu-remove = Remove
menu-uninstall-undo = Restore
menu-homepage = Homepage
menu-refresh = Refresh add-on list
menu-systemAddon = Manage installed add-ons
menu-updateAllIfNeed = Update upgradable add-ons
menu-enable = Enable
menu-disable = Disable
menu-items-count = items
menu-open-xpi-location = Show in File Manager
menu-history-versions = Historical Versions…
menu-rollback-previous = Roll back to previous available version

source-github = GitHub
source-gitee = Gitee
source-jsdelivr = jsDelivr
source-ghproxy = gh-proxy
source-ghfast = ghFast
source-ghproxynet = ghProxyNet
source-kgithub = kGitHub
source-others = Unknown

release-uncompatible-description = This version is suitable for ({ $minVersion })-({ $maxVersion }), it may not be compatible with your current version of Zotero ({ $currentVersion }).
release-previous-major-description = This release has not declared support for Zotero { $currentVersion }; the version targeting Zotero { $targetVersion } will be used. Install it only after confirming compatibility.

guide-guide-done = Done
guide-open-addons-table-title = Open add-on market
guide-open-addons-table-message = Click to enter the Add-on market, directly search and install add-ons within Zotero.
guide-addons-table-switch-source-title = Switch source
guide-addons-table-switch-source-message = Switch Add-on data source if page is blank, encounters an error, or fails to retrieve add-ons.

send-button-status-login = login

history-version-title = Historical Versions
column-version = Version
column-release-date = Release Date
column-compatibility = Compatibility
compatibility-unknown = ❓
compatibility-compatible = ✅ ({ $minVersion } - { $maxVersion })
compatibility-incompatible = ⚠️ ({ $minVersion } - { $maxVersion })
menu-install-version = Install This Version
menu-goto-release = Go to Release Page

# Rollback / historical versions
rollback-previous-button = Roll back to previous available version
rollback-previous-confirm-title = Roll back add-on?
rollback-previous-confirm-message = Roll back { $name } from { $currentVersion } to previous available version { $targetVersion }?
rollback-previous-confirm-confirm = Roll back
rollback-previous-not-found = No previous available version found for current version ({ $currentVersion }).
rollback-previous-no-download = Cannot find a downloadable XPI for previous available version { $targetVersion }.

xpi-drop-title = Install add-on from file
xpi-drop-message = Install the following XPI files?
    { $files }
xpi-drop-invalid = This file is not a valid add-on package.

xpi-drop-install = Install
xpi-drop-cancel = Cancel

showCompatibleAddons = Compatible only
showAllAddons = Show all add-ons
filterByTag = Tags:
addonScope = Compatibility:

empty-state-switch-source = No add-ons loaded. Try refreshing or switching sources below.
empty-state-custom-empty = Enter a custom source URL below, or switch sources.
empty-state-custom-failed = Failed to load custom source. Check the URL or switch sources.
empty-state-no-match = No matching add-ons

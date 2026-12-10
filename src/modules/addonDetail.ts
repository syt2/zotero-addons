import {
  AddonInfo,
  AddonInfoManager,
  addonCanUpdateToDisplayedRelease,
  addonReleaseCanBeInstalled,
  addonReleaseTime,
  displayAddonReleaseInfo,
  fetchHistoricalReleases,
  historicalReleaseDownloadUrls,
  HistoricalRelease,
  relatedAddons,
  xpiDownloadUrls,
  isScraperSource,
  isVersionCompatible,
} from "./addonInfo";
import { HistoricalVersions } from "./historicalVersions";
import { getString } from "../utils/locale";
import { resolveAddonDescription } from "../utils/addonDescription";
import { installAddonFrom, undoUninstall, uninstall } from "../services";
import { config } from "../../package.json";
import { getActiveWindow, isWindowAlive } from "../utils/window";
import { getXPIDatabase, getAddonManager } from "../utils/compat";
import { DetailButtonHandler } from "../ui/detail";

export class AddonInfoDetail {
  private static window: Window | null;
  private static addonInfo?: AddonInfo;
  private static readonly CACHE_TTL_MS = 24 * 60 * 60 * 1000;
  private static historicalReleasesCache = new Map<
    string,
    { releases: HistoricalRelease[]; timestamp: number }
  >();

  /**
   * Close detail window
   */
  static async close() {
    this.window?.close();
    HistoricalVersions.close();
  }

  /**
   * Show detail window for specific AddonInfo
   * @param addonInfo AddonInfo specified
   */
  static async showDetailWindow(addonInfo: AddonInfo) {
    this.close();
    this.addonInfo = addonInfo;
    let resolveInit: () => void;
    const _initPromise = new Promise<void>((resolve) => {
      resolveInit = resolve;
    });
    const windowArgs = {
      _initPromise: {
        promise: _initPromise,
        resolve: resolveInit!,
      },
      addonInfo: addonInfo,
      // site:
      //   __env__ === "development"
      //     ? "Zotero Plugin Market"
      //     : "Zotero Plugin Market",
      site: "Zotero Plugin Market",
      downloadSourceAction: async (url: string) => {
        const response = await Zotero.HTTP.request("GET", url);
        return btoa(response.response);
      },
      openInViewAction: (url: string) => Zotero.openInViewer(url),
      zotero: Zotero,
    };
    const win = Zotero.getMainWindow().openDialog(
      `chrome://${config.addonRef}/content/addonDetail.xhtml`,
      `${config.addonRef}-addonDetail`,
      `chrome,centerscreen,resizable,status,dialog=no,width=800,height=640`,
      windowArgs,
    );
    await windowArgs._initPromise.promise;
    this.window = win;
    win?.addEventListener("keypress", (e: KeyboardEvent) => {
      if (
        ((Zotero.isMac && e.metaKey && !e.ctrlKey) ||
          (!Zotero.isMac && e.ctrlKey)) &&
        !e.altKey &&
        e.key === "w"
      ) {
        this.close();
      }
    });
    if (win) {
      win.onclose = () => {
        HistoricalVersions.close();
      };
    }

    // Bind action buttons using DetailButtonHandler
    if (!win) return;
    const buttonHandler = new DetailButtonHandler(win);
    buttonHandler.bindButtons([
      { selector: "#install", action: () => this.installAddon(addonInfo) },
      { selector: "#update", action: () => this.installAddon(addonInfo) },
      { selector: "#reinstall", action: () => this.installAddon(addonInfo) },
      {
        selector: "#uninstall",
        action: async () => {
          await uninstall(await this.localAddon(), { popConfirmDialog: true });
        },
      },
      {
        selector: "#remove",
        action: async () => {
          await uninstall(await this.localAddon());
        },
      },
      {
        selector: "#uninstallUndo",
        action: async () => {
          await undoUninstall(await this.localAddon());
        },
      },
      {
        selector: "#enable",
        action: async () => {
          await (await this.localAddon()).enable();
        },
      },
      {
        selector: "#disable",
        action: async () => {
          await (await this.localAddon()).disable();
        },
      },
    ]);

    // Bind link elements
    buttonHandler.bindLinkElement("#author-name", () => addonInfo.author?.url);
    buttonHandler.bindLinkElement("#avatar-icon", () => addonInfo.author?.url);
    buttonHandler.bindLinkElement(
      "#addon-name",
      () => addonInfo.repo && `https://github.com/${addonInfo.repo}`,
    );
    buttonHandler.bindLinkElement(
      "#addon-icon",
      () => addonInfo.repo && `https://github.com/${addonInfo.repo}`,
    );

    await this.refresh();
  }

  private static async installAddon(addon: AddonInfo) {
    if (!addonReleaseCanBeInstalled(addon)) {
      return;
    }
    const releaseInfo = displayAddonReleaseInfo(addon)?.release;
    const urls = xpiDownloadUrls(addon, releaseInfo).filter((x) => {
      return (x?.length ?? 0) > 0;
    }) as string[];
    if (urls.length === 0) {
      return;
    }
    await installAddonFrom(urls, {
      name: releaseInfo?.name ?? addon.name,
      popWin: true,
    });
  }

  /**
   * Roll back the specified add-on to its previous available version.
   * This does not require the detail window to be open.
   */
  static async rollbackToPrevious(addonInfo: AddonInfo) {
    if (!isScraperSource() || !addonInfo.repo) {
      return;
    }
    const relatedAddonList = await relatedAddons(
      [addonInfo],
      this.relatedCatalog(addonInfo),
    );
    const localAddon =
      relatedAddonList.length > 0 ? relatedAddonList[0][1] : undefined;
    const currentLocalVersion = localAddon?.version;
    if (!currentLocalVersion) {
      return;
    }
    await this.rollbackToPreviousAvailableVersion(
      addonInfo,
      currentLocalVersion,
    );
  }

  static async canRollbackToPreviousAvailable(
    addonInfo: AddonInfo,
    currentLocalVersion: string,
  ) {
    return !!(await this.getPreviousAvailableRelease(
      addonInfo,
      currentLocalVersion,
    ));
  }

  private static get installButton() {
    return this.window?.document.querySelector("#install") as HTMLButtonElement;
  }
  private static get updateButton() {
    return this.window?.document.querySelector("#update") as HTMLButtonElement;
  }
  private static get reinstallButton() {
    return this.window?.document.querySelector(
      "#reinstall",
    ) as HTMLButtonElement;
  }
  private static get uninstallButton() {
    return this.window?.document.querySelector(
      "#uninstall",
    ) as HTMLButtonElement;
  }
  private static get removeButton() {
    return this.window?.document.querySelector("#remove") as HTMLButtonElement;
  }
  private static get uninstallUndoButton() {
    return this.window?.document.querySelector(
      "#uninstallUndo",
    ) as HTMLButtonElement;
  }
  private static get enableButton() {
    return this.window?.document.querySelector("#enable") as HTMLButtonElement;
  }
  private static get disableButton() {
    return this.window?.document.querySelector("#disable") as HTMLButtonElement;
  }
  private static get authorName() {
    return this.window?.document.querySelector(
      "#author-name",
    ) as HTMLLinkElement;
  }
  private static get authorIcon() {
    return this.window?.document.querySelector(
      "#avatar-icon",
    ) as HTMLImageElement;
  }
  private static get addonName() {
    return this.window?.document.querySelector(
      "#addon-name",
    ) as HTMLLinkElement;
  }
  private static get addonIcon() {
    return this.window?.document.querySelector(
      "#addon-icon",
    ) as HTMLImageElement;
  }
  private static get uncompatibleDescription() {
    return this.window?.document.querySelector(
      "#uncompatibleDescription",
    ) as HTMLLabelElement;
  }
  private static get historyVersionsButton() {
    return this.window?.document.querySelector(
      "#history-versions",
    ) as HTMLButtonElement;
  }
  private static get rollbackPreviousButton() {
    return this.window?.document.querySelector(
      "#rollback-previous",
    ) as HTMLButtonElement;
  }
  private static relatedCatalog(addonInfo: AddonInfo) {
    const catalog = AddonInfoManager.shared.addonInfos;
    return catalog.includes(addonInfo) ? catalog : [addonInfo];
  }

  private static async localAddon(): Promise<any | undefined> {
    if (!this.addonInfo) {
      return undefined;
    }
    const relateAddons = await relatedAddons(
      [this.addonInfo],
      this.relatedCatalog(this.addonInfo),
    );
    let localAddon: any = undefined;
    if (relateAddons.length > 0 && relateAddons[0][1]) {
      localAddon = relateAddons[0][1];
    }
    return localAddon;
  }

  /**
   * Refresh shown detail window if need
   */
  static async refresh() {
    const win = this.window;
    const addonInfo = this.addonInfo;
    if (!win || !addonInfo || !isWindowAlive(win)) {
      return;
    }
    const releaseMatch = displayAddonReleaseInfo(addonInfo);
    const releaseInfo = releaseMatch?.release;
    const tagName = releaseInfo?.tagName;
    const version = releaseInfo?.xpiVersion;
    const releaseTime = addonReleaseTime(addonInfo, releaseInfo);
    // Get related addon info once (avoid duplicate relatedAddons calls)
    const relatedAddonList = await relatedAddons(
      [addonInfo],
      this.relatedCatalog(addonInfo),
    );
    const localAddon =
      relatedAddonList.length > 0 ? relatedAddonList[0][1] : undefined;

    const windowTitle = win.document.querySelector(
      "#win-title",
    ) as HTMLTitleElement;
    windowTitle.textContent = releaseInfo?.name ?? addonInfo.name ?? "";

    this.addonIcon.src = localAddon
      ? getAddonManager().getPreferredIconURL(localAddon)
      : "";
    this.addonIcon.hidden = !localAddon;
    this.addonName.textContent = releaseInfo?.name ?? addonInfo.name ?? "";

    this.authorIcon.src = addonInfo.author?.avatar ?? "";
    this.authorName.textContent = addonInfo.author?.name ?? "Unknown";

    const starIcon = win.document.querySelector(
      "#stars-icon",
    ) as HTMLImageElement;
    starIcon.src = `https://img.shields.io/github/stars/${addonInfo.repo}?label=${getString("menu-star")}`;
    const downloadLatestCountIcon = win.document.querySelector(
      "#download-latest-count-icon",
    ) as HTMLImageElement;
    downloadLatestCountIcon.src = tagName
      ? `https://img.shields.io/github/downloads/${addonInfo.repo}/${tagName}/total?label=${getString("menu-download-latest-count")}`
      : "";
    const remoteVersionIcon = win.document.querySelector(
      "#remote-version-icon",
    ) as HTMLImageElement;
    remoteVersionIcon.src = `https://img.shields.io/badge/${getString("menu-remote-version")}-${version?.replace("-", "--") ?? getString("unknown")}-orange`;
    const localVersionIcon = win.document.querySelector(
      "#local-version-icon",
    ) as HTMLImageElement;
    localVersionIcon.src = localAddon?.version
      ? `https://img.shields.io/badge/${getString("menu-local-version")}-${localAddon.version.replace("-", "--")}-red`
      : "";
    const releaseTimeIcon = win.document.querySelector(
      "#release-time-icon",
    ) as HTMLImageElement;
    releaseTimeIcon.src = releaseTime
      ? `https://img.shields.io/badge/${getString("menu-remote-update-time")}-${releaseTime}-yellowgreen`
      : "";

    const description = win.document.querySelector(
      "#description",
    ) as HTMLLabelElement;
    const originalDescriptionText =
      localAddon?.description?.trim() ||
      releaseInfo?.description?.trim() ||
      addonInfo.description?.trim() ||
      "";
    const resolvedDescription = resolveAddonDescription(
      addonInfo,
      releaseInfo,
      undefined,
      localAddon?.description,
    );
    description.textContent = resolvedDescription;

    const originalDescription = win.document.querySelector(
      "#original-description",
    ) as HTMLLabelElement | null;
    if (originalDescription) {
      if (
        originalDescriptionText &&
        originalDescriptionText !== resolvedDescription
      ) {
        originalDescription.textContent = originalDescriptionText;
        originalDescription.hidden = false;
      } else {
        originalDescription.textContent = "";
        originalDescription.hidden = true;
      }
    }

    this.uncompatibleDescription.hidden = true;
    if (releaseMatch?.eligibility === "previous-major") {
      this.uncompatibleDescription.hidden = false;
      this.uncompatibleDescription.textContent = getString(
        "release-previous-major-description",
        {
          args: {
            targetVersion: releaseInfo?.targetZoteroVersion,
            currentVersion: Zotero.version,
          },
        },
      );
    } else if (releaseMatch && !releaseMatch.compatible) {
      this.uncompatibleDescription.hidden = false;
      this.uncompatibleDescription.textContent =
        releaseInfo?.minZoteroVersion && releaseInfo.maxZoteroVersion
          ? getString("release-uncompatible-description", {
              args: {
                minVersion: releaseInfo.minZoteroVersion,
                maxVersion: releaseInfo.maxZoteroVersion,
                currentVersion: Zotero.version,
              },
            })
          : getString("state-uncompatible");
    }

    this.installButton.hidden = true;
    this.updateButton.hidden = true;
    this.reinstallButton.hidden = true;
    this.uninstallButton.hidden = true;
    this.removeButton.hidden = true;
    this.uninstallUndoButton.hidden = true;
    this.enableButton.hidden = true;
    this.disableButton.hidden = true;

    const canInstall = addonReleaseCanBeInstalled(addonInfo);
    if (relatedAddonList.length > 0) {
      if (!canInstall) {
        // Keep uninstall/enable controls below, but do not offer install or
        // update for a release this build cannot use.
      } else if (relatedAddonList[0][1].appDisabled) {
        this.reinstallButton.hidden = false;
      } else if (
        addonCanUpdateToDisplayedRelease(
          relatedAddonList[0][0],
          relatedAddonList[0][1],
        )
      ) {
        this.updateButton.hidden = false;
      } else {
        this.reinstallButton.hidden = false;
      }
      const dbAddon = await getXPIDatabase().getAddon(
        (addon) => addon.id === relatedAddonList[0][1].id,
      );
      if (dbAddon) {
        if (dbAddon.pendingUninstall) {
          this.uninstallUndoButton.hidden = false;
        } else {
          this.uninstallButton.hidden = false;
        }
        this.removeButton.hidden = !dbAddon.pendingUninstall;
      }
      if (
        !relatedAddonList[0][1].appDisabled &&
        !(dbAddon && dbAddon.pendingUninstall)
      ) {
        if (relatedAddonList[0][1].userDisabled) {
          this.enableButton.hidden = false;
        } else {
          this.disableButton.hidden = false;
        }
      }
    } else if (canInstall) {
      this.installButton.hidden = false;
    }

    // Historical versions button (only for scraper sources)
    this.setupHistoryVersionsButton(addonInfo);
    await this.setupRollbackPreviousButton(addonInfo, localAddon);
  }

  /**
   * Set up the historical versions button
   */
  private static setupHistoryVersionsButton(addonInfo: AddonInfo) {
    const button = this.historyVersionsButton;
    if (!button) {
      return;
    }

    // Only show for scraper sources
    if (!isScraperSource()) {
      button.hidden = true;
      return;
    }

    button.hidden = false;

    // Remove existing event listener by cloning
    const newButton = button.cloneNode(true) as HTMLButtonElement;
    button.parentNode?.replaceChild(newButton, button);

    // Add click event listener
    newButton.addEventListener("click", () => {
      const name =
        displayAddonReleaseInfo(addonInfo)?.release.name ??
        addonInfo.name ??
        "";
      HistoricalVersions.showWindow(name, addonInfo.repo);
    });
  }

  /**
   * Set up "rollback to previous available version" button
   */
  private static async setupRollbackPreviousButton(
    addonInfo: AddonInfo,
    localAddon: any | undefined,
  ) {
    const button = this.rollbackPreviousButton;
    if (!button) {
      return;
    }

    // Only available for installed add-ons from scraper sources (historical releases are guaranteed)
    if (!isScraperSource() || !localAddon?.version || !addonInfo.repo) {
      button.hidden = true;
      return;
    }

    const targetRelease = await this.getPreviousAvailableRelease(
      addonInfo,
      localAddon.version,
    );
    if (!targetRelease) {
      button.hidden = true;
      return;
    }

    button.hidden = false;
    button.textContent = getString("rollback-previous-button");

    // Remove existing event listener by cloning
    const newButton = button.cloneNode(true) as HTMLButtonElement;
    button.parentNode?.replaceChild(newButton, button);

    newButton.addEventListener("click", async () => {
      await this.rollbackToPreviousAvailableVersion(
        addonInfo,
        localAddon.version,
      );
    });
  }

  private static normalizeVersion(v: string) {
    return (v ?? "").toLowerCase().trim().replace(/^v/, "").replace(/\s+/g, "");
  }

  private static compareVersions(a: string, b: string) {
    try {
      return Services.vc.compare(
        this.normalizeVersion(a) || "0",
        this.normalizeVersion(b) || "0",
      );
    } catch {
      return this.normalizeVersion(a).localeCompare(this.normalizeVersion(b));
    }
  }

  private static releaseVersionString(release: HistoricalRelease) {
    return release.addon_version || release.tag || "";
  }

  private static async getHistoricalReleases(repo: string) {
    const cached = this.historicalReleasesCache.get(repo);
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL_MS) {
      return cached.releases;
    }
    const releases = await fetchHistoricalReleases(repo);
    this.historicalReleasesCache.set(repo, { releases, timestamp: Date.now() });
    return releases;
  }

  private static showRollbackError(text: string) {
    new ztoolkit.ProgressWindow(getString("addon-name"), {
      window: getActiveWindow(),
      closeOnClick: true,
      closeTime: 3000,
    })
      .createLine({ text, type: "fail" })
      .show(3000);
  }

  private static isRollbackCandidate(
    release: HistoricalRelease,
    currentVersion: string,
  ) {
    const version = this.releaseVersionString(release);
    if (!version) {
      return false;
    }
    if (this.compareVersions(version, currentVersion) >= 0) {
      return false;
    }
    if (
      !isVersionCompatible(
        release.min_zotero_version,
        release.max_zotero_version,
      )
    ) {
      return false;
    }
    return historicalReleaseDownloadUrls(release).length > 0;
  }

  private static findPreviousAvailableRelease(
    releases: HistoricalRelease[],
    currentVersion: string,
  ): HistoricalRelease | undefined {
    const candidates = releases.filter((r) => {
      return this.isRollbackCandidate(r, currentVersion);
    });
    if (candidates.length === 0) {
      return undefined;
    }
    candidates.sort((a, b) => {
      const versionCompare = this.compareVersions(
        this.releaseVersionString(b),
        this.releaseVersionString(a),
      );
      if (versionCompare !== 0) {
        return versionCompare;
      }
      return (
        new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
      );
    });
    return candidates[0];
  }

  private static async getPreviousAvailableRelease(
    addonInfo: AddonInfo,
    currentLocalVersion: string,
  ) {
    if (!addonInfo.repo) {
      return undefined;
    }
    const releases = await this.getHistoricalReleases(addonInfo.repo);
    return this.findPreviousAvailableRelease(releases, currentLocalVersion);
  }

  private static async rollbackToPreviousAvailableVersion(
    addonInfo: AddonInfo,
    currentLocalVersion: string,
  ) {
    if (!addonInfo.repo) return;

    const prev = await this.getPreviousAvailableRelease(
      addonInfo,
      currentLocalVersion,
    );

    if (!prev) {
      this.showRollbackError(
        getString("rollback-previous-not-found", {
          args: { currentVersion: currentLocalVersion },
        }),
      );
      return;
    }

    const targetVersion = this.releaseVersionString(prev) || prev.tag;
    const urls = historicalReleaseDownloadUrls(prev);
    if (!urls || urls.length === 0) {
      this.showRollbackError(
        getString("rollback-previous-no-download", { args: { targetVersion } }),
      );
      return;
    }

    const confirm = await (Services as any).prompt.confirmEx(
      null as any,
      getString("rollback-previous-confirm-title"),
      getString("rollback-previous-confirm-message", {
        args: {
          name:
            displayAddonReleaseInfo(addonInfo)?.release.name ??
            addonInfo.name ??
            "Unknown",
          currentVersion: currentLocalVersion,
          targetVersion,
        },
      }),
      Services.prompt.BUTTON_POS_0! * Services.prompt.BUTTON_TITLE_IS_STRING! +
        Services.prompt.BUTTON_POS_1! * Services.prompt.BUTTON_TITLE_CANCEL!,
      getString("rollback-previous-confirm-confirm"),
      "",
      "",
      "",
      { value: false },
    );
    if (confirm !== 0) {
      return;
    }

    await installAddonFrom(urls, {
      name: displayAddonReleaseInfo(addonInfo)?.release.name ?? addonInfo.name,
      popWin: true,
    });
  }
}

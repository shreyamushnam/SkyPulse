import { useEffect, useState } from "react";
import { Capacitor, type PluginListenerHandle } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Keyboard } from "@capacitor/keyboard";
import { Network } from "@capacitor/network";
import { Share } from "@capacitor/share";
import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar, Style } from "@capacitor/status-bar";

/**
 * Initializes Capacitor Android native shell integrations (status bar,
 * splash screen dismissal, keyboard scrolling, and Android hardware back navigation).
 * Safely no-ops on desktop and mobile web browsers.
 */
export function useCapacitorNativeShell(): void {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    let backListener: PluginListenerHandle | null = null;

    async function setupNative() {
      try {
        await StatusBar.setStyle({ style: Style.Light });
        await StatusBar.setBackgroundColor({ color: "#EDEEE8" });
      } catch {
        // StatusBar unsupported on this platform
      }

      if (Capacitor.getPlatform() === "ios") {
        try {
          await Keyboard.setScroll({ isDisabled: false });
        } catch {
          // Keyboard plugin unavailable
        }
      }

      try {
        await SplashScreen.hide();
      } catch {
        // SplashScreen already hidden
      }

      try {
        backListener = await CapApp.addListener("backButton", ({ canGoBack }) => {
          const hasOpenOverlay = Boolean(
            document.querySelector(".sp-dialog-panel, .sp-drawer, .sp-modal")
          );
          if (hasOpenOverlay) {
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
            return;
          }

          const currentHash = window.location.hash.replace(/^#\/?/, "").trim();
          const atHomeRoot = !currentHash || currentHash === "/";

          if (!atHomeRoot && (canGoBack || window.history.length > 1)) {
            window.history.back();
            return;
          }

          if (!atHomeRoot) {
            window.location.hash = "#/";
            return;
          }

          void CapApp.exitApp();
        });
      } catch {
        // Hardware back listener unavailable
      }
    }

    void setupNative();

    return () => {
      void backListener?.remove();
    };
  }, []);
}

/**
 * Tracks network connectivity across Android Capacitor WebView and web browsers.
 */
export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const onBrowserOnline = () => setOnline(true);
    const onBrowserOffline = () => setOnline(false);

    window.addEventListener("online", onBrowserOnline);
    window.addEventListener("offline", onBrowserOffline);

    let netListener: PluginListenerHandle | null = null;

    if (Capacitor.isNativePlatform()) {
      Network.getStatus()
        .then((status) => setOnline(status.connected))
        .catch(() => {});

      Network.addListener("networkStatusChange", (status) => {
        setOnline(status.connected);
      })
        .then((handle) => {
          netListener = handle;
        })
        .catch(() => {});
    }

    return () => {
      window.removeEventListener("online", onBrowserOnline);
      window.removeEventListener("offline", onBrowserOffline);
      void netListener?.remove();
    };
  }, []);

  return online;
}

/**
 * Saves and shares text files (TXT receipts, CSV reports) natively on Android via
 * Capacitor Filesystem + Share, falling back to browser download on desktop web.
 */
export async function saveAndShareTextFile(
  filename: string,
  content: string,
  mimeType: string,
  shareTitle: string
): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      const saved = await Filesystem.writeFile({
        path: filename,
        data: content,
        directory: Directory.Cache,
        encoding: Encoding.UTF8,
      });

      await Share.share({
        title: shareTitle,
        text: shareTitle,
        url: saved.uri,
        dialogTitle: shareTitle,
      });
      return;
    } catch {
      // Fallback to web download if Share/Filesystem unavailable
    }
  }

  const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "./Banner.module.css";

type BannerImages = { desktop: string | null; mobile: string | null };
const mobileQuery = "(max-width: 767px)";

function subscribeToViewport(callback: () => void) {
  const query = window.matchMedia(mobileQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function getMobileSnapshot() {
  return window.matchMedia(mobileQuery).matches;
}

function BannerDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [images, setImages] = useState<BannerImages | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [dismissalChecked, setDismissalChecked] = useState(false);
  const [loadedSource, setLoadedSource] = useState<string | null>(null);
  const isMobile = useSyncExternalStore(subscribeToViewport, getMobileSnapshot, () => false);
  const source = (isMobile ? images?.mobile : images?.desktop) ?? null;


  useEffect(() => {
    try {
      setDismissed(window.sessionStorage.getItem("site-banner-dismissed") === "true");
    } catch {
      // If browser storage is unavailable, keep the banner usable for this page visit.
    }
    setDismissalChecked(true);
  }, []);

  const dismissBanner = () => {
    try {
      window.sessionStorage.setItem("site-banner-dismissed", "true");
    } catch {
      // The local dismissed state still closes the banner if browser storage is unavailable.
    }
    setDismissed(true);
  };

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/banner", { cache: "no-store", signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Banner unavailable");
        return response.json() as Promise<BannerImages>;
      })
      .then(setImages)
      .catch(() => { /* A missing or unavailable banner never blocks the page. */ });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (!element || !dismissalChecked || dismissed || !source || loadedSource !== source) return;

    element.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [dismissalChecked, dismissed, loadedSource, source]);

  if (!dismissalChecked || !source || dismissed) return null;

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-label="Website promotional banner"
      onCancel={(event) => { event.preventDefault(); dismissBanner(); }}
      onClick={(event) => { if (event.target === event.currentTarget) dismissBanner(); }}
    >
      <div className={styles.content}>
        <button className={styles.close} type="button" autoFocus aria-label="Close banner" onClick={() => dismissBanner()}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>
        {/* The filename and dimensions are supplied dynamically, so use the original asset. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={source}
          className={styles.image}
          src={source}
          alt="Promotional offers and announcements"
          decoding="async"
          onLoad={() => setLoadedSource(source)}
          onError={() => dismissBanner()}
        />
      </div>
    </dialog>
  );
}

export default function Banner() {
  // Keep one dialog instance across client-side navigation so it does not reopen per route.
  return <BannerDialog />;
}

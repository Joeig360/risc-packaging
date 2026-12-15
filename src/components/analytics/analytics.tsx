"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { analyticsLocation } from "@/lib/analytics-privacy";

// Both explicit approval and the existing enable switch are required. Clarity is gated separately.
const enabled = process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "true" && process.env.NEXT_PUBLIC_ANALYTICS_PRIVACY_VERIFIED === "true";
const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const clarityId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
const clarityEnabled = enabled && process.env.NEXT_PUBLIC_CLARITY_PRIVACY_VERIFIED === "true";

export function Analytics() {
  const pathname = usePathname();
  const initialized = useRef(false);
  const lastPath = useRef<string | null>(null);
  useEffect(() => {
    if (!enabled || !gaId || initialized.current) return;
    initialized.current = true;
    window.dataLayer = window.dataLayer || [];
    // Google tag expects the arguments object in dataLayer, not an ordinary array.
    // eslint-disable-next-line prefer-rest-params
    window.gtag = function () { window.dataLayer?.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", gaId, { send_page_view: false, page_location: analyticsLocation(window.location.origin, window.location.pathname), page_referrer: `${window.location.origin}/` });
  }, []);
  useEffect(() => {
    if (!enabled || !gaId || !window.gtag || lastPath.current === pathname) return;
    lastPath.current = pathname;
    const location = analyticsLocation(window.location.origin, pathname || "/");
    const referrer = `${window.location.origin}/`;
    window.gtag("set", { page_location: location, page_referrer: referrer });
    window.gtag("event", "page_view", { send_to: gaId, page_location: location, page_referrer: referrer });
  }, [pathname]);

  if (!enabled) return null;
  return <>
    {gaId && <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`} strategy="afterInteractive" />}
    {clarityEnabled && clarityId && <Script id="microsoft-clarity" strategy="afterInteractive">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script",${JSON.stringify(clarityId).replace(/</g, "\\u003c")});`}</Script>}
  </>;
}

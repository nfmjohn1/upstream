/**
 * Upstream — Embeddable Booking Widget Loader
 *
 * Usage:
 *   <script src="https://your-app.com/widget-embed.js"
 *           data-lodge="your-lodge-slug"
 *           data-height="700"></script>
 *
 * The script creates an iframe pointing to /widget/[slug] and
 * listens for postMessage resize events from the widget for
 * automatic height adjustment.
 */
(function () {
  "use strict";

  var script =
    document.currentScript ||
    document.querySelector("script[data-lodge]");

  if (!script) return;

  var slug = script.getAttribute("data-lodge");
  if (!slug) {
    console.error("[Upstream] Missing data-lodge attribute on embed script.");
    return;
  }

  var initialHeight = parseInt(script.getAttribute("data-height"), 10) || 700;

  // Derive the base URL from the script src
  var src = script.getAttribute("src") || "";
  var baseUrl = src.replace(/\/widget-embed\.js.*$/, "");
  if (!baseUrl) {
    // Fallback: assume same origin
    baseUrl = window.location.origin;
  }

  var widgetUrl = baseUrl + "/widget/" + encodeURIComponent(slug);

  // Create container
  var container = document.createElement("div");
  container.id = "upstream-booking-widget";
  container.style.width = "100%";
  container.style.maxWidth = "100%";

  // Create iframe
  var iframe = document.createElement("iframe");
  iframe.src = widgetUrl;
  iframe.style.width = "100%";
  iframe.style.height = initialHeight + "px";
  iframe.style.border = "none";
  iframe.style.borderRadius = "2px";
  iframe.style.overflow = "hidden";
  iframe.setAttribute("title", "Book your stay");
  iframe.setAttribute("loading", "lazy");
  iframe.setAttribute(
    "allow",
    "payment"
  );

  container.appendChild(iframe);

  // Insert after the script tag
  script.parentNode.insertBefore(container, script.nextSibling);

  // Listen for resize messages from the widget
  window.addEventListener("message", function (event) {
    if (!event.data || event.data.type !== "upstream-widget-resize") return;
    var newHeight = event.data.height;
    if (typeof newHeight === "number" && newHeight > 0) {
      iframe.style.height = newHeight + "px";
    }
  });
})();

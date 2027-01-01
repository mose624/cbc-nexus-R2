/**
 * Cloudflare Pages global HTML middleware.
 * Adds the CBE Nexus language selector to every public HTML page, including
 * static pages that do not pass through the Render Node server.
 */
export async function onRequest(context) {
  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  const pathname = new URL(context.request.url).pathname;

  if (!contentType.includes("text/html") ||
      pathname.startsWith("/admin") ||
      pathname.includes("admin-console") ||
      pathname.includes("admin-login")) {
    return response;
  }

  let hasSwitcher = false;
  return new HTMLRewriter()
    .on('script[src*="cbe-multilingual.js"]', {
      element() { hasSwitcher = true; }
    })
    .on("body", {
      element(element) {
        if (!hasSwitcher) {
          element.append(
            '<script src="/cbe-multilingual.js?v=20270101-2" defer></script>',
            { html: true }
          );
        }
      }
    })
    .transform(response);
}

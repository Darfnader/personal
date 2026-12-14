/* PDF viewer for the CV and Teaching Portfolio pages.
   Draws each PDF page with PDF.js (Mozilla's PDF engine, the one built into Firefox),
   so documents look the same in every browser and on phones, instead of relying on
   each browser's own built-in viewer.

   Usage in HTML:  <div class="pdf-viewer" data-pdf="static/file.pdf"> ...loading text... </div>
                   <script src="js/pdf-viewer.js" defer></script>
   Related CSS:    "PDF viewer" section of css/style.css
   Library:        PDF.js from the jsDelivr CDN, loaded only on pages that include this file.

   Pages are drawn only when scrolled near (and released when far away) to keep
   long documents light; they are redrawn sharply when the window is resized.
   Text stays selectable and links in the PDF stay clickable.

   Note: previews only work when the site is served over http(s) (the live site,
   or locally with `npx serve`). Browsers don't let a page opened straight from
   disk (file://) read the PDF, so a message saying so is shown instead. */

(async function () {

const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/";
const TIMEOUT_MS = 20000;   // give up and show the fallback if nothing has loaded by then
const viewers = document.querySelectorAll(".pdf-viewer[data-pdf]");
let pdfjsLib;

function showFallback(viewer, message) {
    if (viewer.classList.contains("pdf-ready")) return;
    if (message) viewer.querySelector(".pdf-fallback").textContent = message;
    viewer.classList.add("pdf-error");   // CSS hides "Loading…" and reveals the fallback
}

if (location.protocol === "file:") {
    viewers.forEach((viewer) => showFallback(viewer,
        "PDF previews don't work when this page is opened straight from your computer. " +
        "They work on the live site, or locally with `npx serve`. The download button above still works."));
    return;
}

viewers.forEach((viewer) => setTimeout(() => showFallback(viewer), TIMEOUT_MS));

try {
    pdfjsLib = await import(PDFJS + "build/pdf.min.mjs");
    pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + "build/pdf.worker.min.mjs";
    viewers.forEach(setUpViewer);
} catch (error) {
    // CDN unreachable or browser too old
    viewers.forEach((viewer) => showFallback(viewer));
}

async function setUpViewer(viewer) {
    let pdf;
    try {
        pdf = await pdfjsLib.getDocument({
            url: viewer.dataset.pdf,
            cMapUrl: PDFJS + "cmaps/",
            cMapPacked: true,
            standardFontDataUrl: PDFJS + "standard_fonts/",
        }).promise;
    } catch (error) {
        showFallback(viewer);
        return;
    }

    // One placeholder per page, already the right shape so the layout never jumps.
    const pages = [];
    for (let n = 1; n <= pdf.numPages; n++) {
        const page = await pdf.getPage(n);
        const base = page.getViewport({ scale: 1 });
        const el = document.createElement("div");
        el.className = "pdf-page";
        el.style.aspectRatio = base.width + " / " + base.height;
        el.setAttribute("aria-label", "Page " + n + " of " + pdf.numPages);
        el.dataset.index = pages.length;
        pages.push({ page, base, el, width: 0, task: null, visible: false });
    }
    viewer.replaceChildren(...pages.map((p) => p.el));
    viewer.classList.add("pdf-ready");

    // Draw pages as they approach the screen; free them once they are far away.
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            const p = pages[entry.target.dataset.index];
            p.visible = entry.isIntersecting;
            if (p.visible) drawPage(p);
            else clearPage(p);
        }
    }, { rootMargin: "1200px 0px" });
    pages.forEach((p) => observer.observe(p.el));

    // Redraw visible pages at the new size when the window is resized.
    let resizeTimer;
    new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => pages.forEach((p) => p.visible && drawPage(p)), 150);
    }).observe(viewer);
}

function drawPage(p) {
    const width = p.el.clientWidth;
    if (!width || p.width === width) return;   // already drawn at this size
    p.width = width;
    if (p.task) p.task.cancel();

    const scale = width / p.base.width;
    const viewport = p.page.getViewport({ scale });
    const ratio = window.devicePixelRatio || 1;   // extra pixels for sharp text on retina screens

    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width * ratio);
    canvas.height = Math.floor(viewport.height * ratio);

    const textLayer = document.createElement("div");
    textLayer.className = "textLayer";

    p.task = p.page.render({
        canvasContext: canvas.getContext("2d"),
        viewport,
        transform: ratio === 1 ? null : [ratio, 0, 0, ratio, 0, 0],
    });

    p.task.promise
        .then(async () => {
            // Swap in the finished drawing all at once, so resizing never flashes blank.
            p.el.style.setProperty("--scale-factor", scale);
            p.el.replaceChildren(canvas, textLayer, ...(await linksFor(p.page, viewport)));
            await new pdfjsLib.TextLayer({
                textContentSource: p.page.streamTextContent(),
                container: textLayer,
                viewport,
            }).render();
        })
        .catch(() => {});   // a cancelled draw (resized or scrolled away) lands here; nothing to do
}

function clearPage(p) {
    if (p.task) p.task.cancel();
    p.task = null;
    p.width = 0;
    p.el.replaceChildren();
}

// Clickable areas on top of links in the PDF (email, websites, DOIs...).
async function linksFor(page, viewport) {
    const annotations = await page.getAnnotations();
    return annotations
        .filter((a) => a.subtype === "Link" && a.url)
        .map((a) => {
            const [x1, y1, x2, y2] = pdfjsLib.Util.normalizeRect(
                viewport.convertToViewportRectangle(a.rect)
            );
            const link = document.createElement("a");
            link.className = "pdf-link";
            link.href = a.url;
            link.target = "_blank";
            link.rel = "noopener";
            link.title = a.url;
            Object.assign(link.style, {
                left: x1 + "px",
                top: y1 + "px",
                width: x2 - x1 + "px",
                height: y2 - y1 + "px",
            });
            return link;
        });
}

})();

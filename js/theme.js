/* Dark mode toggle — the only script on the site.
   Loaded in <head> so a saved theme applies before the page paints (no flash).
   Without JS the site still follows the visitor's OS light/dark setting. */
(function () {
    var root = document.documentElement;

    try {
        var saved = localStorage.getItem("theme");
        if (saved) root.dataset.theme = saved;
    } catch (e) {}

    document.addEventListener("click", function (event) {
        if (!event.target.closest(".theme-toggle")) return;

        var isDark = root.dataset.theme
            ? root.dataset.theme === "dark"
            : window.matchMedia("(prefers-color-scheme: dark)").matches;
        var next = isDark ? "light" : "dark";

        root.dataset.theme = next;
        try { localStorage.setItem("theme", next); } catch (e) {}
    });
})();

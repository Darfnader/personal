/* Research-area pills on the home page (index.html).
   Click a pill to show its description below the row; click it again to hide it.
   Only one description is open at a time.

   Related markup:  .topic-btn buttons in index.html, each with aria-controls="<panel id>"
   Related CSS:     "Research areas" section of css/style.css (.topic-btn, .topic-panel, .is-open)

   Loaded in <head> so the "js" class is set before the page paints. Without JS,
   all descriptions are simply shown open under the pills. */
(function () {
    document.documentElement.classList.add("js");

    document.addEventListener("click", function (event) {
        var clicked = event.target.closest(".topic-btn");
        if (!clicked) return;

        var wasOpen = clicked.getAttribute("aria-expanded") === "true";

        document.querySelectorAll(".topic-btn").forEach(function (btn) {
            var open = btn === clicked && !wasOpen;
            btn.setAttribute("aria-expanded", open);
            document.getElementById(btn.getAttribute("aria-controls"))
                .classList.toggle("is-open", open);
        });
    });
})();

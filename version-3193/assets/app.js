(function () {
    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    ready(function () {
        var toggle = document.querySelector("[data-menu-toggle]");
        var panel = document.querySelector("[data-mobile-panel]");
        if (toggle && panel) {
            toggle.addEventListener("click", function () {
                panel.classList.toggle("is-open");
            });
        }

        var backTop = document.querySelector("[data-back-top]");
        if (backTop) {
            window.addEventListener("scroll", function () {
                if (window.scrollY > 640) {
                    backTop.classList.add("is-visible");
                } else {
                    backTop.classList.remove("is-visible");
                }
            });
            backTop.addEventListener("click", function () {
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }

        var hero = document.querySelector("[data-hero]");
        if (hero) {
            var slides = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-slide]"));
            var dots = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-dot]"));
            var next = hero.querySelector("[data-hero-next]");
            var prev = hero.querySelector("[data-hero-prev]");
            var index = 0;
            var timer = null;

            function show(nextIndex) {
                if (!slides.length) {
                    return;
                }
                index = (nextIndex + slides.length) % slides.length;
                slides.forEach(function (slide, slideIndex) {
                    slide.classList.toggle("is-active", slideIndex === index);
                });
                dots.forEach(function (dot, dotIndex) {
                    dot.classList.toggle("is-active", dotIndex === index);
                });
            }

            function restart() {
                if (timer) {
                    window.clearInterval(timer);
                }
                timer = window.setInterval(function () {
                    show(index + 1);
                }, 5200);
            }

            if (next) {
                next.addEventListener("click", function () {
                    show(index + 1);
                    restart();
                });
            }
            if (prev) {
                prev.addEventListener("click", function () {
                    show(index - 1);
                    restart();
                });
            }
            dots.forEach(function (dot) {
                dot.addEventListener("click", function () {
                    show(Number(dot.getAttribute("data-hero-dot")) || 0);
                    restart();
                });
            });
            show(0);
            restart();
        }

        var filterRoot = document.querySelector("[data-filter-root]");
        var filterList = document.querySelector("[data-filter-list]");
        if (filterRoot && filterList) {
            var input = filterRoot.querySelector("[data-filter-input]");
            var yearSelect = filterRoot.querySelector("[data-year-select]");
            var categorySelect = filterRoot.querySelector("[data-category-select]");
            var cards = Array.prototype.slice.call(filterList.querySelectorAll(".movie-card"));
            var params = new URLSearchParams(window.location.search);
            var initialQuery = params.get("q") || "";
            if (input && initialQuery) {
                input.value = initialQuery;
            }

            function normalize(value) {
                return String(value || "").trim().toLowerCase();
            }

            function applyFilter() {
                var keyword = normalize(input ? input.value : "");
                var year = yearSelect ? yearSelect.value : "";
                var category = categorySelect ? categorySelect.value : "";
                cards.forEach(function (card) {
                    var text = normalize(card.getAttribute("data-search"));
                    var cardYear = card.getAttribute("data-year") || "";
                    var cardCategory = card.getAttribute("data-category") || "";
                    var keywordMatch = !keyword || text.indexOf(keyword) !== -1;
                    var yearMatch = !year || cardYear === year;
                    var categoryMatch = !category || cardCategory === category;
                    card.setAttribute("data-filter-hidden", keywordMatch && yearMatch && categoryMatch ? "false" : "true");
                });
            }

            if (input) {
                input.addEventListener("input", applyFilter);
            }
            if (yearSelect) {
                yearSelect.addEventListener("change", applyFilter);
            }
            if (categorySelect) {
                categorySelect.addEventListener("change", applyFilter);
            }
            applyFilter();
        }
    });
}());

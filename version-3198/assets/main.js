(function () {
    function ready(fn) {
        if (document.readyState !== "loading") {
            fn();
        } else {
            document.addEventListener("DOMContentLoaded", fn);
        }
    }

    ready(function () {
        var toggle = document.querySelector(".menu-toggle");
        var mobileNav = document.querySelector(".mobile-nav");
        if (toggle && mobileNav) {
            toggle.addEventListener("click", function () {
                var open = mobileNav.classList.toggle("open");
                toggle.setAttribute("aria-expanded", open ? "true" : "false");
                toggle.textContent = open ? "×" : "☰";
            });
        }

        var slides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
        var dots = Array.prototype.slice.call(document.querySelectorAll(".hero-dot"));
        if (slides.length) {
            var current = 0;
            var activate = function (index) {
                current = index;
                slides.forEach(function (slide, i) {
                    slide.classList.toggle("active", i === index);
                });
                dots.forEach(function (dot, i) {
                    dot.classList.toggle("active", i === index);
                });
            };
            dots.forEach(function (dot, index) {
                dot.addEventListener("click", function () {
                    activate(index);
                });
            });
            window.setInterval(function () {
                activate((current + 1) % slides.length);
            }, 5800);
        }

        var query = new URLSearchParams(window.location.search).get("q");
        var searchInput = document.querySelector(".catalog-filter-input");
        if (query && searchInput) {
            searchInput.value = query;
        }

        var controls = document.querySelectorAll(".catalog-filter-input, .catalog-year-filter, .catalog-type-filter");
        if (controls.length) {
            controls.forEach(function (control) {
                control.addEventListener("input", filterCatalog);
                control.addEventListener("change", filterCatalog);
            });
            filterCatalog();
        }
    });

    function filterCatalog() {
        var input = document.querySelector(".catalog-filter-input");
        var year = document.querySelector(".catalog-year-filter");
        var type = document.querySelector(".catalog-type-filter");
        var keyword = input ? input.value.trim().toLowerCase() : "";
        var yearValue = year ? year.value : "";
        var typeValue = type ? type.value.trim().toLowerCase() : "";
        var cards = Array.prototype.slice.call(document.querySelectorAll(".movie-card, .wide-card"));
        var visible = 0;
        cards.forEach(function (card) {
            var haystack = [
                card.getAttribute("data-title") || "",
                card.getAttribute("data-tags") || "",
                card.getAttribute("data-region") || "",
                card.getAttribute("data-type") || ""
            ].join(" ").toLowerCase();
            var matchKeyword = !keyword || haystack.indexOf(keyword) !== -1;
            var matchYear = !yearValue || card.getAttribute("data-year") === yearValue;
            var matchType = !typeValue || (card.getAttribute("data-type") || "").toLowerCase().indexOf(typeValue) !== -1;
            var show = matchKeyword && matchYear && matchType;
            card.style.display = show ? "" : "none";
            if (show) {
                visible += 1;
            }
        });
        var empty = document.querySelector(".empty-result");
        if (empty) {
            empty.classList.toggle("show", visible === 0);
        }
    }

    window.initMoviePlayer = function (source) {
        ready(function () {
            var video = document.getElementById("movie-player");
            var cover = document.querySelector(".player-cover");
            if (!video || !source) {
                return;
            }
            var started = false;
            var hlsInstance = null;
            var start = function () {
                if (cover) {
                    cover.classList.add("hidden");
                }
                video.controls = true;
                if (!started) {
                    started = true;
                    if (video.canPlayType("application/vnd.apple.mpegurl")) {
                        video.src = source;
                        video.play().catch(function () {});
                    } else if (window.Hls && window.Hls.isSupported()) {
                        hlsInstance = new window.Hls({
                            enableWorker: true,
                            lowLatencyMode: true
                        });
                        hlsInstance.loadSource(source);
                        hlsInstance.attachMedia(video);
                        hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, function () {
                            video.play().catch(function () {});
                        });
                    } else {
                        video.src = source;
                        video.play().catch(function () {});
                    }
                } else {
                    video.play().catch(function () {});
                }
            };
            if (cover) {
                cover.addEventListener("click", start);
            }
            video.addEventListener("click", function () {
                if (video.paused) {
                    start();
                }
            });
            window.addEventListener("pagehide", function () {
                if (hlsInstance) {
                    hlsInstance.destroy();
                }
            });
        });
    };
})();

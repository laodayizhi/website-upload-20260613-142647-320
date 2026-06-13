(function () {
    function getQuery() {
        var params = new URLSearchParams(window.location.search);
        return (params.get("q") || "").trim();
    }

    function escapeHtml(value) {
        return String(value || "").replace(/[&<>"']/g, function (character) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                "\"": "&quot;",
                "'": "&#39;"
            }[character];
        });
    }

    function card(movie) {
        var tags = (movie.tags || []).slice(0, 3).map(function (tag) {
            return "<span>" + escapeHtml(tag) + "</span>";
        }).join("");

        return [
            "<a class=\"movie-card\" href=\"./" + escapeHtml(movie.file) + "\" title=\"" + escapeHtml(movie.title) + "\">",
            "<span class=\"movie-card__image\">",
            "<img src=\"" + escapeHtml(movie.cover) + "\" alt=\"" + escapeHtml(movie.title) + "\" loading=\"lazy\">",
            "<span class=\"movie-card__shade\"></span>",
            "<span class=\"movie-card__play\">▶</span>",
            "<span class=\"movie-card__badges\"><span>" + escapeHtml(movie.type) + "</span><span>" + escapeHtml(movie.year) + "</span></span>",
            "</span>",
            "<span class=\"movie-card__body\">",
            "<strong>" + escapeHtml(movie.title) + "</strong>",
            "<p>" + escapeHtml(movie.oneLine) + "</p>",
            "<small>" + escapeHtml(movie.region) + " · " + escapeHtml(movie.genre) + "</small>",
            "<span class=\"movie-card__tags\">" + tags + "</span>",
            "</span>",
            "</a>"
        ].join("");
    }

    function runSearch() {
        var query = getQuery();
        var status = document.getElementById("search-status");
        var results = document.getElementById("search-results");
        var input = document.querySelector(".search-page-form input[name='q']");
        var data = window.MovieSearchIndex || [];

        if (input) {
            input.value = query;
        }

        if (!query) {
            if (status) {
                status.textContent = "请输入关键词开始搜索";
            }
            if (results) {
                results.innerHTML = "";
            }
            return;
        }

        var lowerQuery = query.toLowerCase();
        var matched = data.filter(function (movie) {
            return [
                movie.title,
                movie.region,
                movie.type,
                movie.year,
                movie.genre,
                movie.oneLine,
                (movie.tags || []).join(" ")
            ].join(" ").toLowerCase().indexOf(lowerQuery) !== -1;
        }).slice(0, 96);

        if (status) {
            status.textContent = matched.length ? "搜索结果" : "没有找到匹配内容";
        }

        if (results) {
            results.innerHTML = matched.map(card).join("");
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", runSearch);
    } else {
        runSearch();
    }
})();

(function () {
  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  ready(function () {
    var menuButton = document.querySelector("[data-menu-toggle]");
    var mobilePanel = document.querySelector("[data-mobile-panel]");

    if (menuButton && mobilePanel) {
      menuButton.addEventListener("click", function () {
        mobilePanel.classList.toggle("open");
      });
    }

    document.querySelectorAll("[data-filter-scope]").forEach(function (scope) {
      var input = scope.querySelector("[data-card-filter]");
      if (!input) {
        return;
      }

      var urlKey = input.getAttribute("data-url-query");
      if (urlKey) {
        var params = new URLSearchParams(window.location.search);
        var value = params.get(urlKey);
        if (value) {
          input.value = value;
        }
      }

      var cards = Array.prototype.slice.call(scope.querySelectorAll(".movie-card, .rank-card"));
      var filter = function () {
        var words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        cards.forEach(function (card) {
          var text = [
            card.getAttribute("data-title"),
            card.getAttribute("data-year"),
            card.getAttribute("data-region"),
            card.getAttribute("data-type"),
            card.getAttribute("data-tags"),
            card.textContent
          ].join(" ").toLowerCase();
          var matched = words.every(function (word) {
            return text.indexOf(word) !== -1;
          });
          card.classList.toggle("hidden-card", !matched);
        });
      };

      input.addEventListener("input", filter);
      filter();
    });

    document.querySelectorAll("[data-hero]").forEach(function (hero) {
      var slides = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-slide]"));
      var dots = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-dot]"));
      var prev = hero.querySelector("[data-hero-prev]");
      var next = hero.querySelector("[data-hero-next]");
      var index = 0;
      var timer = null;

      var show = function (target) {
        if (!slides.length) {
          return;
        }
        index = (target + slides.length) % slides.length;
        slides.forEach(function (slide, position) {
          slide.classList.toggle("active", position === index);
        });
        dots.forEach(function (dot, position) {
          dot.classList.toggle("active", position === index);
        });
      };

      var play = function () {
        window.clearInterval(timer);
        timer = window.setInterval(function () {
          show(index + 1);
        }, 5200);
      };

      dots.forEach(function (dot, position) {
        dot.addEventListener("click", function () {
          show(position);
          play();
        });
      });

      if (prev) {
        prev.addEventListener("click", function () {
          show(index - 1);
          play();
        });
      }

      if (next) {
        next.addEventListener("click", function () {
          show(index + 1);
          play();
        });
      }

      show(0);
      play();
    });

    var video = document.getElementById("movie-player");
    var cover = document.getElementById("player-cover");

    if (video && cover) {
      var stream = video.getAttribute("data-hls");
      var attached = false;
      var hlsInstance = null;

      var attach = function () {
        if (attached || !stream) {
          return;
        }
        attached = true;
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = stream;
        } else if (window.Hls && window.Hls.isSupported()) {
          hlsInstance = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true
          });
          hlsInstance.loadSource(stream);
          hlsInstance.attachMedia(video);
        } else {
          video.src = stream;
        }
      };

      var start = function () {
        attach();
        cover.classList.add("is-hidden");
        video.controls = true;
        var promise = video.play();
        if (promise && typeof promise.catch === "function") {
          promise.catch(function () {});
        }
      };

      cover.addEventListener("click", start);
      video.addEventListener("click", function () {
        if (!attached) {
          start();
        }
      });
      video.addEventListener("play", function () {
        cover.classList.add("is-hidden");
      });
      window.addEventListener("pagehide", function () {
        if (hlsInstance) {
          hlsInstance.destroy();
        }
      });
    }
  });
})();

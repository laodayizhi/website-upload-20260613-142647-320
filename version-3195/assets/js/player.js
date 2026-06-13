import { H as Hls } from "./hls-module.js";

function attachSource(video, source) {
    if (!source || video.dataset.ready === "true") {
        return;
    }

    video.dataset.ready = "true";

    if (Hls && Hls.isSupported()) {
        var hls = new Hls({
            enableWorker: true,
            lowLatencyMode: true
        });

        hls.loadSource(source);
        hls.attachMedia(video);
        video._hlsInstance = hls;
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = source;
    } else {
        video.src = source;
    }
}

function startVideo(frame) {
    var video = frame.querySelector("video");
    var overlay = frame.querySelector(".player-overlay");

    if (!video) {
        return;
    }

    attachSource(video, video.getAttribute("data-src"));

    var playAttempt = video.play();
    if (playAttempt && typeof playAttempt.catch === "function") {
        playAttempt.catch(function () {
            if (overlay) {
                overlay.classList.remove("is-hidden");
            }
        });
    }
}

function setupPlayer(frame) {
    var video = frame.querySelector("video");
    var overlay = frame.querySelector(".player-overlay");

    if (!video) {
        return;
    }

    if (overlay) {
        overlay.addEventListener("click", function () {
            overlay.classList.add("is-hidden");
            startVideo(frame);
        });
    }

    video.addEventListener("play", function () {
        if (overlay) {
            overlay.classList.add("is-hidden");
        }
    });

    video.addEventListener("pause", function () {
        if (overlay && video.currentTime === 0) {
            overlay.classList.remove("is-hidden");
        }
    });

    video.addEventListener("click", function () {
        if (video.paused) {
            startVideo(frame);
        }
    });

    video.addEventListener("error", function () {
        if (video._hlsInstance) {
            video._hlsInstance.destroy();
            video._hlsInstance = null;
        }

        video.dataset.ready = "";
    });
}

Array.prototype.slice.call(document.querySelectorAll("[data-player]")).forEach(setupPlayer);

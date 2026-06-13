(function () {
    var players = document.querySelectorAll('[data-player]');

    players.forEach(function (player) {
        var video = player.querySelector('[data-video-element]');
        var button = player.querySelector('[data-play-button]');
        var source = player.getAttribute('data-video');
        var started = false;
        var hlsInstance = null;

        function loadSource() {
            if (!video || !source || started) {
                return;
            }
            started = true;
            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = source;
            } else if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true,
                    backBufferLength: 90
                });
                hlsInstance.loadSource(source);
                hlsInstance.attachMedia(video);
            } else {
                video.src = source;
            }
        }

        function playVideo() {
            loadSource();
            if (button) {
                button.classList.add('is-hidden');
            }
            var playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(function () {
                    if (button) {
                        button.classList.remove('is-hidden');
                    }
                });
            }
        }

        if (button && video) {
            button.addEventListener('click', playVideo);
        }

        if (video) {
            video.addEventListener('play', function () {
                if (button) {
                    button.classList.add('is-hidden');
                }
            });
            video.addEventListener('pause', function () {
                if (!video.ended && button) {
                    button.classList.remove('is-hidden');
                }
            });
            video.addEventListener('error', function () {
                if (button) {
                    button.classList.remove('is-hidden');
                }
            });
        }

        window.addEventListener('pagehide', function () {
            if (hlsInstance) {
                hlsInstance.destroy();
            }
        });
    });
})();

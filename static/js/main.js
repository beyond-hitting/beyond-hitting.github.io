(function () {
  // 1. Adaptive navigation bar: dark glass over full-screen hero, light glass after scroll
  const nav = document.getElementById('site-nav');
  const hero = document.querySelector('.hero');

  if (nav && hero) {
    const updateNav = () => {
      const heroBottom = hero.getBoundingClientRect().bottom;
      nav.classList.toggle('is-scrolled', heroBottom <= nav.offsetHeight + 12);
    };
    updateNav();
    window.addEventListener('scroll', updateNav, { passive: true });
    window.addEventListener('resize', updateNav, { passive: true });
  }

  // 2. Hero background video playback control & reduced-motion support
  const heroVideo = document.querySelector('.hero-background');
  const playbackButton = document.querySelector('.hero-playback');

  if (heroVideo && playbackButton) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPlaybackButton = () => {
      playbackButton.textContent = heroVideo.paused ? 'Play video' : 'Pause video';
      playbackButton.setAttribute(
        'aria-label',
        heroVideo.paused ? 'Play background video' : 'Pause background video'
      );
    };

    const applyMotionPreference = () => {
      heroVideo.autoplay = !reducedMotion.matches;
      if (reducedMotion.matches) heroVideo.pause();
    };
    applyMotionPreference();
    reducedMotion.addEventListener('change', applyMotionPreference);

    heroVideo.addEventListener('loadeddata', () => {
      playbackButton.hidden = false;
      syncPlaybackButton();
    });
    heroVideo.addEventListener('play', syncPlaybackButton);
    heroVideo.addEventListener('pause', syncPlaybackButton);

    const hidePlaybackButton = () => {
      playbackButton.hidden = true;
    };
    heroVideo.addEventListener('error', hidePlaybackButton);
    const source = heroVideo.querySelector('source');
    if (source) source.addEventListener('error', hidePlaybackButton);

    playbackButton.addEventListener('click', async () => {
      if (heroVideo.paused) {
        try {
          await heroVideo.play();
        } catch {
          syncPlaybackButton();
        }
      } else {
        heroVideo.pause();
      }
    });

    if (heroVideo.readyState >= 2) {
      playbackButton.hidden = false;
      syncPlaybackButton();
    }
  }

  // 3. Copy BibTeX button
  const copyButton = document.getElementById('copy-bibtex');
  const citation = document.getElementById('citation');

  if (copyButton && citation) {
    let resetTimer = null;
    copyButton.addEventListener('click', async () => {
      const text = citation.textContent || '';
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const field = document.createElement('textarea');
          field.value = text;
          field.setAttribute('readonly', '');
          field.style.position = 'fixed';
          field.style.opacity = '0';
          document.body.appendChild(field);
          field.select();
          document.execCommand('copy');
          document.body.removeChild(field);
        }
        copyButton.textContent = 'Copied!';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          copyButton.textContent = 'Copy BibTeX';
        }, 1800);
      } catch {
        copyButton.textContent = 'Copy failed';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          copyButton.textContent = 'Copy BibTeX';
        }, 1800);
      }
    });
  }
})();

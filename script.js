document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Scroll Reveal Animation using IntersectionObserver
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };
    
    const revealOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);
    
    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });

    // 2. FAQ Accordion Logic
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const faqItem = question.parentElement;
            const faqAnswer = question.nextElementSibling;
            
            // Toggle active class on the clicked item
            faqItem.classList.toggle('open');
            
            // Toggle max-height for accordion effect
            if (faqItem.classList.contains('open')) {
                faqAnswer.style.maxHeight = faqAnswer.scrollHeight + "px";
            } else {
                faqAnswer.style.maxHeight = null;
            }
        });
    });

    // 3. Smooth Scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if(targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // 4. Mobile Menu Toggle
    const menuToggle = document.getElementById('menuToggle');
    const headerNav = document.getElementById('headerNav');
    
    if (menuToggle && headerNav) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('open');
            headerNav.classList.toggle('open');
        });
        
        // Close menu when clicking a link
        const navLinks = headerNav.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('open');
                headerNav.classList.remove('open');
            });
        });
    }

    // 5. YouTube Clean Thumbnail Facade (Click to Play)
    const ytFacades = document.querySelectorAll('.yt-facade');

    ytFacades.forEach(facade => {
        const videoId = facade.dataset.videoId;
        const title = facade.dataset.title || 'YouTube video';
        const img = facade.querySelector('img');

        if (img && videoId) {
            const fallbackToHq = () => {
                if (!img.dataset.fallbackApplied) {
                    img.dataset.fallbackApplied = 'true';
                    img.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
                }
            };

            img.addEventListener('load', () => {
                // maxresdefault が存在しない場合、YouTube は 120x90 のダミー画像を返すためフォールバックする
                if (img.naturalWidth <= 120) {
                    fallbackToHq();
                }
            });
            img.addEventListener('error', fallbackToHq);

            if (img.complete && img.naturalWidth <= 120) {
                fallbackToHq();
            }
        }

        const playVideo = () => {
            if (facade.dataset.loaded === 'true' || !videoId) return;
            facade.dataset.loaded = 'true';
            facade.classList.add('is-playing');

            const iframe = document.createElement('iframe');
            iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
            iframe.title = title;
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            iframe.allowFullscreen = true;

            facade.innerHTML = '';
            facade.appendChild(iframe);
            facade.style.cursor = 'default';
            facade.removeAttribute('role');
            facade.removeAttribute('tabindex');
        };

        facade.addEventListener('click', playVideo);
        facade.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                playVideo();
            }
        });
    });

    // 6. Interactive Booklet Flipbook (StPageFlip)
    const bookletEl = document.getElementById('bookletFlipbook');
    const bookletViewer = document.getElementById('bookletViewer');

    if (bookletEl && bookletViewer && typeof St !== 'undefined' && St.PageFlip) {
        const pageEls = bookletEl.querySelectorAll('.booklet-page');
        const totalPages = pageEls.length;
        const pageLabel = document.getElementById('bookletPageLabel');
        const prevBtn = document.getElementById('bookletPrev');
        const nextBtn = document.getElementById('bookletNext');
        const arrowPrev = document.getElementById('bookletArrowPrev');
        const arrowNext = document.getElementById('bookletArrowNext');
        const tocBtns = document.querySelectorAll('.booklet-toc-btn');
        const zoomOutBtn = document.getElementById('bookletZoomOut');
        const zoomInBtn = document.getElementById('bookletZoomIn');
        const zoomLevelEl = document.getElementById('bookletZoomLevel');
        const fullscreenBtn = document.getElementById('bookletFullscreen');
        const viewportEl = document.getElementById('bookletViewport');

        const pageFlip = new St.PageFlip(bookletEl, {
            width: 419,
            height: 595,
            size: 'stretch',
            minWidth: 240,
            maxWidth: 820,
            minHeight: 341,
            maxHeight: 1165,
            maxShadowOpacity: 0.45,
            showCover: true,
            usePortrait: true,
            flippingTime: 650,
            mobileScrollSupport: true,
            drawShadow: true
        });

        pageFlip.loadFromHTML(pageEls);

        const zoomSteps = [1, 1.3, 1.6];
        let zoomIdx = 0;

        const preloadAround = (index) => {
            const start = Math.max(0, index - 2);
            const end = Math.min(totalPages - 1, index + 5);
            for (let i = start; i <= end; i++) {
                const img = pageEls[i] && pageEls[i].querySelector('img');
                if (img && img.loading === 'lazy') {
                    img.loading = 'eager';
                }
            }
        };

        const updateTocActive = (index, isLandscape) => {
            if (!tocBtns.length) return;
            // 見開き表示時は右ページ（index + 1）まで含めてアクティブ章を判定する
            let compareIndex = index;
            if (isLandscape && index > 0 && index < totalPages - 1) {
                const leftIndex = index % 2 === 1 ? index : index - 1;
                compareIndex = Math.min(totalPages - 1, leftIndex + 1);
            }
            let activeBtn = tocBtns[0];
            tocBtns.forEach(btn => {
                const target = parseInt(btn.dataset.page, 10);
                if (!Number.isNaN(target) && target <= compareIndex) {
                    activeBtn = btn;
                }
            });
            tocBtns.forEach(btn => {
                btn.classList.toggle('active', btn === activeBtn);
            });
        };

        const getOrientation = () => {
            try {
                return pageFlip.getOrientation();
            } catch (_) {
                return window.innerWidth <= 768 ? 'portrait' : 'landscape';
            }
        };

        const updateUI = (currentIndex) => {
            const index = typeof currentIndex === 'number' ? currentIndex : pageFlip.getCurrentPageIndex();
            const orientation = getOrientation();
            const isLandscape = orientation === 'landscape';

            bookletEl.classList.toggle('is-landscape', isLandscape);
            bookletEl.classList.toggle('is-portrait', !isLandscape);
            bookletEl.classList.toggle('is-cover-front', index === 0);
            bookletEl.classList.toggle('is-cover-back', index >= totalPages - 1);

            if (pageLabel) {
                if (index === 0) {
                    pageLabel.textContent = `表紙 / ${totalPages}`;
                } else if (index >= totalPages - 1) {
                    pageLabel.textContent = `裏表紙 / ${totalPages}`;
                } else if (isLandscape) {
                    const left = index % 2 === 1 ? index + 1 : index;
                    const right = Math.min(totalPages, left + 1);
                    pageLabel.textContent = left === right
                        ? `${left} / ${totalPages}`
                        : `${left} - ${right} / ${totalPages}`;
                } else {
                    pageLabel.textContent = `${index + 1} / ${totalPages}`;
                }
            }

            const atStart = index <= 0;
            const atEnd = index >= totalPages - 1;
            if (prevBtn) prevBtn.disabled = atStart;
            if (arrowPrev) arrowPrev.disabled = atStart;
            if (nextBtn) nextBtn.disabled = atEnd;
            if (arrowNext) arrowNext.disabled = atEnd;

            updateTocActive(index, isLandscape);
            preloadAround(index);
        };

        pageFlip.on('flip', (e) => {
            updateUI(e.data);
        });

        pageFlip.on('changeOrientation', () => {
            if (getOrientation() === 'portrait' && zoomIdx !== 0) {
                zoomIdx = 0;
                applyZoom();
                return;
            }
            updateUI();
        });

        pageFlip.on('init', () => {
            updateUI(0);
        });

        // Initial UI sync (in case init fires synchronously before listener attaches)
        updateUI(0);

        const goPrev = () => pageFlip.flipPrev();
        const goNext = () => pageFlip.flipNext();

        if (prevBtn) prevBtn.addEventListener('click', goPrev);
        if (arrowPrev) arrowPrev.addEventListener('click', goPrev);
        if (nextBtn) nextBtn.addEventListener('click', goNext);
        if (arrowNext) arrowNext.addEventListener('click', goNext);

        tocBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetPage = parseInt(btn.dataset.page, 10);
                if (!Number.isNaN(targetPage)) {
                    pageFlip.flip(targetPage);
                }
            });
        });

        // Zoom controls
        const applyZoom = () => {
            const scale = zoomSteps[zoomIdx];
            bookletViewer.dataset.zoom = String(scale);
            bookletViewer.classList.toggle('is-zoomed', scale > 1);
            if (zoomLevelEl) zoomLevelEl.textContent = `${Math.round(scale * 100)}%`;
            if (zoomOutBtn) zoomOutBtn.disabled = zoomIdx === 0;
            if (zoomInBtn) zoomInBtn.disabled = zoomIdx === zoomSteps.length - 1;
            if (scale === 1 && viewportEl) {
                viewportEl.scrollTop = 0;
                viewportEl.scrollLeft = 0;
            }
            setTimeout(() => {
                try {
                    pageFlip.update();
                    updateUI();
                } catch (_) {}
            }, 320);
        };

        if (zoomOutBtn) {
            zoomOutBtn.addEventListener('click', () => {
                if (zoomIdx > 0) {
                    zoomIdx -= 1;
                    applyZoom();
                }
            });
        }
        if (zoomInBtn) {
            zoomInBtn.addEventListener('click', () => {
                if (zoomIdx < zoomSteps.length - 1) {
                    zoomIdx += 1;
                    applyZoom();
                }
            });
        }
        if (zoomOutBtn) zoomOutBtn.disabled = true;

        // Fullscreen controls (native API with CSS fallback)
        const isInFullscreen = () => (
            document.fullscreenElement === bookletViewer ||
            document.webkitFullscreenElement === bookletViewer ||
            bookletViewer.classList.contains('is-fullscreen')
        );

        const syncFullscreenIcon = () => {
            if (!fullscreenBtn) return;
            const active = isInFullscreen();
            fullscreenBtn.innerHTML = active
                ? '<i class="fa-solid fa-compress"></i>'
                : '<i class="fa-solid fa-expand"></i>';
            fullscreenBtn.setAttribute('aria-label', active ? '全画面を解除' : '全画面表示');
            fullscreenBtn.setAttribute('title', active ? '全画面を解除' : '全画面表示');
            document.body.classList.toggle('booklet-fullscreen-open', active);
            setTimeout(() => {
                try {
                    pageFlip.update();
                    updateUI();
                } catch (_) {}
            }, 150);
        };

        const toggleFullscreen = async () => {
            if (isInFullscreen()) {
                if (document.fullscreenElement === bookletViewer && document.exitFullscreen) {
                    try { await document.exitFullscreen(); } catch (_) {}
                } else if (document.webkitFullscreenElement === bookletViewer && document.webkitExitFullscreen) {
                    try { document.webkitExitFullscreen(); } catch (_) {}
                }
                bookletViewer.classList.remove('is-fullscreen');
                syncFullscreenIcon();
            } else {
                const req = bookletViewer.requestFullscreen || bookletViewer.webkitRequestFullscreen;
                let nativeEntered = false;
                if (req) {
                    try {
                        const result = req.call(bookletViewer);
                        if (result && typeof result.then === 'function') {
                            await Promise.race([
                                result,
                                new Promise(resolve => setTimeout(resolve, 300))
                            ]);
                        }
                        nativeEntered = (
                            document.fullscreenElement === bookletViewer ||
                            document.webkitFullscreenElement === bookletViewer
                        );
                    } catch (_) {
                        nativeEntered = false;
                    }
                }
                if (!nativeEntered) {
                    bookletViewer.classList.add('is-fullscreen');
                }
                syncFullscreenIcon();
            }
        };

        if (fullscreenBtn) {
            fullscreenBtn.addEventListener('click', toggleFullscreen);
        }
        document.addEventListener('fullscreenchange', syncFullscreenIcon);
        document.addEventListener('webkitfullscreenchange', syncFullscreenIcon);

        // Keyboard navigation when booklet is visible or in fullscreen
        document.addEventListener('keydown', (e) => {
            const tag = document.activeElement ? document.activeElement.tagName : '';
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

            if (e.key === 'Escape' && bookletViewer.classList.contains('is-fullscreen')) {
                bookletViewer.classList.remove('is-fullscreen');
                syncFullscreenIcon();
                return;
            }

            const rect = bookletViewer.getBoundingClientRect();
            const isVisible = rect.top < window.innerHeight * 0.85 && rect.bottom > window.innerHeight * 0.15;
            if (!isVisible && !isInFullscreen()) return;

            if (e.key === 'ArrowRight') {
                e.preventDefault();
                goNext();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                goPrev();
            }
        });
    }
});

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
});

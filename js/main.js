/* ==========================================================================
   SITO PRO LOCO CAPRACOTTA – JavaScript vanilla
   Menu mobile, slider homepage, lightbox galleria
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {

    /* ------------------------------------------------------------------ */
    /* 1. MENU MOBILE – toggle hamburger                                  */
    /* ------------------------------------------------------------------ */
    var openPanel = document.querySelector('.open-panel');
    var navList = document.querySelector('.menu-container');

    if (openPanel && navList) {
        var menuBackdrop = document.createElement('div');
        menuBackdrop.className = 'menu-backdrop';
        document.body.appendChild(menuBackdrop);

        function setMenuOpen(open) {
            openPanel.classList.toggle('open', open);
            navList.classList.toggle('open', open);
            menuBackdrop.classList.toggle('show', open);
            document.body.classList.toggle('menu-open', open);
        }

        openPanel.addEventListener('click', function (e) {
            e.stopPropagation();
            setMenuOpen(!navList.classList.contains('open'));
        });

        // Chiudi menu mobile cliccando fuori (o sullo sfondo scuro)
        document.addEventListener('click', function (e) {
            if (!openPanel.contains(e.target) && !navList.contains(e.target)) {
                setMenuOpen(false);
            }
        });

        // Chiudi con ESC
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && navList.classList.contains('open')) {
                setMenuOpen(false);
            }
        });

        // Se si torna a larghezza desktop, azzera lo stato mobile
        window.addEventListener('resize', function () {
            if (window.innerWidth > 767 && navList.classList.contains('open')) {
                setMenuOpen(false);
            }
        });

        // Chiudi menu mobile selezionando un link (non le voci genitore dei dropdown)
        var navLinks = navList.querySelectorAll('a');
        navLinks.forEach(function (link) {
            link.addEventListener('click', function () {
                if (link.classList.contains('dropdown-toggle')) return;
                setMenuOpen(false);
            });
        });

        // Dropdown su mobile: i sottomenu sono sempre visibili (come nel tema originale),
        // evitiamo solo che il clic sulla voce genitore porti a href="#"
        var dropdownToggles = navList.querySelectorAll('.dropdown > a');
        dropdownToggles.forEach(function (toggle) {
            toggle.addEventListener('click', function (e) {
                if (window.innerWidth <= 767) {
                    e.preventDefault();
                }
            });
        });
    }

    /* ------------------------------------------------------------------ */
    /* 2. SLIDER HOMEPAGE (fade automatico)                               */
    /* ------------------------------------------------------------------ */
    var slides = document.querySelectorAll('.slider-wrap .slides li');
    var navDots = document.querySelectorAll('.flex-control-nav li a');
    var currentIndex = 0;
    var slideCount = slides.length;
    var slideInterval;

    function showSlide(index) {
        if (slideCount === 0) return;
        if (index >= slideCount) index = 0;
        if (index < 0) index = slideCount - 1;

        slides.forEach(function (s, i) {
            s.classList.toggle('current', i === index);
        });
        navDots.forEach(function (d, i) {
            d.classList.toggle('active', i === index);
        });
        currentIndex = index;
    }

    function nextSlide() {
        showSlide(currentIndex + 1);
    }

    function startSlider() {
        if (slideCount > 1) {
            slideInterval = setInterval(nextSlide, 5000);
        }
    }

    function stopSlider() {
        clearInterval(slideInterval);
    }

    // Nav dots click
    navDots.forEach(function (dot, i) {
        dot.addEventListener('click', function (e) {
            e.preventDefault();
            stopSlider();
            showSlide(i);
            startSlider();
        });
    });

    // Pausa al passaggio del mouse
    var sliderWrap = document.querySelector('.slider-wrap');
    if (sliderWrap) {
        sliderWrap.addEventListener('mouseenter', stopSlider);
        sliderWrap.addEventListener('mouseleave', startSlider);
    }

    // Avvia slider se presente
    if (slides.length > 0) {
        showSlide(0);
        startSlider();
    }

    /* ------------------------------------------------------------------ */
    /* 3. LIGHTBOX GALLERIA                                               */
    /* ------------------------------------------------------------------ */
    var overlay = document.querySelector('.lightbox-overlay');
    var galleryLinks = document.querySelectorAll('.gallery-item a:not(.album-link), .fb-photo');
    var lbCurrentIndex = 0;
    var lbItems = [];

    // Crea il lightbox dinamicamente se non presente nella pagina
    if (!overlay && galleryLinks.length > 0) {
        overlay = document.createElement('div');
        overlay.className = 'lightbox-overlay';
        overlay.setAttribute('aria-hidden', 'true');
        overlay.innerHTML = '<button class="lightbox-close" aria-label="Chiudi">&times;</button>' +
            '<div class="lightbox-content"><img alt="" /><div class="lightbox-caption"></div></div>' +
            '<div class="lightbox-nav"><button type="button" class="prev" aria-label="Precedente">&#10094;</button>' +
            '<button type="button" class="next" aria-label="Successivo">&#10095;</button></div>';
        document.body.appendChild(overlay);
    }

    var lightboxImg = overlay ? overlay.querySelector('.lightbox-content img') : null;
    var lightboxCaption = overlay ? overlay.querySelector('.lightbox-caption') : null;
    var lightboxClose = overlay ? overlay.querySelector('.lightbox-close') : null;
    var lightboxPrev = overlay ? overlay.querySelector('.lightbox-nav button.prev') : null;
    var lightboxNext = overlay ? overlay.querySelector('.lightbox-nav button.next') : null;

    if (overlay && galleryLinks.length > 0) {
        galleryLinks.forEach(function (link, i) {
            var img = link.querySelector('img');
            var caption = link.querySelector('h4') ? link.querySelector('h4').textContent : (link.getAttribute('data-caption') || (img ? img.alt : ''));
            var rawHref = link.getAttribute('href');
            var fullSrc = (rawHref && rawHref !== '#') ? rawHref : (img ? img.src : '');
            lbItems.push({
                src: fullSrc,
                caption: caption,
                href: rawHref
            });
            link.addEventListener('click', function (e) {
                e.preventDefault();
                lbCurrentIndex = i;
                openLightbox(i);
            });
        });

        function openLightbox(index) {
            if (index < 0) index = 0;
            if (index >= lbItems.length) index = lbItems.length - 1;
            lbCurrentIndex = index;
            var item = lbItems[lbCurrentIndex];
            lightboxImg.src = item.src;
            lightboxImg.alt = item.caption;
            lightboxCaption.textContent = item.caption;
            overlay.classList.add('open');
            document.body.style.overflow = 'hidden';
        }

        function closeLightbox() {
            overlay.classList.remove('open');
            document.body.style.overflow = '';
        }

        lightboxClose.addEventListener('click', closeLightbox);

        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) closeLightbox();
        });

        // Tastiere: ESC chiude, frecce navigano
        document.addEventListener('keydown', function (e) {
            if (!overlay.classList.contains('open')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                openLightbox(lbCurrentIndex - 1);
            }
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                openLightbox(lbCurrentIndex + 1);
            }
        });

        if (lightboxPrev) {
            lightboxPrev.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                openLightbox(lbCurrentIndex - 1);
            });
        }
        if (lightboxNext) {
            lightboxNext.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                openLightbox(lbCurrentIndex + 1);
            });
        }
    }

    /* ------------------------------------------------------------------ */
    /* 4. EVIDENZIA SEZIONE CORRENTE NEL MENU                             */
    /* ------------------------------------------------------------------ */
    var currentPath = window.location.pathname;
    var menuLinks = document.querySelectorAll('.navbar-nav a');
    menuLinks.forEach(function (link) {
        var href = link.getAttribute('href');
        if (href && href !== '/' && currentPath.indexOf(href) !== -1) {
            link.classList.add('active');
            // Attiva anche il dropdown genitore
            var li = link.closest('li');
            if (li) li.classList.add('active');
            var dropdown = li.querySelector('.dropdown-menu');
            if (dropdown) dropdown.style.display = 'block';
        }
    });
    // Homepage attiva
    if (currentPath === '/' || currentPath.indexOf('/index.html') !== -1) {
        var homeLink = document.querySelector('.navbar-nav a[href="/"], .navbar-nav a[href="index.html"]');
        if (homeLink) homeLink.classList.add('active');
    }

    /* ------------------------------------------------------------------ */
    /* 4. SIDEBAR CONDIVISO – iniezione dinamica                          */
    /* ------------------------------------------------------------------ */
    var sidebarPlaceholder = document.querySelector('#sidebar-placeholder');
    if (sidebarPlaceholder) {
        // Prefisso relativo alla radice del sito, ricavato dal src di questo script
        var scriptEl = document.querySelector('script[src*="js/main.js"]');
        var scriptSrc = scriptEl ? scriptEl.getAttribute('src') : '';
        var siteRoot = scriptSrc.replace(/js\/main\.js.*$/, '');
        var sidebarHtml = '\
<div class="widget widget_links">\
<div class="widget-title"><h3>Link Amici</h3></div>\
<ul class="xoxo blogroll">\
<li><a href="http://www.almosava.it/" target="_blank"><img src="../../assets/logos/amici/almosava.jpeg" alt="Almosava" /> Almosava</a></li>\
<li><a href="http://www.altomolise.net/" target="_blank"><img src="../../assets/logos/amici/logo.jpg" alt="AltoMolise.net" /> AltoMolise.net</a></li>\
<li><a href="http://www.amicidicapracotta.com/" target="_blank"><img src="../../assets/logos/amici/amici_capracotta.jpg" alt="Amici di Capracotta" /> Amici di Capracotta</a></li>\
<li><a href="http://www.immigrationfromcapracotta.com/" target="_blank"><img src="../../assets/logos/amici/immigrant.jpg" alt="Capracotta\'s Immigrants" /> Capracotta\'s Immigrants</a></li>\
<li><a href="http://www.giardinocapracotta.unimol.it/" target="_blank"><img src="../../assets/logos/amici/giardino-e1323420300349.jpg" alt="Giardino della Flora Appenninica" /> Giardino della Flora Appenninica</a></li>\
<li><a href="http://www.sciclubcapracotta.it/" target="_blank"><img src="../../assets/logos/amici/sci_club_capra-e1323384336387.jpg" alt="Sci Club Capracotta" /> Sci Club Capracotta</a></li>\
<li><a href="http://www.scuolascicapracotta.com/" target="_blank"><img src="../../assets/logos/amici/logoScuolaSciCapracotta-e1323384394652.png" alt="Scuola Italiana Sci Capracotta" /> Scuola Italiana Sci Capracotta</a></li>\
<li><a href="http://www.vivereconcura.it/" target="_blank"><img src="../../assets/logos/amici/vivereconcura.jpg" alt="Vivere con Cura" /> Vivere con Cura</a></li>\
</ul>\
</div>\
<div class="widget widget_links">\
<div class="widget-title"><h3>Link Istituzionali</h3></div>\
<ul class="xoxo blogroll">\
<li><a href="http://www.capracotta.com" target="_blank"><img src="../../assets/logos/istituzionali/stemma-comune-e1323384101998.gif" alt="Comune di Capracotta" /> Capracotta</a></li>\
<li><a href="http://www.provincia.isernia.it/" target="_blank"><img src="../../assets/logos/istituzionali/stemma_provincia_isernia-e1323384046551.jpg" alt="Provincia d\'Isernia" /> Provincia d\'Isernia</a></li>\
<li><a href="http://www3.regione.molise.it/" target="_blank"><img src="../../assets/logos/istituzionali/regione_molise-e1323384543299.gif" alt="Regione Molise" /> Regione Molise</a></li>\
<li><a href="http://www.unpli.info/" target="_blank"><img src="../../assets/logos/istituzionali/unpli-e1323384471945.jpeg" alt="UNPLI" /> UNPLI</a></li>\
</ul>\
</div>\
<div class="widget extended-recent-posts">\
<div class="recent-news-section">\
<div class="widget-title"><h3>Articoli recenti</h3></div>\
<div class="news-item layout-two">\
<div class="news-thumb">\
<a href="../articoli/programma-natale-2022.html" title="Programma Natale 2022">\
<img src="../../assets/images/home/IMG_20221227_171206-160x120.jpg" alt="Programma Natale 2022" />\
</a>\
</div>\
<div class="news-text-wrap">\
<h2 class="entry-title"><a href="../articoli/programma-natale-2022.html" rel="bookmark">Programma Natale 2022</a></h2>\
<span class="posted-date">27 Dicembre 2022</span>\
<span class="comments-meta">0 <span class="fa fa-comments-o" aria-hidden="true"></span></span>\
</div>\
</div>\
<div class="news-item layout-two">\
<div class="news-thumb">\
<a href="../articoli/galleria-fotografica-pezzata-2022.html" title="Pezzata 2022">\
<img src="../../assets/images/home/1-160x120.jpeg" alt="Pezzata 2022" />\
</a>\
</div>\
<div class="news-text-wrap">\
<h2 class="entry-title"><a href="../articoli/galleria-fotografica-pezzata-2022.html" rel="bookmark">Galleria Fotografica Pezzata 2022</a></h2>\
<span class="posted-date">9 Settembre 2022</span>\
<span class="comments-meta">0 <span class="fa fa-comments-o" aria-hidden="true"></span></span>\
</div>\
</div>\
<div class="news-item layout-two">\
<div class="news-thumb">\
<a href="../articoli/estate-capracottese-2022.html" title="Estate 2022">\
<img src="../../assets/images/home/estate2022_cop-160x120.jpg" alt="Estate 2022" />\
</a>\
</div>\
<div class="news-text-wrap">\
<h2 class="entry-title"><a href="../articoli/estate-capracottese-2022.html" rel="bookmark">Estate Capracottese 2022</a></h2>\
<span class="posted-date">1 Agosto 2022</span>\
<span class="comments-meta">0 <span class="fa fa-comments-o" aria-hidden="true"></span></span>\
</div>\
</div>\
<div class="news-item layout-two">\
<div class="news-thumb">\
<a href="../articoli/programma-estate-2021.html" title="Estate 2021">\
<img src="../../assets/images/home/estate2021-160x120.png" alt="Estate 2021" />\
</a>\
</div>\
<div class="news-text-wrap">\
<h2 class="entry-title"><a href="../articoli/programma-estate-2021.html" rel="bookmark">Programma Estate 2021</a></h2>\
<span class="posted-date">3 Agosto 2021</span>\
<span class="comments-meta">0 <span class="fa fa-comments-o" aria-hidden="true"></span></span>\
</div>\
</div>\
<div class="news-item layout-two">\
<div class="news-thumb">\
<a href="../articoli/estate-2020.html" title="Estate 2020">\
<img src="../../assets/images/home/copertina2020-160x120.png" alt="Estate 2020" />\
</a>\
</div>\
<div class="news-text-wrap">\
<h2 class="entry-title"><a href="../articoli/estate-2020.html" rel="bookmark">Estate Capracottese 2020</a></h2>\
<span class="posted-date">1 Agosto 2020</span>\
<span class="comments-meta">0 <span class="fa fa-comments-o" aria-hidden="true"></span></span>\
</div>\
</div>\
<div class="news-item layout-two">\
<div class="news-thumb">\
<a href="../articoli/programma-natale-2019.html" title="Natale 2019">\
<img src="../../assets/images/home/programma-natale-2019-16-dic-160x120.jpg" alt="Natale 2019" />\
</a>\
</div>\
<div class="news-text-wrap">\
<h2 class="entry-title"><a href="../articoli/programma-natale-2019.html" rel="bookmark">Programma Natalizio 2019</a></h2>\
<span class="posted-date">20 Dicembre 2019</span>\
<span class="comments-meta">0 <span class="fa fa-comments-o" aria-hidden="true"></span></span>\
</div>\
</div>\
</div>\
</div>\
<div class="widget popular-posts">\
<div class="popular-news-section">\
<div class="widget-title"><h3>Articoli popolari</h3></div>\
<div class="news-item layout-two">\
<div class="news-thumb">\
<a href="../articoli/neve-5-febbraio-2012.html" title="Neve 5 Febbraio 2012">\
<img src="../../assets/images/home/IMG_5842-e1525075090557-160x120.jpg" alt="Neve 5 Febbraio 2012" />\
</a>\
</div>\
<div class="news-text-wrap">\
<h2 class="entry-title"><a href="../articoli/neve-5-febbraio-2012.html" rel="bookmark">Aggiornamento Neve 5 Febbraio 2012</a></h2>\
<span class="posted-date">5 Febbraio 2012</span>\
<span class="comments-meta">5 <span class="fa fa-comments-o" aria-hidden="true"></span></span>\
</div>\
</div>\
<div class="news-item layout-two">\
<div class="news-thumb">\
<a href="../articoli/nevicata-altri-tempi.html" title="Nevicata altri tempi">\
<img src="../../assets/images/home/DSC03526_1-e1525075486427-160x120.jpg" alt="Nevicata altri tempi" />\
</a>\
</div>\
<div class="news-text-wrap">\
<h2 class="entry-title"><a href="../articoli/nevicata-altri-tempi.html" rel="bookmark">Una nevicata d\'altri tempi</a></h2>\
<span class="posted-date">3 Febbraio 2012</span>\
<span class="comments-meta">3 <span class="fa fa-comments-o" aria-hidden="true"></span></span>\
</div>\
</div>\
<div class="news-item layout-two">\
<div class="news-thumb">\
<a href="../articoli/sfilata-sposa-2012.html" title="Sfilata Sposa 2012">\
<img src="../../assets/images/home/IMG_2467_1-e1525075239412-160x120.jpg" alt="Sfilata Sposa 2012" />\
</a>\
</div>\
<div class="news-text-wrap">\
<h2 class="entry-title"><a href="../articoli/sfilata-sposa-2012.html" rel="bookmark">Sfilata Abiti da Sposa 2012</a></h2>\
<span class="posted-date">27 Agosto 2012</span>\
<span class="comments-meta">3 <span class="fa fa-comments-o" aria-hidden="true"></span></span>\
</div>\
</div>\
<div class="news-item layout-two">\
<div class="news-thumb">\
<a href="../articoli/cuappott-rota-2011.html" title="Cuappott a Rota 2011">\
<img src="../../assets/images/home/IMG_5603_1-e1525075322915-160x120.jpg" alt="Cuappott a Rota 2011" />\
</a>\
</div>\
<div class="news-text-wrap">\
<h2 class="entry-title"><a href="../articoli/cuappott-rota-2011.html" rel="bookmark">Il ritorno del "Cuappott a Rota"</a></h2>\
<span class="posted-date">29 Dicembre 2011</span>\
<span class="comments-meta">3 <span class="fa fa-comments-o" aria-hidden="true"></span></span>\
</div>\
</div>\
<div class="news-item layout-two">\
<div class="news-thumb">\
<a href="../articoli/nordic-ski-2012.html" title="Nordic Ski 2012">\
<img src="../../assets/images/home/IMG_0663-e1525075610778-160x120.jpg" alt="Nordic Ski 2012" />\
</a>\
</div>\
<div class="news-text-wrap">\
<h2 class="entry-title"><a href="../articoli/nordic-ski-2012.html" rel="bookmark">"Capracotta Nordic Ski"</a></h2>\
<span class="posted-date">2 Gennaio 2012</span>\
<span class="comments-meta">2 <span class="fa fa-comments-o" aria-hidden="true"></span></span>\
</div>\
</div>\
</div>\
</div>\
<div class="widget widget_archive">\
<div class="widget-title"><h3>Archivio Articoli</h3></div>\
<select id="archives-dropdown" onchange="if(this.value)window.location.href=this.value;"><option value="">Seleziona mese</option><option value="../articoli/programma-natale-2022.html">dicembre 2022</option><option value="../articoli/galleria-fotografica-pezzata-2022.html">settembre 2022</option><option value="../articoli/estate-capracottese-2022.html">agosto 2022</option><option value="../articoli/programma-estate-2021.html">agosto 2021</option><option value="../articoli/estate-2020.html">agosto 2020</option><option value="../articoli/programma-natale-2019.html">dicembre 2019</option><option value="../articoli/presepe-piazza-2019.html">novembre 2019</option><option value="../articoli/rassegna-cinematografica-2019.html">ottobre 2019</option><option value="../articoli/estate-2019.html">luglio 2019</option><option value="../articoli/sfilata-sposa-2012.html">agosto 2012</option><option value="../articoli/neve-5-febbraio-2012.html">febbraio 2012</option><option value="../articoli/nordic-ski-2012.html">gennaio 2012</option><option value="../articoli/cuappott-rota-2011.html">dicembre 2011</option></select>\
</div>\
';
        sidebarHtml = sidebarHtml.split('../../assets/').join(siteRoot + 'assets/');
        sidebarHtml = sidebarHtml.split('../articoli/').join(siteRoot + 'pages/articoli/');
        sidebarPlaceholder.innerHTML = sidebarHtml;
    }

    /* ------------------------------------------------------------------ */
    /* 5. POST FACEBOOK – espansione testi lunghi ("Leggi tutto")         */
    /* ------------------------------------------------------------------ */
    var fbTexts = document.querySelectorAll('.fb-text');
    fbTexts.forEach(function (textEl) {
        if (textEl.scrollHeight <= 230) return;
        textEl.classList.add('is-long');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'fb-text-toggle';
        btn.textContent = 'Leggi tutto';
        btn.setAttribute('aria-expanded', 'false');
        textEl.parentNode.insertBefore(btn, textEl.nextSibling);
    });

    function setFbTextExpanded(textEl, expanded) {
        textEl.classList.toggle('expanded', expanded);
        var btn = textEl.nextElementSibling;
        if (btn && btn.classList.contains('fb-text-toggle')) {
            btn.textContent = expanded ? 'Mostra meno' : 'Leggi tutto';
            btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        }
    }

    // Delega a livello documento + tap sull'area sfumata: piu' affidabile su mobile
    document.addEventListener('click', function (e) {
        var target = e.target;
        if (!target || !target.closest) return;

        var toggle = target.closest('.fb-text-toggle');
        if (toggle) {
            var textEl = toggle.previousElementSibling;
            if (textEl && textEl.classList.contains('fb-text')) {
                setFbTextExpanded(textEl, !textEl.classList.contains('expanded'));
            }
            return;
        }

        var clamped = target.closest('.fb-text.is-long:not(.expanded)');
        if (clamped) {
            setFbTextExpanded(clamped, true);
        }
    });

    /* ------------------------------------------------------------------ */
    /* 6. SLIDESHOW FOTO MULTIPLE NEI POST FACEBOOK                       */
    /* ------------------------------------------------------------------ */
    var slideshows = document.querySelectorAll('[data-slideshow]');
    slideshows.forEach(function (root) {
        var track = root.querySelector('.fb-slides');
        var slides = root.querySelectorAll('.fb-slide');
        var dots = root.querySelectorAll('.fb-slide-dot');
        var prevBtn = root.querySelector('.fb-slide-nav.prev');
        var nextBtn = root.querySelector('.fb-slide-nav.next');
        var counter = root.querySelector('.fb-slide-counter');
        if (!track || slides.length < 2) return;

        var current = 0;

        function updateSlide(index) {
            if (index < 0) index = 0;
            if (index >= slides.length) index = slides.length - 1;
            current = index;
            dots.forEach(function (dot, i) {
                dot.classList.toggle('active', i === current);
                if (i === current) dot.setAttribute('aria-current', 'true');
                else dot.removeAttribute('aria-current');
            });
            if (counter) counter.textContent = (current + 1) + ' / ' + slides.length;
        }

        function goToSlide(index) {
            if (index < 0) index = slides.length - 1;
            if (index >= slides.length) index = 0;
            updateSlide(index);
            var left = index * track.clientWidth;
            try {
                track.scrollTo({ left: left, behavior: 'smooth' });
            } catch (err) {
                track.scrollLeft = left;
            }
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', function (e) {
                e.preventDefault();
                goToSlide(current - 1);
            });
        }
        if (nextBtn) {
            nextBtn.addEventListener('click', function (e) {
                e.preventDefault();
                goToSlide(current + 1);
            });
        }
        dots.forEach(function (dot, i) {
            dot.addEventListener('click', function (e) {
                e.preventDefault();
                goToSlide(i);
            });
        });

        var scrollTimer = null;
        track.addEventListener('scroll', function () {
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(function () {
                var index = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
                updateSlide(index);
            }, 70);
        }, { passive: true });

        updateSlide(0);
    });

    /* ------------------------------------------------------------------ */
    /* 7. GALLERIA FOTOGRAFICA – slideshow in evidenza / anteprima album  */
    /* ------------------------------------------------------------------ */
    var galleryHeroes = document.querySelectorAll('[data-gallery-slider]');
    galleryHeroes.forEach(function (root) {
        var slides = Array.prototype.slice.call(root.querySelectorAll('.gallery-hero-slide'));
        var dots = Array.prototype.slice.call(root.querySelectorAll('.gallery-hero-dot'));
        var prevBtn = root.querySelector('.gallery-hero-nav.prev');
        var nextBtn = root.querySelector('.gallery-hero-nav.next');
        var counter = root.querySelector('.gallery-hero-counter');
        if (slides.length === 0) return;
        if (slides.length === 1) {
            root.classList.add('single');
            slides[0].classList.add('is-active');
            return;
        }

        var heroIndex = 0;
        var heroTimer = null;
        var justSwiped = false;
        var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function showHeroSlide(index, isUser) {
            heroIndex = (index + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle('is-active', i === heroIndex);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle('active', i === heroIndex);
                if (i === heroIndex) dot.setAttribute('aria-current', 'true');
                else dot.removeAttribute('aria-current');
            });
            if (counter) counter.textContent = (heroIndex + 1) + ' / ' + slides.length;
            if (isUser) startHeroAuto();
        }

        function stopHeroAuto() {
            if (heroTimer) {
                clearInterval(heroTimer);
                heroTimer = null;
            }
        }

        function startHeroAuto() {
            stopHeroAuto();
            if (reducedMotion) return;
            heroTimer = setInterval(function () {
                showHeroSlide(heroIndex + 1, false);
            }, 6000);
        }

        function goHero(delta) {
            showHeroSlide(heroIndex + delta, true);
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', function (e) {
                e.preventDefault();
                goHero(-1);
            });
        }
        if (nextBtn) {
            nextBtn.addEventListener('click', function (e) {
                e.preventDefault();
                goHero(1);
            });
        }
        dots.forEach(function (dot, i) {
            dot.addEventListener('click', function (e) {
                e.preventDefault();
                showHeroSlide(i, true);
            });
        });

        root.addEventListener('mouseenter', stopHeroAuto);
        root.addEventListener('mouseleave', startHeroAuto);
        root.addEventListener('focusin', stopHeroAuto);
        root.addEventListener('focusout', startHeroAuto);
        root.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                goHero(-1);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                goHero(1);
            }
        });

        // Swipe orizzontale su touch
        var touchStartX = null;
        var touchStartY = null;
        root.addEventListener('touchstart', function (e) {
            if (e.touches.length !== 1) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            stopHeroAuto();
        }, { passive: true });
        root.addEventListener('touchend', function (e) {
            if (touchStartX === null) return;
            var dx = e.changedTouches[0].clientX - touchStartX;
            var dy = e.changedTouches[0].clientY - touchStartY;
            touchStartX = null;
            touchStartY = null;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                justSwiped = true;
                setTimeout(function () { justSwiped = false; }, 350);
                goHero(dx < 0 ? 1 : -1);
            } else {
                startHeroAuto();
            }
        }, { passive: true });

        // Nelle pagine album il click sulla slide apre la foto nel lightbox
        slides.forEach(function (slide) {
            if (!slide.hasAttribute('data-gallery-link')) return;
            slide.addEventListener('click', function (e) {
                if (justSwiped) {
                    e.preventDefault();
                    return;
                }
                var gridLinks = root.closest('.entry-content').querySelectorAll('.album-photos .gallery-item a');
                var idx = parseInt(slide.getAttribute('data-grid-index'), 10);
                if (gridLinks && gridLinks[idx]) {
                    e.preventDefault();
                    gridLinks[idx].click();
                }
            });
        });

        showHeroSlide(0, false);
        startHeroAuto();
    });

    /* ------------------------------------------------------------------ */
    /* 8. MASCOTTE CAPRETTA NELL'HEADER (sprite 3x3, segue il cursore)    */
    /* ------------------------------------------------------------------ */
    var mascotButtons = document.querySelectorAll('.mascot');
    var MASCOT_DIRECTIONS = ['up-left', 'up', 'up-right', 'left', 'center', 'right', 'down-left', 'down', 'down-right'];
    var MASCOT_REACTIONS = ['blink', 'heart', 'sparkle', 'surprised', 'wink', 'bashful', 'sleepy', 'dizzy', 'delighted'];
    var MASCOT_CLOCKWISE = ['right', 'down-right', 'down', 'down-left', 'left', 'up-left', 'up', 'up-right'];
    var MASCOT_SECTOR = (Math.PI * 2) / MASCOT_CLOCKWISE.length;
    var MASCOT_HYSTERESIS = 0.12;
    var MASCOT_DEAD_ZONE = 36;
    var MASCOT_PAYOFFS = ['heart', 'sparkle', 'delighted'];
    var MASCOT_SQUASH = [
        { transform: 'scale(1, 1)', easing: 'ease-in' },
        { transform: 'scale(1.10, 0.86)', offset: 0.18, easing: 'ease-out' },
        { transform: 'scale(0.95, 1.08)', offset: 0.45, easing: 'ease-in-out' },
        { transform: 'scale(1.03, 0.97)', offset: 0.72, easing: 'ease-in-out' },
        { transform: 'scale(1, 1)' }
    ];

    function mascotCell(index) {
        return ((index % 3) * 50) + '% ' + (Math.floor(index / 3) * 50) + '%';
    }

    mascotButtons.forEach(function (button) {
        var squash = button.querySelector('.mascot-squash');
        var dirLayer = button.querySelector('.mascot-directions');
        var reactLayer = button.querySelector('.mascot-reactions');
        if (!squash || !dirLayer || !reactLayer) return;

        var timers = [];
        var boops = { count: 0, at: 0 };

        function setDirection(name) {
            dirLayer.style.backgroundPosition = mascotCell(MASCOT_DIRECTIONS.indexOf(name));
        }
        function setReaction(name) {
            if (name) {
                reactLayer.style.backgroundPosition = mascotCell(MASCOT_REACTIONS.indexOf(name));
                reactLayer.style.opacity = '1';
                dirLayer.style.opacity = '0';
            } else {
                reactLayer.style.opacity = '0';
                dirLayer.style.opacity = '1';
            }
        }
        function wrapAngle(angle) {
            return Math.atan2(Math.sin(angle), Math.cos(angle));
        }
        setDirection('center');

        if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
            var sector = -1;
            var pointer = null;
            var aim = function () {
                if (!pointer) return;
                var box = button.getBoundingClientRect();
                var dx = pointer.x - (box.left + box.width / 2);
                var dy = pointer.y - (box.top + box.height / 2);
                if (Math.hypot(dx, dy) < MASCOT_DEAD_ZONE) {
                    sector = -1;
                    setDirection('center');
                    return;
                }
                var angle = Math.atan2(dy, dx);
                if (sector !== -1 && Math.abs(wrapAngle(angle - sector * MASCOT_SECTOR)) < MASCOT_SECTOR / 2 + MASCOT_HYSTERESIS) return;
                sector = (Math.round(angle / MASCOT_SECTOR) + MASCOT_CLOCKWISE.length) % MASCOT_CLOCKWISE.length;
                setDirection(MASCOT_CLOCKWISE[sector]);
            };
            window.addEventListener('pointermove', function (e) {
                pointer = { x: e.clientX, y: e.clientY };
                aim();
            }, { passive: true });
            window.addEventListener('scroll', aim, { passive: true });
        }

        button.addEventListener('click', function () {
            timers.forEach(window.clearTimeout);
            timers = [];
            var later = function (ms, next) {
                timers.push(window.setTimeout(function () { setReaction(next); }, ms));
            };
            var now = Date.now();
            boops.count = (now - boops.at < 1600) ? boops.count + 1 : 1;
            boops.at = now;

            if (boops.count >= 4) {
                boops.count = 0;
                setReaction('dizzy');
                later(1100, null);
            } else {
                setReaction('blink');
                later(120, MASCOT_PAYOFFS[(boops.count - 1) % MASCOT_PAYOFFS.length]);
                later(560, null);
            }

            if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) && squash.animate) {
                squash.animate(MASCOT_SQUASH, { duration: 420, easing: 'linear' });
            }
        });
    });

});

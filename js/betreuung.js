(function () {
    'use strict';

    // Link zum Stripe-Kundenportal. Testmodus und Live haben unterschiedliche Adressen.
    var TEST_PORTAL_URL = 'https://billing.stripe.com/p/login/test_3cI8wPaYWfm926Z7PLgA800';
    var LIVE_PORTAL_URL = '/verwalten'; // leitet in verwalten.html zum Stripe-Portal weiter

    // Nur Stripe-Zahlungslink-IDs zulassen, niemals den Code ungeprüft weiterleiten.
    var ID_PATTERN = /^(test_)?[A-Za-z0-9]{6,80}$/;

    // Die Leistungen stehen nicht in dieser Datei, sondern verschlüsselt im jeweiligen Angebot.
    // So sieht niemand, welche anderen Verträge es gibt.
    var HAUPTSEITE = 'https://vivenna-it.de/';

    // Alte Adressen mit .html werden in der Adresszeile ohne Endung angezeigt.
    if (/\.html$/.test(window.location.pathname)) {
        var kurz = window.location.pathname.replace(/(index)?\.html$/, '');
        window.history.replaceState(null, '', kurz + window.location.search + window.location.hash);
    }

    // Der Teil nach "#" ist der Kundencode. Die Zahlungslinks dazu liegen nur verschlüsselt
    // unter /a/. Ohne den Code lassen sie sich weder finden noch lesen. Weitergeleitet wird
    // ausschließlich zu Angeboten, die vivenna selbst veröffentlicht hat.
    var CODE_PATTERN = /^[2-9A-HJKMNP-Z]{10}$/;
    var SALT = 'vivenna-betreuung-v1';
    var ROUNDS = 200000;

    function isText(value) { return typeof value === 'string'; }
    function isPairs(list) {
        return Array.isArray(list) && list.every(function (pair) {
            return Array.isArray(pair) && pair.length === 2 && pair.every(isText);
        });
    }

    // Liefert das Angebot, null bei unbekanntem Code. Netzfehler werden weitergereicht.
    function loadOffer() {
        var code = window.location.hash.slice(1).toUpperCase();
        if (!CODE_PATTERN.test(code)) return Promise.resolve(null);
        if (!window.crypto || !window.crypto.subtle) return Promise.reject(new Error('crypto'));
        var bytes = new TextEncoder();
        var subtle = window.crypto.subtle;
        return subtle.importKey('raw', bytes.encode(code), 'PBKDF2', false, ['deriveBits'])
            .then(function (base) {
                return subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes.encode(SALT), iterations: ROUNDS }, base, 384);
            })
            .then(function (bits) {
                var all = new Uint8Array(bits);
                var name = Array.prototype.map.call(all.slice(32, 48), function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join('');
                return window.fetch('/a/' + name + '.txt', { cache: 'no-cache' })
                    .then(function (response) {
                        if (response.status === 404) return null;
                        if (!response.ok) throw new Error('HTTP ' + response.status);
                        return response.text();
                    })
                    .then(function (text) {
                        if (!text) return null;
                        var data = Uint8Array.from(window.atob(text.trim()), function (c) { return c.charCodeAt(0); });
                        return subtle.importKey('raw', all.slice(0, 32), 'AES-GCM', false, ['decrypt'])
                            .then(function (key) { return subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, key, data.slice(12)); })
                            .then(function (plain) { return JSON.parse(new TextDecoder().decode(plain)); });
                    });
            })
            .then(function (offer) {
                var content = offer && offer.s;
                var valid = content && isText(content.title) && isText(content.accent) && isText(content.lead) &&
                    isText(content.note) && isPairs(content.items) && isPairs(content.faq) && offer.l.length >= 1 && offer.l.length <= 2 &&
                    offer.l.every(function (id) { return ID_PATTERN.test(id); });
                if (!valid) return null;
                // Preise in Cent und Abrechnung je Link, nur zur Anzeige. Abgerechnet wird, was bei Stripe steht.
                var priced = Array.isArray(offer.p) && Array.isArray(offer.i) &&
                    offer.p.length === offer.l.length && offer.i.length === offer.l.length &&
                    offer.p.every(function (cent) { return Number.isInteger(cent) && cent > 0; }) &&
                    offer.i.every(function (name) { return name === 'year' || name === 'month'; });
                return { content: content, email: isText(offer.m) ? offer.m : '', ids: offer.l, prices: priced ? offer.p : null, intervals: priced ? offer.i : null };
            });
    }

    function byId(id) { return document.getElementById(id); }

    function element(tag, text) {
        var el = document.createElement(tag);
        if (text) el.textContent = text;
        return el;
    }

    function renderOffer(data) {
        byId('offer-eyebrow').textContent = 'Ihr Angebot';
        var title = byId('offer-title');
        title.textContent = data.title + ' ';
        var accent = element('span', data.accent);
        accent.className = 'accent';
        title.appendChild(accent);
        byId('offer-lead').textContent = data.lead;

        var list = byId('included-list');
        list.textContent = '';
        data.items.forEach(function (item) {
            var li = element('li');
            var mark = element('b', '✓');
            mark.setAttribute('aria-hidden', 'true');
            var text = element('div');
            text.appendChild(element('strong', item[0]));
            text.appendChild(element('span', item[1]));
            li.appendChild(mark);
            li.appendChild(text);
            list.appendChild(li);
        });
        byId('included').hidden = !list.children.length;
        byId('included-note').textContent = data.note;

        var faq = byId('faq-list');
        faq.textContent = '';
        data.faq.forEach(function (entry) {
            var details = element('details');
            details.appendChild(element('summary', entry[0]));
            var answer = element('div');
            answer.appendChild(element('p', entry[1]));
            details.appendChild(answer);
            faq.appendChild(details);
        });
        byId('questions').hidden = !faq.children.length;
    }

    function euro(cent) {
        return (cent / 100).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
    }

    function preisText(offer, index) {
        return euro(offer.prices[index]) + (offer.intervals[index] === 'year' ? ' pro Jahr' : ' pro Monat');
    }

    function showPrices(offer) {
        var prices = offer && offer.prices;
        Array.prototype.forEach.call(document.querySelectorAll('[data-preis]'), function (el) {
            var index = Number(el.getAttribute('data-preis'));
            el.textContent = prices && index < prices.length ? preisText(offer, index) : '';
        });
        var single = !!prices && offer.ids.length === 1;
        byId('price').textContent = single ? preisText(offer, 0) : '';
        byId('price').hidden = !single;
        showTerm(offer);
    }

    // Laufzeit und Kündigungsfrist stehen sichtbar beim Preis, passend zur gewählten Zahlweise.
    function showTerm(offer) {
        var term = '';
        if (offer && offer.intervals) {
            var monthly = byId('interval').querySelector('input[value="1"]').checked;
            var interval = offer.intervals[offer.ids.length === 2 && monthly ? 1 : 0];
            term = interval === 'year'
                ? 'Laufzeit 1 Jahr, verlängert sich um je ein Jahr. Kündigung bis 30 Tage vor Ablauf. '
                : 'Mindestlaufzeit 12 Monate, danach monatlich. Kündigungsfrist 30 Tage. ';
        }
        byId('hint-ok').textContent = term + 'Weiter zur sicheren Bezahlung bei Stripe.';
    }

    function selectedId(offer) {
        var monthly = byId('interval').querySelector('input[value="1"]').checked;
        return offer.ids[offer.ids.length === 2 && monthly ? 1 : 0];
    }

    var current = null;

    function showPortal(test) {
        var portalUrl = test ? TEST_PORTAL_URL : LIVE_PORTAL_URL;
        Array.prototype.forEach.call(document.querySelectorAll('[data-portal]'), function (el) {
            el.hidden = false;
            el.querySelector('a').setAttribute('href', portalUrl);
        });
    }

    function show(offer) {
        var test = offer.ids[0].indexOf('test_') === 0;
        current = offer;
        showPortal(test);
        renderOffer(offer.content);
        showPrices(offer);
        byId('interval').hidden = offer.ids.length !== 2;
        byId('hint-ok').hidden = false;
        byId('hint-missing').hidden = true;
        byId('checkout').hidden = false;
        byId('test-banner').hidden = !test;
        byId('main').hidden = false;
    }

    function showError() {
        current = null;
        ['interval', 'price', 'hint-ok', 'checkout', 'included', 'questions'].forEach(function (id) {
            byId(id).hidden = true;
        });
        byId('hint-missing').hidden = false;
        byId('main').hidden = false;
    }

    var request = 0;

    function update() {
        var mine = ++request;
        current = null;
        byId('main').hidden = true;
        loadOffer().then(function (offer) {
            if (mine !== request) return;
            // Ohne gültigen Code: Die Startseite führt zur Hauptseite, die Unterseiten zum Hinweis.
            if (offer) show(offer);
            else window.location.replace(window.location.pathname === '/' ? HAUPTSEITE : '/404');
        }, function () {
            if (mine === request) showError();
        });
    }

    var button = byId('checkout');
    if (byId('interval')) {
        byId('interval').addEventListener('change', function () { if (current) showTerm(current); });
    }
    if (button) {
        button.addEventListener('click', function () {
            if (!current) return;
            var query = current.email ? '?prefilled_email=' + encodeURIComponent(current.email) : '';
            window.location.assign('https://buy.stripe.com/' + selectedId(current) + query);
        });
    } else {
        // Impressum, AGB, Danke usw. leiten nie weiter.
        showPortal(false);
    }

    var year = document.querySelector('[data-year]');
    if (year) year.textContent = new Date().getFullYear();

    if (button) {
        window.addEventListener('hashchange', function () {
            var yearly = document.querySelector('#interval input[value="0"]');
            if (yearly) yearly.checked = true;
            update();
        });
        update();
    }
})();

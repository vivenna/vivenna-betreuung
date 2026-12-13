(function () {
    'use strict';

    // Link zum Stripe-Kundenportal. Testmodus und Live haben unterschiedliche Adressen.
    var TEST_PORTAL_URL = 'https://billing.stripe.com/p/login/test_3cI8wPaYWfm926Z7PLgA800';
    var LIVE_PORTAL_URL = ''; // erst eintragen, wenn das Portal im Live-Konto aktiv ist

    // Nur Stripe-Zahlungslink-IDs zulassen, niemals den Hash ungeprüft weiterleiten.
    var ID_PATTERN = /^(test_)?[A-Za-z0-9]{6,80}$/;

    function update() {
        var button = document.getElementById('checkout');
        if (!button) return;
        // "#id" = ein Angebot, "#jahresId,monatsId" = Auswahl mit jährlich als Standard.
        var ids = window.location.hash.slice(1).split(',');
        var valid = ids.length <= 2 && ids.every(function (part) { return ID_PATTERN.test(part); });
        var choice = document.getElementById('interval');
        choice.hidden = !(valid && ids.length === 2);
        var selected = choice.querySelector('input:checked');
        var id = valid && ids.length === 2 ? ids[Number(selected.value)] : ids[0];

        if (valid) {
            button.setAttribute('href', 'https://buy.stripe.com/' + id);
            button.removeAttribute('aria-disabled');
        } else {
            button.removeAttribute('href');
            button.setAttribute('aria-disabled', 'true');
        }
        document.getElementById('hint-ok').hidden = !valid;
        document.getElementById('hint-missing').hidden = valid;
        document.getElementById('test-banner').hidden = !(valid && id.indexOf('test_') === 0);
    }

    // Test-Portal nur bei Test-Links, damit Live-Kunden nie dort landen.
    function showPortal() {
        var url = window.location.hash.indexOf('#test_') === 0 ? TEST_PORTAL_URL : LIVE_PORTAL_URL;
        Array.prototype.forEach.call(document.querySelectorAll('[data-portal]'), function (el) {
            el.hidden = !url;
            if (url) el.querySelector('a').setAttribute('href', url);
        });
    }
    window.addEventListener('hashchange', showPortal);
    showPortal();

    // Beim Wechsel zwischen den Unterseiten den persönlichen Link (Hash) behalten.
    function keepOffer() {
        var hash = window.location.hash;
        var ok = hash.slice(1).split(',').every(function (part) { return ID_PATTERN.test(part); });
        Array.prototype.forEach.call(document.querySelectorAll('a[data-keep]'), function (a) {
            a.setAttribute('href', a.getAttribute('href').split('#')[0] + (ok ? hash : ''));
        });
    }
    window.addEventListener('hashchange', keepOffer);
    keepOffer();

    // Springen ohne Anker in der Adresse, denn der Hash ist der Angebots-Link.
    Array.prototype.forEach.call(document.querySelectorAll('[data-scroll]'), function (el) {
        el.addEventListener('click', function () {
            document.getElementById(el.getAttribute('data-scroll')).scrollIntoView();
        });
    });

    var year = document.querySelector('[data-year]');
    if (year) year.textContent = new Date().getFullYear();

    var interval = document.getElementById('interval');
    if (interval) interval.addEventListener('change', update);
    window.addEventListener('hashchange', update);
    update();
})();

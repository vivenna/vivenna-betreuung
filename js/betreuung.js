(function () {
    'use strict';

    // Link zum Stripe-Kundenportal. Testmodus und Live haben unterschiedliche Adressen.
    var PORTAL_URL = 'https://billing.stripe.com/p/login/test_3cI8wPaYWfm926Z7PLgA800';

    // Nur Stripe-Zahlungslink-IDs zulassen, niemals den Hash ungeprüft weiterleiten.
    var ID_PATTERN = /^(test_)?[A-Za-z0-9]{6,80}$/;

    function update() {
        var button = document.getElementById('checkout');
        if (!button) return;
        var id = window.location.hash.slice(1);
        var valid = ID_PATTERN.test(id);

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

    var portal = document.querySelectorAll('[data-portal]');
    Array.prototype.forEach.call(portal, function (el) {
        if (!PORTAL_URL) return;
        el.querySelector('a').setAttribute('href', PORTAL_URL);
        el.hidden = false;
    });

    var year = document.querySelector('[data-year]');
    if (year) year.textContent = new Date().getFullYear();

    window.addEventListener('hashchange', update);
    update();
})();

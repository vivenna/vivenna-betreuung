(function () {
    'use strict';

    // Link zum Stripe-Kundenportal. Testmodus und Live haben unterschiedliche Adressen.
    var TEST_PORTAL_URL = 'https://billing.stripe.com/p/login/test_3cI8wPaYWfm926Z7PLgA800';
    var LIVE_PORTAL_URL = '/verwalten'; // leitet in verwalten.html zum Stripe-Portal weiter

    // Nur Stripe-Zahlungslink-IDs zulassen, niemals den Code ungeprüft weiterleiten.
    var ID_PATTERN = /^(test_)?[A-Za-z0-9]{6,80}$/;

    // Inhalte je Angebotsart. Angezeigt wird immer nur die Art aus dem Link.
    var IMMER = [
        ['Backups und Verfügbarkeit', 'Sicherungen inklusive, Zielverfügbarkeit 99,5 %.'],
        ['Hilfe bei Ausfällen und Domain', 'Auch wenn die Website ausfällt oder die Domain abgelaufen ist.'],
        ['Kontaktformular-Test', 'Einmal im Monat prüfen wir, ob Anfragen ankommen.'],
        ['Vertretung geregelt', 'Ihre Website ist dokumentiert, bei einem Ausfall übernimmt eine benannte Vertretung.']
    ];
    var ZEITEN = 'Zeiten gelten Montag bis Freitag, 9 bis 17 Uhr, ausgenommen Feiertage. Alle Zeitangaben sind Ziele.';
    var FRAGEN_WARTUNG = [
        ['Was zählt als kleine Änderung?', 'Anpassungen an Texten, Öffnungszeiten, Fotos und Links. Für neue Seiten oder Funktionen erhalten Sie ein eigenes Angebot.'],
        ['Sind Verfügbarkeit und Zeiten garantiert?', 'Nein, es sind Ziele. Ausfälle beim Hosting-Anbieter (GitHub), Domain-Registrar oder Mailanbieter sind ausgenommen. Geschuldet ist unsere Tätigkeit, nicht ein bestimmter Erfolg.'],
        ['Was brauchen wir von Ihnen?', 'Inhalte und Zugänge rechtzeitig. Für die inhaltliche Richtigkeit Ihrer Texte bleiben Sie verantwortlich.'],
        ['Wie ist der Datenschutz geregelt?', 'Weil über Ihr Kontaktformular Patientenanfragen eingehen können, schließen wir einen Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO.'],
        ['Wem gehört die Domain?', 'Ihnen. Inhaberin der Domain bleibt Ihre Praxis.']
    ];

    function wartung(name, lead, punkte) {
        return { eyebrow: 'Ihr Angebot', title: 'Wartung', accent: name, lead: lead,
                 items: punkte.concat(IMMER), note: ZEITEN, faq: FRAGEN_WARTUNG };
    }

    var KURZ = [
        ['Verfügbarkeit', 'Überwachung und Backups, Zielverfügbarkeit 99,5 %.'],
        ['Hilfe bei technischen Ausfällen', 'Wir melden uns, möglichst bevor Sie den Fehler bemerken, und prüfen monatlich Ihr Kontaktformular.'],
        ['Hilfe rund um die Domain', 'Erinnerung vor Ablauf, Beratung und Hilfe, wenn die Domain abgelaufen ist.'],
        ['Kleine Änderungen', 'Texte, Zeiten, Fotos und Links.'],
        ['Urlaubsbanner', 'Zeitgesteuert und blendet sich selbst wieder aus.'],
        ['Quartals- oder Halbjahresbericht', 'Verfügbarkeit, Besucher und Kontaktanfragen auf einer Seite.'],
        ['Google-Profil', 'Öffnungszeiten und Urlaub werden mitgepflegt, je nach Angebot.'],
        ['Vertretung geregelt', 'Dokumentiert, mit benannter Vertretung bei Ausfall.']
    ];

    var ANGEBOTE = {
        w: { eyebrow: 'Ihr Angebot', title: 'Wartung', accent: 'und Support',
             lead: 'Damit Sie sich um Ihre Website nicht kümmern müssen.',
             items: KURZ, note: 'Umfang und Zeiten im Einzelnen stehen in Ihrem Angebot.', faq: FRAGEN_WARTUNG },
        b: wartung('Basis', 'Das Wichtigste für Ihre Praxis-Website, zuverlässig erledigt.', [
            ['Monitoring', 'Prüfung alle 15 Minuten, Meldung per E-Mail.'],
            ['Reaktionszeit', '2 Werktage.'],
            ['1 kleine Änderung pro Monat', 'Bis 15 Minuten, umgesetzt in 3 Werktagen. Urlaubsbanner zählen als Änderung.'],
            ['Domain-Service', 'Erinnerung 90, 30 und 7 Tage vor Ablauf.']
        ]),
        s: wartung('Standard', 'Ihre Praxis-Website, rundum sorglos.', [
            ['Monitoring', 'Prüfung alle 5 Minuten, Meldung per WhatsApp.'],
            ['Reaktionszeit', '4 Werktagsstunden.'],
            ['2 kleine Änderungen pro Monat', 'Je bis 30 Minuten, umgesetzt in 2 Werktagen.'],
            ['Urlaubsbanner', 'Zusätzlich, bis zu 6 pro Jahr. Sie erscheinen und verschwinden von selbst.'],
            ['Domain-Service', 'Erinnerung vor Ablauf und Beratung.'],
            ['Bericht', 'Halbjährlich eine Seite zu Verfügbarkeit, Besuchern und Anfragen.']
        ]),
        p: wartung('Premium', 'Für Ihre Praxis, wenn es schnell gehen muss.', [
            ['Monitoring', 'Prüfung alle 5 Minuten, Meldung per WhatsApp und Anruf.'],
            ['Reaktionszeit', '2 Stunden, mit Notfallkanal.'],
            ['4 kleine Änderungen pro Monat', 'Je bis 30 Minuten, umgesetzt in 24 Stunden.'],
            ['Urlaubsbanner', 'Unbegrenzt, online in 4 Stunden.'],
            ['Domain-Service', 'Erinnerung, Beratung und Verwaltung im Auftrag.'],
            ['Google-Profil und Bericht', 'Zeiten bei Google gepflegt, Bericht je Quartal.']
        ]),
        d: { eyebrow: 'Ihr Angebot', title: 'Wartung', accent: 'mit Datenbank',
             lead: 'Ihre Website samt der Technik hinter Ihrem Kontaktformular.',
             items: [
                 ['Datenbank-Pflege', 'Sicherung und Pflege der gespeicherten Formularanfragen.'],
                 ['Formular-Überwachung', 'Wir behalten im Blick, ob Anfragen gespeichert und zugestellt werden.'],
                 ['Backend-Störungen', 'Wir suchen und beheben technische Fehler bei Schnittstellen und Server-Funktionen.'],
                 ['Datenschutz', 'Löschfristen und Zugriffe nach den vereinbarten Regeln, mit Auftragsverarbeitungsvertrag.']
             ],
             note: 'Den genauen Umfang und die Reaktionszeiten finden Sie in Ihrem Angebot.', faq: [] },
        e: { eyebrow: 'Ihr Angebot', title: 'SEO', accent: 'Betreuung',
             lead: 'Laufende Arbeit daran, dass Ihre Praxis bei Google gefunden wird.',
             items: [
                 ['Bestandsaufnahme', 'Wie wird Ihre Praxis heute gefunden, und wo gibt es Lücken?'],
                 ['Google-Profil', 'Vollständige und aktuelle Angaben.'],
                 ['Inhalte und Technik', 'Seiten, Überschriften und Ladezeit verbessern.'],
                 ['Bericht', 'Was wurde getan und wie haben sich die Besuche entwickelt?']
             ],
             note: 'Den genauen Umfang finden Sie in Ihrem Angebot. Ein bestimmtes Ranking versprechen wir nicht.', faq: [] },
        // Individuell: keine Aufzählung, der Umfang steht nur im Angebot.
        i: { eyebrow: 'Ihr Angebot', title: 'Ihre persönliche', accent: 'Betreuung',
             lead: 'Schließen Sie hier die Leistung ab, die wir in Ihrem Angebot vereinbart haben.',
             items: [], note: '', faq: [] }
    };

    // Der Teil nach "#" ist der Kundencode. Die Zahlungslinks dazu liegen nur verschlüsselt
    // unter /a/. Ohne den Code lassen sie sich weder finden noch lesen. Weitergeleitet wird
    // ausschließlich zu Angeboten, die vivenna selbst veröffentlicht hat.
    var CODE_PATTERN = /^[2-9A-HJKMNP-Z]{10}$/;
    var SALT = 'vivenna-betreuung-v1';
    var ROUNDS = 200000;

    function loadOffer() {
        var code = window.location.hash.slice(1).toUpperCase();
        if (!CODE_PATTERN.test(code) || !window.crypto || !window.crypto.subtle) return Promise.resolve(null);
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
                    .then(function (response) { return response.ok ? response.text() : null; })
                    .then(function (text) {
                        if (!text) return null;
                        var data = Uint8Array.from(window.atob(text.trim()), function (c) { return c.charCodeAt(0); });
                        return subtle.importKey('raw', all.slice(0, 32), 'AES-GCM', false, ['decrypt'])
                            .then(function (key) { return subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, key, data.slice(12)); })
                            .then(function (plain) { return JSON.parse(new TextDecoder().decode(plain)); });
                    });
            })
            .then(function (offer) {
                var valid = offer && ANGEBOTE.hasOwnProperty(offer.t) && offer.l.length >= 1 && offer.l.length <= 2 &&
                    offer.l.every(function (id) { return ID_PATTERN.test(id); });
                if (!valid) return null;
                // Preise in Cent und Abrechnung je Link, nur zur Anzeige. Abgerechnet wird, was bei Stripe steht.
                var priced = Array.isArray(offer.p) && Array.isArray(offer.i) &&
                    offer.p.length === offer.l.length && offer.i.length === offer.l.length &&
                    offer.p.every(function (cent) { return Number.isInteger(cent) && cent > 0; }) &&
                    offer.i.every(function (name) { return name === 'year' || name === 'month'; });
                return { type: offer.t, ids: offer.l, prices: priced ? offer.p : null, intervals: priced ? offer.i : null };
            })
            .catch(function () { return null; });
    }

    function byId(id) { return document.getElementById(id); }

    function element(tag, text) {
        var el = document.createElement(tag);
        if (text) el.textContent = text;
        return el;
    }

    var startTexts = null;

    function renderOffer(offer) {
        var title = byId('offer-title');
        if (!title) return;
        if (!startTexts) {
            startTexts = [byId('offer-eyebrow').textContent, title.innerHTML, byId('offer-lead').textContent];
        }
        var data = offer && ANGEBOTE[offer.type];
        if (data) {
            byId('offer-eyebrow').textContent = data.eyebrow;
            title.textContent = data.title + ' ';
            var accent = element('span', data.accent);
            accent.className = 'accent';
            title.appendChild(accent);
            byId('offer-lead').textContent = data.lead;
        } else {
            byId('offer-eyebrow').textContent = startTexts[0];
            title.innerHTML = startTexts[1];
            byId('offer-lead').textContent = startTexts[2];
        }

        var list = byId('included-list');
        list.textContent = '';
        var items = data ? data.items : KURZ;
        items.forEach(function (item) {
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
        byId('included-note').textContent = data ? data.note : '';
        byId('included-title').textContent = data ? 'Das ist enthalten' : 'Wartung und Support';

        var faq = byId('faq-list');
        faq.textContent = '';
        (data ? data.faq : []).forEach(function (entry) {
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
        byId('price-note').hidden = !prices;
        byId('hint-ok').textContent = prices ? 'Weiter zur sicheren Bezahlung bei Stripe.'
            : 'Weiter zur sicheren Bezahlung bei Stripe. Preis und Laufzeit sehen Sie dort vor dem Abschluss.';
    }

    function selectedId(offer) {
        var monthly = byId('interval').querySelector('input[value="1"]').checked;
        return offer.ids[offer.ids.length === 2 && monthly ? 1 : 0];
    }

    var current = Promise.resolve(null);

    function show(offer) {
        var test = !!offer && offer.ids[0].indexOf('test_') === 0;

        var portalUrl = test ? TEST_PORTAL_URL : LIVE_PORTAL_URL;
        Array.prototype.forEach.call(document.querySelectorAll('[data-portal]'), function (el) {
            el.hidden = !portalUrl;
            if (portalUrl) el.querySelector('a').setAttribute('href', portalUrl);
        });

        if (!byId('checkout')) return;
        renderOffer(offer);
        showPrices(offer);
        byId('interval').hidden = !(offer && offer.ids.length === 2);
        byId('hint-ok').hidden = !offer;
        byId('hint-missing').hidden = true;
        byId('test-banner').hidden = !test;
    }

    function update() {
        // Solange ein Code geladen wird, keine allgemeine Leistungsliste zeigen.
        if (window.location.hash && byId('included')) {
            byId('included').hidden = true;
            byId('questions').hidden = true;
        }
        var pending = loadOffer();
        current = pending;
        pending.then(function (offer) {
            if (current === pending) show(offer);
        });
    }

    var button = byId('checkout');
    if (button) {
        button.addEventListener('click', function () {
            current.then(function (offer) {
                if (offer) window.location.assign('https://buy.stripe.com/' + selectedId(offer));
                else byId('hint-missing').hidden = false;
            });
        });
    }

    var year = document.querySelector('[data-year]');
    if (year) year.textContent = new Date().getFullYear();

    window.addEventListener('hashchange', function () {
        var yearly = document.querySelector('#interval input[value="0"]');
        if (yearly) yearly.checked = true;
        update();
    });
    update();
})();

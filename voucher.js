/* Golden Chi voucher checkout. Inactive until voucher-config.js holds real values;
   until then the voucher buttons keep their mailto links. PayPal is only loaded when someone opens the form. */
(function () {
  var C = window.VOUCHER_CONFIG || {};
  var set = function (v) { return v && !/^REPLACE/i.test(v); };
  if (!set(C.paypalClientId) || !set(C.scriptUrl)) return;

  var de = (document.documentElement.lang || 'de').slice(0, 2) !== 'en';
  var EB_END = '2026-12-10', MIN = 20, MAX = 500, MAIL = 'goldenchibylisalee@gmail.com';
  var P = {
    zeit: { de: 'Zeit nur für dich', en: 'Time just for you', price: 139, eb: 119 },
    ruhe: { de: 'Tiefe Ruhe', en: 'Deep calm', price: 389, eb: 349 },
    wert: { de: 'Wertgutschein', en: 'Gift card', price: null, eb: null }
  };
  var L = de ? {
    buy: 'Gutschein kaufen', title: 'Gutschein bestellen', amount: 'Betrag in € (' + MIN + ' bis ' + MAX + ')',
    name: 'Dein Name', email: 'Deine E-Mail-Adresse', hint: 'Der Gutschein kommt als PDF an diese Adresse.',
    forWho: 'Für (Name der beschenkten Person, optional)', msg: 'Persönliche Nachricht (optional)',
    consent: 'Ich habe die <a href="gutschein-bedingungen.html" target="_blank" rel="noopener">Gutschein-Bedingungen</a> samt Widerrufsrecht und die <a href="datenschutz.html#gutschein" target="_blank" rel="noopener">Datenschutzerklärung</a> gelesen.',
    instead: 'statt', close: 'Schließen', pay: 'Bezahlung wird geprüft ...',
    ok: 'Danke! Dein Gutschein ist unterwegs.', okText: 'Du bekommst ihn in wenigen Minuten als PDF per E-Mail. Schau bei Bedarf auch im Spam-Ordner nach.',
    errTitle: 'Zahlung erhalten, Versand offen', errText: 'Deine Zahlung ist bei PayPal angekommen, aber der Gutschein konnte nicht automatisch verschickt werden. Lisa meldet sich bei dir. Du kannst ihr auch schreiben, bitte mit dieser Bestell-ID:',
    payErr: 'Die Zahlung hat nicht geklappt. Bitte versuche es noch einmal.', badAmount: 'Bitte einen ganzen Betrag zwischen ' + MIN + ' und ' + MAX + ' € eingeben.',
    steps: ['Gutschein und Angaben wählen, bequem mit PayPal bezahlen', 'Du bekommst den Gutschein sofort als PDF per E-Mail', 'Ausdrucken oder weiterleiten, Lisa vereinbart den Termin mit der beschenkten Person'],
    note: 'Die Early-Bird-Preise gelten für Bestellungen bis einschließlich 10. Dezember 2026. Bezahlung über PayPal, Versand automatisch per E-Mail.', noteAfter: 'Bezahlung über PayPal, Versand automatisch per E-Mail.'
  } : {
    buy: 'Buy voucher', title: 'Order a voucher', amount: 'Amount in € (' + MIN + ' to ' + MAX + ')',
    name: 'Your name', email: 'Your email address', hint: 'The voucher arrives as a PDF at this address.',
    forWho: 'For (name of the recipient, optional)', msg: 'Personal message (optional)',
    consent: 'I have read the <a href="voucher-terms.html" target="_blank" rel="noopener">voucher terms</a> including the right of withdrawal and the <a href="datenschutz-en.html#gutschein" target="_blank" rel="noopener">privacy policy</a>.',
    instead: 'instead of', close: 'Close', pay: 'Checking your payment ...',
    ok: 'Thank you! Your voucher is on its way.', okText: 'It arrives as a PDF by email within a few minutes. Check your spam folder if needed.',
    errTitle: 'Payment received, delivery pending', errText: 'Your payment reached PayPal, but the voucher could not be sent automatically. Lisa will contact you. You can also write to her, please quote this order ID:',
    payErr: 'The payment did not go through. Please try again.', badAmount: 'Please enter a whole amount between ' + MIN + ' and ' + MAX + ' €.',
    steps: ['Choose your voucher and details, pay conveniently with PayPal', 'You receive the voucher as a PDF by email right away', 'Print or forward it, and Lisa arranges the date with the recipient'],
    note: 'Early bird prices apply to orders up to and including 10 December 2026. Payment via PayPal, delivery automatically by email.', noteAfter: 'Payment via PayPal, delivery automatically by email.'
  };

  var today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
  var early = today <= EB_END;
  var eur = function (n) { return de ? n + ' €' : '€' + n; };
  var priceOf = function (t) { var p = P[t]; return p.price === null ? null : (early ? p.eb : p.price); };

  // ---- styles ----
  var css = document.createElement('style');
  css.textContent =
    'dialog.vd{border:0;border-radius:24px;padding:0;max-width:min(520px,94vw);width:100%;background:#FFFDE8;color:#26235E;box-shadow:0 40px 90px -30px rgba(38,35,94,.6)}' +
    'dialog.vd::backdrop{background:rgba(38,35,94,.55)}' +
    '.vd-in{padding:clamp(1.4rem,4vw,2rem);max-height:90vh;overflow:auto}' +
    '.vd h3{font-family:"Spectral",Georgia,serif;font-weight:400;font-size:1.7rem;margin:0 0 .2rem;color:#26235E}' +
    '.vd-sub{margin:0 0 1.1rem;color:#3E3A8C;font-size:1rem}' +
    '.vd-sub s{opacity:.6;margin-left:.4rem}' +
    '.vd label{display:block;font-size:.7rem;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:#4A47A0;margin:.9rem 0 .3rem}' +
    '.vd input[type=text],.vd input[type=email],.vd input[type=number],.vd textarea{width:100%;box-sizing:border-box;font:inherit;font-size:1rem;color:#26235E;background:#fff;border:1px solid rgba(62,28,150,.4);border-radius:14px;padding:.75rem 1rem;outline:none}' +
    '.vd input:focus,.vd textarea:focus{border-color:#5752B5;box-shadow:0 0 0 4px rgba(87,82,181,.18)}' +
    '.vd textarea{min-height:5.2rem;resize:vertical}' +
    '.vd small{display:block;margin-top:.3rem;font-size:.8rem;color:#5b58a3}' +
    '.vd .vd-consent{display:flex;gap:.6rem;align-items:flex-start;margin:1.1rem 0 1rem;font-size:.85rem;line-height:1.5;color:#3E3A8C;text-transform:none;letter-spacing:0;font-weight:400}' +
    '.vd .vd-consent input{margin-top:.25rem;flex:none}' +
    '.vd .vd-consent a{color:#5752B5;text-decoration:underline}' +
    '.vd-x{position:absolute;right:.8rem;top:.6rem;background:none;border:0;font-size:1.8rem;line-height:1;color:#4A47A0;cursor:pointer;padding:.3rem .6rem}' +
    '.vd-err{color:#7a1f1f;background:#fff1f1;border:1px solid #e3a3a3;border-radius:12px;padding:.7rem 1rem;font-size:.9rem;margin:.6rem 0 0;display:none}' +
    '.vd-err.show{display:block}' +
    '.vd-state{text-align:center;padding:1.2rem 0 .4rem}' +
    '.vd-state p{color:#3E3A8C;line-height:1.55}' +
    '.vd-busy{display:none;text-align:center;padding:1.5rem 0;color:#3E3A8C}';
  document.head.appendChild(css);

  // ---- dialog ----
  var dlg = document.createElement('dialog');
  dlg.className = 'vd';
  dlg.innerHTML = '<div class="vd-in" style="position:relative"><button type="button" class="vd-x" aria-label="' + L.close + '">&times;</button><div id="vd-main"></div></div>';
  document.body.appendChild(dlg);
  var main = dlg.querySelector('#vd-main');
  dlg.querySelector('.vd-x').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  var current = null, sdkPromise = null;

  function loadSdk() {
    if (window.paypal) return Promise.resolve();
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = 'https://www.paypal.com/sdk/js?client-id=' + encodeURIComponent(C.paypalClientId) + '&currency=EUR&intent=capture&components=buttons&locale=' + (de ? 'de_DE' : 'en_DE');
      s.onload = res; s.onerror = function () { sdkPromise = null; rej(new Error('paypal sdk')); };
      document.head.appendChild(s);
    });
    return sdkPromise;
  }

  function open(type) {
    current = type;
    var p = P[type], fixed = priceOf(type);
    var priceLine = fixed === null ? '' : eur(fixed) + (early ? '<s>' + L.instead + ' ' + eur(p.price) + '</s>' : '');
    main.innerHTML =
      '<h3>' + L.title + '</h3><p class="vd-sub"><b>' + (de ? p.de : p.en) + '</b>' + (priceLine ? ' · ' + priceLine : '') + '</p>' +
      '<form id="vd-form" novalidate>' +
      (fixed === null ? '<label for="vd-amt">' + L.amount + '</label><input id="vd-amt" type="number" min="' + MIN + '" max="' + MAX + '" step="1" inputmode="numeric" required>' : '') +
      '<label for="vd-name">' + L.name + '</label><input id="vd-name" type="text" maxlength="80" autocomplete="name" required>' +
      '<label for="vd-mail">' + L.email + '</label><input id="vd-mail" type="email" maxlength="120" autocomplete="email" required><small>' + L.hint + '</small>' +
      '<label for="vd-for">' + L.forWho + '</label><input id="vd-for" type="text" maxlength="80">' +
      '<label for="vd-msg">' + L.msg + '</label><textarea id="vd-msg" maxlength="300"></textarea>' +
      '<label class="vd-consent"><input id="vd-ok" type="checkbox" required><span>' + L.consent + '</span></label>' +
      '</form><p class="vd-err" id="vd-err" role="alert"></p><div id="vd-pp"></div><div class="vd-busy" id="vd-busy">' + L.pay + '</div>';
    if (!dlg.open) dlg.showModal();
    loadSdk().then(renderButtons).catch(function () { showErr(L.payErr); });
  }

  function showErr(t) { var e = document.getElementById('vd-err'); if (e) { e.textContent = t; e.className = 'vd-err show'; } }

  function values() {
    var f = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
    var amt = current === 'wert' ? Number(f('vd-amt')) : priceOf(current);
    return { amount: amt, buyerName: f('vd-name'), buyerEmail: f('vd-mail'), recipient: f('vd-for'), message: f('vd-msg') };
  }

  function valid() {
    var form = document.getElementById('vd-form'), v = values();
    if (current === 'wert' && !(v.amount >= MIN && v.amount <= MAX && Math.round(v.amount) === v.amount)) {
      form.reportValidity(); showErr(L.badAmount); return false;
    }
    if (!form.checkValidity()) { form.reportValidity(); return false; }
    var e = document.getElementById('vd-err'); e.className = 'vd-err';
    return true;
  }

  function renderButtons() {
    var host = document.getElementById('vd-pp');
    if (!host || !window.paypal) return;
    host.innerHTML = '';
    window.paypal.Buttons({
      style: { layout: 'vertical', shape: 'pill', label: 'pay' },
      onClick: function (d, a) { return valid() ? a.resolve() : a.reject(); },
      createOrder: function (d, a) {
        var v = values(), p = P[current];
        return a.order.create({ purchase_units: [{
          description: 'Golden Chi Gutschein: ' + p.de, custom_id: current,
          amount: { currency_code: 'EUR', value: v.amount.toFixed(2) } }] });
      },
      onApprove: function (d, a) {
        var v = values();
        document.getElementById('vd-form').style.display = 'none';
        host.style.display = 'none';
        document.getElementById('vd-busy').style.display = 'block';
        return a.order.capture().then(function (order) {
          var body = JSON.stringify({ type: current, lang: de ? 'de' : 'en', orderId: order.id,
            buyerName: v.buyerName, buyerEmail: v.buyerEmail, recipient: v.recipient, message: v.message });
          return fetch(C.scriptUrl, { method: 'POST', body: body })
            .then(function (r) { return r.json(); })
            .then(function (j) { if (!j.ok) throw new Error(j.error); finish(true, order.id); })
            .catch(function () { finish(false, order.id); });
        }).catch(function () {
          document.getElementById('vd-busy').style.display = 'none';
          document.getElementById('vd-form').style.display = '';
          host.style.display = '';
          showErr(L.payErr);
        });
      },
      onError: function () { showErr(L.payErr); }
    }).render(host);
  }

  function finish(ok, orderId) {
    main.innerHTML = ok
      ? '<div class="vd-state"><h3>' + L.ok + '</h3><p>' + L.okText + '</p></div>'
      : '<div class="vd-state"><h3>' + L.errTitle + '</h3><p>' + L.errText + '<br><b>' + orderId + '</b><br><a href="mailto:' + MAIL + '?subject=Gutschein%20' + orderId + '">' + MAIL + '</a></p></div>';
  }

  // ---- wire the page ----
  document.querySelectorAll('a[data-voucher]').forEach(function (a) {
    var t = a.getAttribute('data-voucher');
    a.addEventListener('click', function (e) { e.preventDefault(); open(t); });
    var arrow = a.querySelector('.arrow');
    a.textContent = L.buy + ' ';
    if (arrow) a.appendChild(arrow);
  });
  var items = document.querySelectorAll('.g-steps ol li');
  if (items.length === 3) {
    for (var i = 0; i < 3; i++) items[i].lastChild.textContent = L.steps[i];
  }
  var ebOnly = document.querySelector('.g-note .eb-only'), ebAfter = document.querySelector('.g-note .eb-after');
  if (ebOnly) ebOnly.textContent = L.note;
  if (ebAfter) ebAfter.textContent = L.noteAfter;
})();

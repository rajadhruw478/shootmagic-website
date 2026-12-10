(function () {
  "use strict";

  var WORKER_BASE = "https://shootmagic-motionbook-admin.shootmagic2025.workers.dev";
  var PLANS = [
    { id: "am-solo", name: "Album Maxx Solo", pcs: 1, durationLabel: "1 Year", durationDays: 365, priceInr: 3499 },
    { id: "am-solo-plus", name: "Album Maxx Solo Plus", pcs: 1, durationLabel: "2 Years", durationDays: 730, priceInr: 5499 },
    { id: "am-studio", name: "Album Maxx Studio", pcs: 2, durationLabel: "1 Year", durationDays: 365, priceInr: 5999 },
    { id: "am-studio-plus", name: "Album Maxx Studio Plus", pcs: 2, durationLabel: "2 Years", durationDays: 730, priceInr: 9999 }
  ];

  var razorpayConfig = { loaded: false, enabled: false, keyId: "" };
  var rzpScriptPromise = null;
  var activeDialog = null;

  function getPlan(planId) {
    for (var i = 0; i < PLANS.length; i++) {
      if (PLANS[i].id === planId) return PLANS[i];
    }
    return PLANS[0];
  }

  function loadRazorpayScript() {
    if (window.Razorpay) return Promise.resolve();
    if (rzpScriptPromise) return rzpScriptPromise;
    rzpScriptPromise = new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = function () {
        if (window.Razorpay) resolve();
        else reject(new Error("Razorpay checkout unavailable."));
      };
      script.onerror = function () {
        rzpScriptPromise = null;
        reject(new Error("Unable to load Razorpay Checkout. Check internet or use WhatsApp / UPI backup."));
      };
      document.head.appendChild(script);
    });
    return rzpScriptPromise;
  }

  function fetchConfig() {
    if (razorpayConfig.loaded) return Promise.resolve(razorpayConfig);
    return fetch(WORKER_BASE + "/public/album-maxx/config")
      .then(function (res) { return res.json(); })
      .then(function (data) {
        razorpayConfig = {
          loaded: true,
          enabled: Boolean(data && data.enabled && data.keyId),
          keyId: (data && data.keyId) || ""
        };
        return razorpayConfig;
      })
      .catch(function () {
        razorpayConfig = { loaded: true, enabled: false, keyId: "" };
        return razorpayConfig;
      });
  }

  function ensureDialog() {
    if (activeDialog) return activeDialog;

    var dlg = document.createElement("dialog");
    dlg.id = "am-checkout-dialog";
    dlg.className = "am-checkout-dialog";
    dlg.setAttribute("aria-label", "Buy Shootmagic Album Maxx 2027");

    var optionsHtml = PLANS.map(function (p) {
      return '<option value="' + p.id + '">' + p.name + ' (' + p.pcs + ' PC · ' + p.durationLabel + ') — ₹' + p.priceInr.toLocaleString("en-IN") + '</option>';
    }).join("");

    dlg.innerHTML =
      '<div class="am-checkout-shell">' +
        '<div class="am-checkout-head">' +
          '<div>' +
            '<span class="eyebrow">NO LOGIN REQUIRED · INSTANT ORDER</span>' +
            '<h3>Buy Shootmagic Album Maxx 2027</h3>' +
          '</div>' +
          '<button type="button" class="am-checkout-close" aria-label="Close checkout"><i class="bi bi-x-lg"></i></button>' +
        '</div>' +
        '<div class="am-checkout-body" id="am-checkout-form-view">' +
          '<form id="am-checkout-form" class="am-checkout-form">' +
            '<label class="am-field">' +
              '<span>Choose Package *</span>' +
              '<select name="planId" id="am-plan-select">' + optionsHtml + '</select>' +
            '</label>' +
            '<div class="am-field-grid">' +
              '<label class="am-field"><span>Your Name *</span><input name="customerName" required maxlength="120" placeholder="e.g. Rahul Verma"></label>' +
              '<label class="am-field"><span>Studio / Shop Name</span><input name="studioName" maxlength="140" placeholder="e.g. Royal Wedding Studio"></label>' +
              '<label class="am-field"><span>Mobile / WhatsApp *</span><input name="phone" type="tel" required maxlength="25" placeholder="10-digit WhatsApp number"></label>' +
              '<label class="am-field"><span>Email Address *</span><input name="email" type="email" required maxlength="180" placeholder="studio@example.com"></label>' +
              '<label class="am-field"><span>City / State</span><input name="city" maxlength="100" placeholder="e.g. Raipur, C.G."></label>' +
              '<label class="am-field"><span>PC Request Code (Optional)</span><input name="machineId" maxlength="140" placeholder="If already installed"></label>' +
            '</div>' +
            '<div id="am-manual-utr-wrap" class="am-manual-utr" hidden>' +
              '<label class="am-field"><span>UPI UTR / Transaction Ref (Optional if paying on WhatsApp)</span><input name="utrNumber" maxlength="100" placeholder="e.g. 432198765432"></label>' +
            '</div>' +
            '<div id="am-checkout-error" class="am-checkout-error" role="alert" hidden></div>' +
            '<div class="am-checkout-summary">' +
              '<div><small>Payable Amount</small><strong id="am-price-display">₹3,499</strong></div>' +
              '<span id="am-plan-spec-display">1 PC · 1 Year License · 150 GB+ Packs</span>' +
            '</div>' +
            '<div class="am-checkout-actions">' +
              '<button type="submit" class="button primary" id="am-pay-razorpay-btn"><i class="bi bi-shield-check"></i> <span id="am-pay-btn-label">Pay ₹3,499 Online (Razorpay)</span></button>' +
              '<button type="button" class="button outline" id="am-submit-whatsapp-btn"><i class="bi bi-whatsapp"></i> Submit &amp; Pay on WhatsApp / UPI</button>' +
            '</div>' +
            '<p class="am-checkout-note"><i class="bi bi-lock-fill"></i> Customer details save directly to Shootmagic Admin for fast License Key generation &amp; GST invoice.</p>' +
          '</form>' +
        '</div>' +
        '<div class="am-checkout-body" id="am-checkout-success-view" hidden></div>' +
      '</div>';

    document.body.appendChild(dlg);
    activeDialog = dlg;

    dlg.querySelector(".am-checkout-close").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) dlg.close();
    });

    var planSelect = dlg.querySelector("#am-plan-select");
    function syncPlanDisplay() {
      var plan = getPlan(planSelect.value);
      dlg.querySelector("#am-price-display").textContent = "₹" + plan.priceInr.toLocaleString("en-IN");
      dlg.querySelector("#am-plan-spec-display").textContent = plan.pcs + " PC" + (plan.pcs > 1 ? "s" : "") + " · " + plan.durationLabel + " · 150 GB+ Packs";
      var btnLabel = dlg.querySelector("#am-pay-btn-label");
      if (razorpayConfig.loaded && !razorpayConfig.enabled) {
        btnLabel.textContent = "Razorpay Key Pending — Use WhatsApp / UPI";
        dlg.querySelector("#am-pay-razorpay-btn").disabled = true;
        dlg.querySelector("#am-manual-utr-wrap").hidden = false;
      } else {
        btnLabel.textContent = "Pay ₹" + plan.priceInr.toLocaleString("en-IN") + " Online (Razorpay)";
        dlg.querySelector("#am-pay-razorpay-btn").disabled = false;
        dlg.querySelector("#am-manual-utr-wrap").hidden = true;
      }
    }
    planSelect.addEventListener("change", syncPlanDisplay);

    function showError(msg) {
      var box = dlg.querySelector("#am-checkout-error");
      if (!msg) { box.hidden = true; box.textContent = ""; return; }
      box.textContent = msg;
      box.hidden = false;
    }

    function readFormValues() {
      var form = dlg.querySelector("#am-checkout-form");
      var fd = new FormData(form);
      return {
        planId: String(fd.get("planId") || "am-solo"),
        customerName: String(fd.get("customerName") || "").trim(),
        studioName: String(fd.get("studioName") || "").trim(),
        phone: String(fd.get("phone") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        city: String(fd.get("city") || "").trim(),
        machineId: String(fd.get("machineId") || "").trim(),
        utrNumber: String(fd.get("utrNumber") || "").trim()
      };
    }

    function showSuccess(details) {
      var formView = dlg.querySelector("#am-checkout-form-view");
      var successView = dlg.querySelector("#am-checkout-success-view");
      var waNum = (window.SHOOTMAGIC_CONFIG && window.SHOOTMAGIC_CONFIG.whatsappNumber) || "919406431478";
      var waMsg = "Hello Shootmagic Team, I ordered " + details.planName + " (₹" + details.priceInr.toLocaleString("en-IN") + ").\nName: " + details.customerName + "\nStudio: " + (details.studioName || details.customerName) + "\nPhone: " + details.phone + "\nEmail: " + details.email + (details.city ? "\nCity: " + details.city : "") + (details.paymentId ? "\nPayment ID: " + details.paymentId : (details.utrNumber ? "\nUTR Ref: " + details.utrNumber : "")) + (details.machineId ? "\nPC Request Code: " + details.machineId : "") + "\nPlease share installer & license key.";
      var waHref = "https://wa.me/" + waNum + "?text=" + encodeURIComponent(waMsg);

      successView.innerHTML =
        '<div class="am-success-card">' +
          '<div class="am-success-icon"><i class="bi bi-check-circle-fill"></i></div>' +
          '<h4>' + (details.paidOnline ? "Payment Verified & Order Saved!" : "Order Submitted Successfully!") + '</h4>' +
          '<p>' + (details.paidOnline ? "Thank you! Your order and GST invoice are recorded with Shootmagic Support. Download the installer below and send your PC Request Code on WhatsApp for your license key." : "Your customer details have been saved to Shootmagic Support. Click below to complete payment & receive your license key on WhatsApp.") + '</p>' +
          '<div class="am-success-meta">' +
            '<div><span>Package</span><strong>' + details.planName + ' (₹' + details.priceInr.toLocaleString("en-IN") + ')</strong></div>' +
            (details.invoiceNumber ? '<div><span>Invoice #</span><strong>' + details.invoiceNumber + '</strong></div>' : '') +
            (details.paymentId ? '<div><span>Payment ID</span><strong>' + details.paymentId + '</strong></div>' : '') +
            '<div><span>Valid Until</span><strong>' + (details.expiresAt || "1 Year") + '</strong></div>' +
          '</div>' +
          '<div class="am-checkout-actions">' +
            '<a class="button primary" href="' + waHref + '" target="_blank" rel="noopener noreferrer"><i class="bi bi-whatsapp"></i> Get License Key on WhatsApp</a>' +
            '<a class="button outline" href="downloads.html"><i class="bi bi-download"></i> Download Installer</a>' +
          '</div>' +
        '</div>';

      formView.hidden = true;
      successView.hidden = false;
    }

    dlg.querySelector("#am-checkout-form").addEventListener("submit", function (e) {
      e.preventDefault();
      showError("");
      var payload = readFormValues();
      var plan = getPlan(payload.planId);
      var payBtn = dlg.querySelector("#am-pay-razorpay-btn");
      payBtn.disabled = true;
      dlg.querySelector("#am-pay-btn-label").textContent = "Creating Order…";

      Promise.all([
        loadRazorpayScript(),
        fetch(WORKER_BASE + "/public/album-maxx/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }).then(function (r) {
          return r.json().then(function (body) {
            if (!r.ok) throw new Error((body && body.error) || "Unable to create order.");
            return body;
          });
        })
      ]).then(function (results) {
        var order = results[1];
        var rzp = new window.Razorpay({
          key: order.keyId,
          amount: order.amountPaise,
          currency: order.currency || "INR",
          name: "Shootmagic",
          description: plan.name + " (" + plan.pcs + " PC · " + plan.durationLabel + ")",
          order_id: order.orderId,
          prefill: order.prefill || {},
          theme: { color: "#ffd43b" },
          modal: {
            ondismiss: function () { syncPlanDisplay(); }
          },
          handler: function (rzpResp) {
            dlg.querySelector("#am-pay-btn-label").textContent = "Verifying Payment…";
            fetch(WORKER_BASE + "/public/album-maxx/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: rzpResp.razorpay_order_id || order.orderId,
                razorpay_payment_id: rzpResp.razorpay_payment_id || "",
                razorpay_signature: rzpResp.razorpay_signature || ""
              })
            }).then(function (vr) {
              return vr.json().then(function (vBody) {
                if (!vr.ok) throw new Error((vBody && vBody.error) || "Payment verification failed.");
                showSuccess({
                  paidOnline: true,
                  planName: plan.name,
                  priceInr: plan.priceInr,
                  customerName: payload.customerName,
                  studioName: payload.studioName,
                  phone: payload.phone,
                  email: payload.email,
                  city: payload.city,
                  machineId: payload.machineId,
                  paymentId: vBody.paymentId || rzpResp.razorpay_payment_id,
                  invoiceNumber: vBody.invoiceNumber || "",
                  expiresAt: vBody.expiresAt || ""
                });
              });
            }).catch(function (err) {
              showError(err.message || "Payment verification failed.");
              syncPlanDisplay();
            });
          }
        });
        rzp.on && rzp.on("payment.failed", function (resp) {
          var errMsg = (resp && resp.error && (resp.error.description || resp.error.reason)) || "Payment failed. Try again or use WhatsApp.";
          showError(errMsg);
          syncPlanDisplay();
        });
        rzp.open();
      }).catch(function (err) {
        showError(err.message || "Unable to open Razorpay Checkout.");
        syncPlanDisplay();
      });
    });

    dlg.querySelector("#am-submit-whatsapp-btn").addEventListener("click", function () {
      var form = dlg.querySelector("#am-checkout-form");
      if (!form.reportValidity()) return;
      showError("");
      var payload = readFormValues();
      var plan = getPlan(payload.planId);
      var btn = dlg.querySelector("#am-submit-whatsapp-btn");
      btn.disabled = true;

      fetch(WORKER_BASE + "/public/album-maxx/manual-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (res) {
        return res.json().then(function (body) {
          if (!res.ok) throw new Error((body && body.error) || "Unable to save order.");
          showSuccess({
            paidOnline: false,
            planName: plan.name,
            priceInr: plan.priceInr,
            customerName: payload.customerName,
            studioName: payload.studioName,
            phone: payload.phone,
            email: payload.email,
            city: payload.city,
            machineId: payload.machineId,
            utrNumber: payload.utrNumber,
            expiresAt: (body && body.expiresAt) || ""
          });
        });
      }).catch(function (err) {
        showError(err.message || "Unable to submit order.");
      }).finally(function () {
        btn.disabled = false;
      });
    });

    dlg._syncPlan = syncPlanDisplay;
    return dlg;
  }

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-am-buy]");
    if (!trigger) return;
    event.preventDefault();
    var planId = trigger.getAttribute("data-am-buy") || "am-solo";
    var dlg = ensureDialog();
    dlg.querySelector("#am-checkout-form-view").hidden = false;
    dlg.querySelector("#am-checkout-success-view").hidden = true;
    dlg.querySelector("#am-checkout-error").hidden = true;
    dlg.querySelector("#am-plan-select").value = planId;
    dlg._syncPlan();
    if (!dlg.open) dlg.showModal();
    fetchConfig().then(function () {
      dlg._syncPlan();
    });
  });
})();

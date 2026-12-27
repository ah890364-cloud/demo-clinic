/* عيادة بسمة — سكربت الصفحة */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- الهيدر والقائمة ---------- */
  var header = document.getElementById("siteHeader");
  var menuBtn = document.getElementById("menuBtn");
  var nav = document.getElementById("nav");

  function setHeaderHeight() {
    if (header) {
      document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
    }
  }

  function closeMenu() {
    if (!nav) return;
    nav.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "فتح القائمة");
    document.body.classList.remove("is-locked");
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
      document.body.classList.toggle("is-locked", open);
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  setHeaderHeight();
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", setHeaderHeight);

  /* ---------- ظهور العناصر عند التمرير ---------- */
  var revealItems = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- عدّاد الأرقام ---------- */
  var counters = document.querySelectorAll("[data-count]");

  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduceMotion) {
      el.textContent = target.toLocaleString("en-US") + suffix;
      return;
    }
    var start = null;
    var duration = 1400;
    function step(now) {
      if (!start) start = now;
      var p = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-US") + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach(function (el) { counterObserver.observe(el); });
  }

  /* ---------- تمييز رابط القسم الحالي ---------- */
  var sections = document.querySelectorAll("main section[id]");
  var navLinks = document.querySelectorAll(".nav a[href^='#']");
  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === "#" + entry.target.id
            );
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- السنة في الفوتر ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- نموذج الحجز ---------- */
  var form = document.getElementById("bookingForm");
  var success = document.getElementById("bookingSuccess");
  var successPhone = document.getElementById("successPhone");
  var successSummary = document.getElementById("successSummary");
  var waSend = document.getElementById("waSend");
  var bookAgain = document.getElementById("bookAgain");
  var CLINIC_WA = "201000000000";

  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  /* أيام الحجز: من بكرة لمدة 21 يوم، والجمعة العيادة مقفولة */
  var dateSelect = document.getElementById("date");
  if (dateSelect) {
    var days = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    var months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    var added = 0;
    for (var i = 1; added < 21 && i <= 40; i++) {
      var d = new Date();
      d.setHours(12, 0, 0, 0);
      d.setDate(d.getDate() + i);
      if (d.getDay() === 5) continue; // الجمعة
      var iso = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
      var opt = document.createElement("option");
      opt.value = iso;
      opt.textContent = days[d.getDay()] + " " + d.getDate() + " " + months[d.getMonth()];
      dateSelect.appendChild(opt);
      added++;
    }
  }

  /* مواعيد الكشف: من 10 ص لـ 8 م كل نص ساعة */
  var timeSelect = document.getElementById("time");
  if (timeSelect) {
    for (var h = 10; h <= 20; h++) {
      for (var m = 0; m < 60; m += 30) {
        if (h === 20 && m === 30) continue;
        var hour12 = h % 12 === 0 ? 12 : h % 12;
        var tOpt = document.createElement("option");
        tOpt.value = pad(h) + ":" + pad(m);
        tOpt.textContent = hour12 + ":" + pad(m) + " " + (h < 12 ? "ص" : "م");
        timeSelect.appendChild(tOpt);
      }
    }
  }

  function setError(field, message) {
    if (!field) return;
    var wrap = field.closest(".field");
    if (!wrap) return;
    var box = wrap.querySelector(".field__error");
    if (message) {
      wrap.classList.add("has-error");
      if (box) box.textContent = message;
      field.setAttribute("aria-invalid", "true");
    } else {
      wrap.classList.remove("has-error");
      if (box) box.textContent = "";
      field.removeAttribute("aria-invalid");
    }
  }

  function validate() {
    var ok = true;
    var name = form.name;
    var phone = form.phone;
    var specialty = form.specialty;
    var date = form.date;
    var time = form.time;

    if (!name.value.trim() || name.value.trim().length < 3) {
      setError(name, "اكتب الاسم بالكامل (3 حروف على الأقل).");
      ok = false;
    } else setError(name, "");

    var digits = phone.value.replace(/[^\d]/g, "").replace(/^20/, "0");
    if (!/^01[0125]\d{8}$/.test(digits)) {
      setError(phone, "رقم الموبايل لازم يبقى 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.");
      ok = false;
    } else setError(phone, "");

    if (!specialty.value) {
      setError(specialty, "اختار التخصص المطلوب.");
      ok = false;
    } else setError(specialty, "");

    if (!date.value) {
      setError(date, "اختار اليوم اللي يناسبك.");
      ok = false;
    } else if (date.value < todayISO()) {
      setError(date, "الميعاد لازم يبقى من النهاردة ورايح.");
      ok = false;
    } else setError(date, "");

    if (!time.value) {
      setError(time, "اختار الساعة اللي تناسبك.");
      ok = false;
    } else setError(time, "");

    return ok;
  }

  if (form) {
    ["input", "change"].forEach(function (evt) {
      form.addEventListener(evt, function (e) {
        if (e.target.closest(".field")) {
          var wrap = e.target.closest(".field");
          if (wrap.classList.contains("has-error")) setError(e.target, "");
        }
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) {
        var firstError = form.querySelector(".has-error input, .has-error select");
        if (firstError) firstError.focus({ preventScroll: false });
        return;
      }

      var name = form.name.value.trim();
      var digits = form.phone.value.replace(/[^\d]/g, "").replace(/^20/, "0");
      var specialty = form.specialty.value;
      var dateText = form.date.options[form.date.selectedIndex].text;
      var timeText = form.time.options[form.time.selectedIndex].text;
      var notes = form.notes.value.trim();

      if (successPhone) successPhone.textContent = digits;
      if (successSummary) {
        successSummary.innerHTML = "";
        var rows = [
          ["الاسم", name],
          ["الموبايل", digits],
          ["التخصص", specialty],
          ["اليوم", dateText],
          ["الميعاد", timeText]
        ];
        if (notes) rows.push(["ملاحظات", notes]);
        rows.forEach(function (row) {
          var li = document.createElement("li");
          var label = document.createElement("span");
          var value = document.createElement("b");
          label.textContent = row[0];
          value.textContent = row[1];
          li.appendChild(label);
          li.appendChild(value);
          successSummary.appendChild(li);
        });
      }

      var message = "مرحبًا، عايز أحجز كشف في عيادة بسمة.\n"
        + "الاسم: " + name + "\n"
        + "الموبايل: " + digits + "\n"
        + "التخصص: " + specialty + "\n"
        + "اليوم: " + dateText + "\n"
        + "الميعاد: " + timeText
        + (notes ? "\nملاحظات: " + notes : "");

      var url = "https://wa.me/" + CLINIC_WA + "?text=" + encodeURIComponent(message);
      if (waSend) waSend.href = url;

      form.hidden = true;
      success.hidden = false;
      success.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });

      /* فتح واتساب فورًا برسالة الحجز جاهزة */
      try { window.open(url, "_blank"); } catch (err) {}
    });
  }

  if (bookAgain) {
    bookAgain.addEventListener("click", function () {
      success.hidden = true;
      form.hidden = false;
      form.reset();
      form.querySelectorAll(".field").forEach(function (f) { f.classList.remove("has-error"); });
      form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      form.name.focus();
    });
  }
})();

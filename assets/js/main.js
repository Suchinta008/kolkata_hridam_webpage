/**
 * Kolkata Hridam (কলকাতা হৃদম)
 * Official NGO Portal JavaScript
 * Features: Bilingual switcher (EN/BN), Donation Impact Calculator,
 * Dynamic UPI QR, Copy Clipboard, Gallery Filters, Volunteer Modal, Animated Counters.
 */

document.addEventListener('DOMContentLoaded', () => {
  initLanguage();
  initNavbarScroll();
  initStatCounters();
  initDonationCalculator();
  initGalleryFilter();
  initProjectFilter();
  initForms();
  initBackToTop();
  initAOS();
});

/* ==========================================================================
   1. Bilingual Language Switcher (EN / BN)
   ========================================================================== */
const translations = {
  en: {
    langBtn: "বাংলা",
    badgeActive: "EN",
    donateBtn: "Donate Now",
    volunteerBtn: "Join as Volunteer"
  },
  bn: {
    langBtn: "English",
    badgeActive: "বাং",
    donateBtn: "দান করুন",
    volunteerBtn: "স্বেচ্ছাসেবক হন"
  }
};

function initLanguage() {
  const savedLang = localStorage.getItem('hridam_lang') || 'en';
  applyLanguage(savedLang);

  const langBtn = document.getElementById('langSwitcherBtn');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      const currentLang = document.documentElement.getAttribute('lang') || 'en';
      const newLang = currentLang === 'en' ? 'bn' : 'en';
      applyLanguage(newLang);
    });
  }
}

function applyLanguage(lang) {
  document.documentElement.setAttribute('lang', lang);
  localStorage.setItem('hridam_lang', lang);

  // Update all elements with data-en and data-bn
  const translatableElements = document.querySelectorAll('[data-en][data-bn]');
  translatableElements.forEach(el => {
    const text = el.getAttribute(`data-${lang}`);
    if (text) {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = text;
      } else {
        el.innerHTML = text;
      }
    }
  });

  // Update language switcher button label
  const langLabel = document.getElementById('langBtnText');
  const langBadge = document.getElementById('langBtnBadge');
  if (langLabel && langBadge) {
    langLabel.textContent = translations[lang].langBtn;
    langBadge.textContent = translations[lang].badgeActive;
  }

  // Update dynamic donation impact text if present
  if (typeof updateImpactMessage === 'function') {
    updateImpactMessage();
  }
}

/* ==========================================================================
   2. Navbar Scroll Behavior
   ========================================================================== */
function initNavbarScroll() {
  const navbar = document.querySelector('.main-navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

/* ==========================================================================
   3. Animated Stat Counters
   ========================================================================== */
function initStatCounters() {
  const counters = document.querySelectorAll('.counter-value');
  let activeTimers = [];

  const clearActiveTimers = () => {
    activeTimers.forEach(timer => clearInterval(timer));
    activeTimers = [];
  };

  const runCounters = () => {
    clearActiveTimers();
    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-target'), 10) || 0;
      const duration = 2000;
      const stepTime = 20;
      const steps = duration / stepTime;
      const increment = target / steps;
      let current = 0;

      counter.textContent = '0';
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          counter.textContent = target.toLocaleString('en-IN');
          clearInterval(timer);
        } else {
          counter.textContent = Math.floor(current).toLocaleString('en-IN');
        }
      }, stepTime);
      activeTimers.push(timer);
    });
  };

  let inView = false;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !inView) {
        inView = true;
        runCounters();
      } else if (!entry.isIntersecting && inView) {
        inView = false;
        clearActiveTimers();
      }
    });
  }, { threshold: 0.25 });

  const statsSection = document.getElementById('impact-stats');
  if (statsSection) {
    observer.observe(statsSection);
  }
}

/* ==========================================================================
   4. Interactive Donation & Impact Calculator
   ========================================================================== */
let selectedCause = 'education';
let selectedAmount = 1000;

const impactData = {
  education: {
    100: {
      en: "Provides notebooks, pencils & learning slates for 1 child in our evening study center.",
      bn: "১ জন শিশুর জন্য খাতা, পেন্সিল ও প্রাথমিক শিক্ষা সামগ্রীর ব্যবস্থা করে।"
    },
    200: {
      en: "Supplies a complete school stationery & hygiene kit for 1 underprivileged student.",
      bn: "১ জন সুবিধাবঞ্চিত শিক্ষার্থীর জন্য সম্পূর্ণ শিক্ষা ও স্বাস্থ্যবিধি কিট প্রদান করে।"
    },
    500: {
      en: "Provides school bags, textbooks & stationery kits for 2 children.",
      bn: "২ জন শিশুর জন্য স্কুল ব্যাগ, বই ও শিক্ষা সামগ্রীর ব্যবস্থা করে।"
    },
    1000: {
      en: "Sponsors 1 month of evening coaching, books & nutrition for 2 children.",
      bn: "২ জন শিশুর ১ মাসের সান্ধ্যকালীন টিউশন ও পুষ্টিকর জলখাবার নিশ্চিত করে।"
    }
  },
  health: {
    100: {
      en: "Sponsors blood sugar & blood pressure screening for 1 senior citizen.",
      bn: "১ জন প্রবীণ নাগরিকের রক্তচাপ ও ডায়াবেটিস পরীক্ষা সম্পন্ন করে।"
    },
    200: {
      en: "Covers eye checkup and basic medicines for 1 patient at our rural health camp.",
      bn: "গ্রামীণ স্বাস্থ্য শিবিরে ১ জন রোগীর চক্ষু পরীক্ষা ও প্রাথমিক ওষুধ প্রদান করে।"
    },
    500: {
      en: "Covers general diagnostic screening and spectacles for 2 senior citizens.",
      bn: "২ জন প্রবীণ নাগরিকের স্বাস্থ্য পরীক্ষা ও চশমা বিতরণের ব্যবস্থা করে।"
    },
    1000: {
      en: "Supplies essential prescription medicines & glucose checks to 5 chronic patients.",
      bn: "৫ জন দুস্থ রোগীর জন্য ১ মাসের জরুরি প্রেসক্রিপশন ও ওষুধ সরবরাহ করে।"
    }
  },
  relief: {
    100: {
      en: "Provides warm nutritious mid-day meals for 2 underprivileged children.",
      bn: "২ জন সুবিধাবঞ্চিত শিশুর জন্য পুষ্টিকর খাবারের ব্যবস্থা করে।"
    },
    200: {
      en: "Delivers clean drinking water & ORS hydration kits for 5 rural households.",
      bn: "৫টি গ্রামীণ পরিবারের জন্য বিশুদ্ধ পানীয় জল ও জরুরি স্বাস্থ্য কিট সরবরাহ করে।"
    },
    500: {
      en: "Provides 1 emergency dry-ration grocery kit (rice, dal, oil, soap) to a destitute family.",
      bn: "১টি দুস্থ পরিবারের জন্য ১ সপ্তাহের শুকনো রেশন কিট (চাল, ডাল, তেল, সাবান) প্রদান করে।"
    },
    1000: {
      en: "Supplies warm winter blankets and hygiene essentials for 2 homeless elderly persons.",
      bn: "২ জন অসহায় বয়স্ক মানুষের জন্য শীতের কম্বল ও স্বাস্থ্যবিধি কিট প্রদান করে।"
    }
  }
};

function initDonationCalculator() {
  const causePills = document.querySelectorAll('.donation-cause-pill');
  const amountBtns = document.querySelectorAll('.amount-btn');
  const customInput = document.getElementById('customAmountInput');

  causePills.forEach(pill => {
    pill.addEventListener('click', () => {
      causePills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      selectedCause = pill.getAttribute('data-cause') || 'education';
      updateImpactMessage();
      updateUPIQR();
    });
  });

  amountBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      amountBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedAmount = parseInt(btn.getAttribute('data-amount'), 10) || 1000;
      if (customInput) customInput.value = '';
      updateImpactMessage();
      updateUPIQR();
    });
  });

  if (customInput) {
    customInput.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      if (val && val > 0) {
        amountBtns.forEach(b => b.classList.remove('active'));
        selectedAmount = val;
        updateImpactMessage();
        updateUPIQR();
      } else if (!e.target.value.trim()) {
        window.resetDonationAmount(1000);
      }
    });
  }

  updateImpactMessage();
  updateUPIQR();
}

function updateImpactMessage() {
  const impactMsgEl = document.getElementById('impactOutcomeText');
  if (!impactMsgEl) return;

  const currentLang = document.documentElement.getAttribute('lang') || 'en';
  let message = "";

  const causeData = impactData[selectedCause] || impactData.education;
  if (selectedAmount > 500000) {
    if (currentLang === 'bn') {
      message = `অনলাইন অনুদানের সর্বোচ্চ সীমা ₹৫,০০,০০০। ₹৫ লাখের বেশি অনুদানের জন্য অনুগ্রহ করে সরাসরি আমাদের অফিসে যোগাযোগ করুন।`;
    } else {
      message = `Online donation allowance is up to ₹5,00,000. For contributions above ₹5 Lakhs, please contact our office directly for formal CSR / RTGS processing.`;
    }
  } else if (selectedAmount > 10000) {
    if (currentLang === 'bn') {
      message = `₹${selectedAmount.toLocaleString('en-IN')} অনুদানের জন্য ধন্যবাদ! আপনি সরাসরি নিচের UPI / ব্যাংক ট্রান্সফার দিয়ে অনুদান দিতে পারেন অথবা সম্মানজনক ৮০জি প্রক্রিয়ার জন্য আমাদের সাথে যোগাযোগ করতে পারেন।`;
    } else {
      message = `You may proceed with ₹${selectedAmount.toLocaleString('en-IN')} via UPI / Bank Transfer below (allowed up to ₹5,00,000), or contact us directly so we can assist you with proper respect & 80G paperwork.`;
    }
  } else if (causeData[selectedAmount]) {
    message = causeData[selectedAmount][currentLang];
  } else {
    if (currentLang === 'bn') {
      message = `আপনার ₹${selectedAmount.toLocaleString('en-IN')} অনুদান আমাদের সামগ্রিক সমাজকল্যাণমূলক কার্যক্রমে প্রত্যক্ষ প্রভাব ফেলবে।`;
    } else {
      message = `Your donation of ₹${selectedAmount.toLocaleString('en-IN')} will directly empower community welfare and relief initiatives.`;
    }
  }

  impactMsgEl.textContent = message;
}

function updateUPIQR() {
  const paymentTabs = document.getElementById('paymentTabs');
  const paymentTabContent = document.getElementById('paymentTabContent');
  const highDonationNotice = document.getElementById('highDonationNotice');

  if (selectedAmount > 500000) {
    // Only cap online self-service above ₹5,00,000
    if (paymentTabs) paymentTabs.classList.add('d-none');
    if (paymentTabContent) paymentTabContent.classList.add('d-none');
  } else {
    if (paymentTabs) paymentTabs.classList.remove('d-none');
    if (paymentTabContent) paymentTabContent.classList.remove('d-none');
  }

  if (selectedAmount > 10000) {
    if (highDonationNotice) highDonationNotice.classList.remove('d-none');

    const amtLabel = `₹${selectedAmount.toLocaleString('en-IN')}`;
    const highAmtEl = document.getElementById('highDonationAmount');
    if (highAmtEl) highAmtEl.textContent = amtLabel;

    const waBtn = document.getElementById('highDonationWaBtn');
    if (waBtn) {
      const waText = `Namaskar Kolkata Hridam, I wish to contribute ${amtLabel} towards your social initiatives and would like to coordinate directly for proper acknowledgement and 80G receipt.`;
      waBtn.href = `https://wa.me/919231628955?text=${encodeURIComponent(waText)}`;
    }

    const mailBtn = document.getElementById('highDonationMailBtn');
    if (mailBtn) {
      const subject = `Major Contribution Inquiry (${amtLabel}) - Kolkata Hridam`;
      const body = `Namaskar Team Kolkata Hridam,\n\nI would like to make a contribution of ${amtLabel} and request direct coordination for formal acknowledgement and 80G receipt.\n\nName:\nPhone:\nCity:`;
      mailBtn.href = `mailto:contact@kolkatahridam.org?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  } else {
    if (highDonationNotice) highDonationNotice.classList.add('d-none');
  }

  if (selectedAmount > 500000) {
    return;
  }

  const upiId = "MAB.037135053100049@AXISBANK";
  const upiName = "KOLKATA HRIDAM";
  const mcc = "8299";
  const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(upiName)}&mc=${mcc}&am=${selectedAmount}&cu=INR&tn=Donation%20to%20Kolkata%20Hridam`;

  // Update dynamic QR image using a fast, high-contrast QR generator API
  const qrImg = document.getElementById('upiQrImage');
  if (qrImg) {
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(upiUrl)}`;
  }

  const appPayBtn = document.getElementById('upiAppPayBtn');
  if (appPayBtn) {
    appPayBtn.href = upiUrl;
  }

  const amtDisplay = document.getElementById('qrAmountDisplay');
  if (amtDisplay) {
    amtDisplay.textContent = `₹${selectedAmount.toLocaleString('en-IN')}`;
  }
}

window.resetDonationAmount = function (amount) {
  const customInput = document.getElementById('customAmountInput');
  const amountBtns = document.querySelectorAll('.amount-btn');
  selectedAmount = amount || 1000;
  if (customInput) customInput.value = '';
  amountBtns.forEach(b => {
    const btnAmt = parseInt(b.getAttribute('data-amount'), 10);
    b.classList.toggle('active', btnAmt === selectedAmount);
  });
  updateImpactMessage();
  updateUPIQR();
};

// Global copy helper for UPI and Bank Details
window.copyToClipboard = function (text, successMsg) {
  navigator.clipboard.writeText(text).then(() => {
    showToast(successMsg || "Copied to clipboard!");
  }).catch(() => {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    showToast(successMsg || "Copied to clipboard!");
  });
};

/* ==========================================================================
   5. Photo & Event Gallery Filter, Lightbox Navigation & Modals
   ========================================================================== */
let gallerySlides = [];
let currentGalleryIndex = 0;

function applyGalleryCategoryFilter(filter) {
  const filterBtns = document.querySelectorAll('.gallery-tab-btn');
  const galleryItems = document.querySelectorAll('.gallery-col');
  if (!filterBtns.length && !galleryItems.length) return;

  filterBtns.forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-filter') === filter);
  });

  galleryItems.forEach(item => {
    if (filter === 'all' || item.getAttribute('data-category') === filter) {
      item.style.display = 'block';
    } else {
      item.style.display = 'none';
    }
  });

  // Update dynamic "Visit Gallery" button on landing page if present
  const visitGalleryBtn = document.getElementById('visitGalleryPageBtn');
  if (visitGalleryBtn) {
    visitGalleryBtn.href = filter === 'all'
      ? 'gallery.html'
      : `gallery.html?category=${encodeURIComponent(filter)}`;
  }

  if (typeof refreshScrollAnimations === 'function') {
    refreshScrollAnimations();
  }
}

function initGalleryFilter() {
  const filterBtns = document.querySelectorAll('.gallery-tab-btn');
  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter') || 'all';
      applyGalleryCategoryFilter(filter);
    });
  });

  // Auto-apply category from URL query string (e.g. gallery.html?category=health)
  const params = new URLSearchParams(window.location.search);
  const urlCat = params.get('category');
  if (urlCat) {
    const matchingBtn = document.querySelector(`.gallery-tab-btn[data-filter="${urlCat}"]`);
    if (matchingBtn) {
      applyGalleryCategoryFilter(urlCat);
    }
  }

  // Keyboard navigation for Gallery Lightbox
  document.addEventListener('keydown', (e) => {
    const modalEl = document.getElementById('galleryPreviewModal');
    if (!modalEl || !modalEl.classList.contains('show')) return;
    if (e.key === 'ArrowLeft') window.prevGallerySlide();
    if (e.key === 'ArrowRight') window.nextGallerySlide();
  });
}

function collectVisibleGallerySlides() {
  const cards = Array.from(document.querySelectorAll('.gallery-col'))
    .filter(col => col.style.display !== 'none')
    .map(col => col.querySelector('.gallery-item-card'))
    .filter(Boolean);

  return cards.map(card => ({
    src: card.getAttribute('data-src') || card.querySelector('img')?.src || '',
    title: card.getAttribute('data-title') || card.querySelector('h6')?.textContent || 'Kolkata Hridam',
    desc: card.getAttribute('data-desc') || card.querySelector('small')?.textContent || '',
    category: card.getAttribute('data-badge') || card.querySelector('.badge')?.textContent || ''
  }));
}

function renderGallerySlide(index) {
  if (!gallerySlides.length) return;
  currentGalleryIndex = ((index % gallerySlides.length) + gallerySlides.length) % gallerySlides.length;
  const slide = gallerySlides[currentGalleryIndex];

  const modalImg = document.getElementById('galleryModalImage');
  const modalTitle = document.getElementById('galleryModalTitle');
  const modalDesc = document.getElementById('galleryModalDesc');
  const modalCounter = document.getElementById('galleryModalCounter');
  const modalBadge = document.getElementById('galleryModalBadge');

  if (modalImg) modalImg.src = slide.src;
  if (modalTitle) modalTitle.textContent = slide.title;
  if (modalDesc) modalDesc.textContent = slide.desc;
  if (modalCounter) modalCounter.textContent = `${currentGalleryIndex + 1} / ${gallerySlides.length}`;
  if (modalBadge) {
    modalBadge.textContent = slide.category;
    modalBadge.style.display = slide.category ? 'inline-block' : 'none';
  }
}

window.prevGallerySlide = function () {
  if (!gallerySlides.length) return;
  renderGallerySlide(currentGalleryIndex - 1);
};

window.nextGallerySlide = function () {
  if (!gallerySlides.length) return;
  renderGallerySlide(currentGalleryIndex + 1);
};

window.openGalleryModal = function (imgSrc, title, desc) {
  gallerySlides = collectVisibleGallerySlides();
  let matchedIdx = gallerySlides.findIndex(s => s.src === imgSrc || s.title === title);

  if (matchedIdx === -1) {
    gallerySlides = [{ src: imgSrc, title: title, desc: desc, category: '' }];
    matchedIdx = 0;
  }

  renderGallerySlide(matchedIdx);

  const modalEl = document.getElementById('galleryPreviewModal');
  if (modalEl && window.bootstrap) {
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
  }
};

/* ==========================================================================
   5B. Statutory Documents Registry & Large Certificate Viewer Modal
   ========================================================================== */
const STATUTORY_DOCS = {
  csr1: {
    key: 'csr1',
    src: 'assets/docs/csr1-registration.jpg',
    title: 'MCA Form CSR-1 Registration Approval',
    desc: 'Ministry of Corporate Affairs (ROC Delhi) • Reg. No: CSR00002459 • Approved: 16-04-2021 • SRN: T14434385 • PAN: AACAK9074D',
    authority: 'Ministry of Corporate Affairs (ROC Delhi)',
    regNo: 'CSR00002459',
    issueDate: '16 Apr 2021 (SRN: T14434385)',
    status: 'Verified & Active',
    applicability: 'Authorizes corporate donors to partner with Kolkata Hridam directly for Companies Act Schedule VII CSR programs across Kolkata & Purulia.'
  },
  '80g': {
    key: '80g',
    src: 'assets/docs/80g-approval.jpg',
    title: 'Section 80G(5)(vi) Tax Exemption Order',
    desc: 'Approval No: CIT (EXMPTION), KOLKATA/80G/2018-19/A/10247 • Order No: ITBA/EXM/S/80G/2018-19/1014904822(1) • Date: 28-01-2019 • PAN: AACAK9074D',
    authority: 'Income Tax Department • CIT (Exemptions), Kolkata',
    regNo: 'KOLKATA/80G/2018-19/A/10247',
    issueDate: '28 Jan 2019',
    status: '50% Tax Exemption Active',
    applicability: 'Grants 50% Income Tax deduction benefits to individuals, HUFs, and institutional contributors on eligible donations.'
  },
  '12aa': {
    key: '12aa',
    src: 'assets/docs/12aa-registration.jpg',
    title: 'Section 12AA(1)(b)(i) Registration Order',
    desc: 'Income Tax Dept. (Exemptions), Kolkata • URN: AACAK9074D/10/18-19/S-0270 • Order Date: 09-10-2018 • PAN: AACAK9074D',
    authority: 'Income Tax Department • CIT (Exemptions), Kolkata',
    regNo: 'AACAK9074D/10/18-19/S-0270',
    issueDate: '09 Oct 2018',
    status: 'Charitable Tax-Exempt',
    applicability: 'Confirms non-profit charitable status under the Income Tax Act, 1961 ensuring zero commercial profit distribution.'
  },
  society: {
    key: 'society',
    src: 'assets/docs/wb-society-registration.jpg',
    title: 'Certificate of Registration of Societies (WB Act XXVI of 1961)',
    desc: 'West Bengal Form No. 264 • Reg. No: S/2L/34090 of 2014–2015 • Registered on 20th March 2015 at Kolkata',
    authority: 'Registrar of Firms, Societies & Non-Trading Corp., WB',
    regNo: 'S/2L/34090 of 2014-2015',
    issueDate: '20 Mar 2015 (Estd. 2015)',
    status: 'Registered Society (Form 264)',
    applicability: 'Primary legal incorporation certificate under West Bengal Societies Registration Act, 1961 at Bijoygarh, Kolkata.'
  }
};

let activeCertRegNo = 'CSR00002459';

window.copyActiveCertRegNo = function () {
  if (!activeCertRegNo) return;
  window.copyToClipboard(activeCertRegNo, `Copied ID: ${activeCertRegNo}`);
};

window.openDocByKey = function (key) {
  const doc = STATUTORY_DOCS[key];
  if (!doc) return;
  window.openCertificateModal(doc.src, doc.title, doc.desc, doc);
};

window.openCertificateModal = function (imgSrc, title, desc, meta) {
  const modalImg = document.getElementById('certModalImage');
  const modalTitle = document.getElementById('certModalTitle');
  const modalDesc = document.getElementById('certModalDesc');
  const downloadLink = document.getElementById('certDownloadLink');
  const zoomBtn = document.getElementById('certZoomToggleBtn');
  const viewerStage = document.getElementById('certViewerStage');

  const resolvedMeta = meta || Object.values(STATUTORY_DOCS).find((d) => d.src === imgSrc) || {};

  if (modalImg) {
    modalImg.src = imgSrc;
    modalImg.classList.remove('zoomed');
  }
  if (viewerStage) {
    viewerStage.scrollTop = 0;
    viewerStage.scrollLeft = 0;
  }
  if (zoomBtn) {
    zoomBtn.innerHTML = '<i class="bi bi-zoom-in me-1"></i> Zoom 145%';
  }
  if (modalTitle) modalTitle.textContent = title;
  if (modalDesc) modalDesc.textContent = desc;
  if (downloadLink) downloadLink.href = imgSrc;

  // Populate right-hand verification panel (if present)
  const authorityEl = document.getElementById('certMetaAuthority');
  const regNoEl = document.getElementById('certMetaRegNo');
  const dateEl = document.getElementById('certMetaDate');
  const statusEl = document.getElementById('certMetaStatus');
  const noteEl = document.getElementById('certMetaNote');

  if (authorityEl) authorityEl.textContent = resolvedMeta.authority || 'Government Statutory Authority';
  if (regNoEl) regNoEl.textContent = resolvedMeta.regNo || 'Verified';
  if (dateEl) dateEl.textContent = resolvedMeta.issueDate || 'Active';
  if (statusEl) statusEl.textContent = resolvedMeta.status || 'Verified & Active';
  if (noteEl) noteEl.textContent = resolvedMeta.applicability || desc;
  activeCertRegNo = resolvedMeta.regNo || 'AACAK9074D';

  // Highlight active doc switcher pill
  document.querySelectorAll('.cert-doc-switch-btn').forEach((btn) => {
    btn.classList.toggle('active', resolvedMeta.key && btn.dataset.docKey === resolvedMeta.key);
  });

  const modalEl = document.getElementById('certificatePreviewModal');
  if (modalEl && window.bootstrap) {
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
  }
};

window.toggleCertZoom = function () {
  const modalImg = document.getElementById('certModalImage');
  const zoomBtn = document.getElementById('certZoomToggleBtn');
  if (!modalImg) return;
  const isZoomed = modalImg.classList.toggle('zoomed');
  if (zoomBtn) {
    zoomBtn.innerHTML = isZoomed
      ? '<i class="bi bi-zoom-out me-1"></i> Fit Width'
      : '<i class="bi bi-zoom-in me-1"></i> Zoom 145%';
  }
};

window.printCertificate = function () {
  const modalImg = document.getElementById('certModalImage');
  const modalTitle = document.getElementById('certModalTitle');
  if (!modalImg || !modalImg.src) return;
  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(`
    <!DOCTYPE html>
    <html>
      <head><title>${modalTitle ? modalTitle.textContent : 'Kolkata Hridam Certificate'}</title></head>
      <body style="margin:0;display:flex;justify-content:center;align-items:center;min-height:100vh;background:#fff;">
        <img src="${modalImg.src}" style="max-width:100%;max-height:100vh;object-fit:contain;" onload="window.print();">
      </body>
    </html>
  `);
  win.document.close();
};

/* ==========================================================================
   5C. Projects Catalog, Filters & Project Detail Modal (projects.html)
   ========================================================================== */
const PROJECT_CATALOG = {
  'cloth-distribution': {
    badge: 'CLOTH DISTRIBUTION & WARMTH • SCHEDULE VII (i)',
    badgeClass: 'bg-warning text-dark',
    title: 'Vastra Daan — Cloth & Winter Warmth Distribution',
    location: 'Kolkata Footpaths, Slums & Purulia Villages',
    impact: '4,200+ Families Clothed with New Garments & Thermal Blankets',
    galleryCategory: 'relief',
    galleryLabel: 'Relief & Cloth Drives',
    images: [
      'assets/images/programs/cloth-distribution.jpg',
      'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80'
    ],
    summary: 'When piercing winter nights sweep across Purulia’s plateau villages and Kolkata’s pavements, a soft blanket or fresh pair of clothes offers more than warmth—it restores priceless human dignity. Kolkata Hridam distributes new sarees, dhotis, warm children’s sweaters, and heavy winter blankets directly to neglected elders, struggling mothers, and barefoot children before festivals and cold waves.',
    highlights: [
      'Fresh sarees, dhotis, children’s festive garments, and daily wear distributed year-round with complete respect.',
      'Late-night and early-morning winter blanket outreach covering vulnerable elderly citizens and rural hamlets.',
      'School winter sweaters and uniform cloth assistance for underprivileged first-generation learners.'
    ]
  },
  'child-education': {
    badge: 'EDUCATION • SCHEDULE VII (ii)',
    badgeClass: 'bg-primary',
    title: 'Vidya-Setu — Education & Evening Pathshalas',
    location: 'Bijoygarh (Kolkata) & Purulia Tribal Hamlets',
    impact: '2,500+ First-Generation Students Empowered',
    galleryCategory: 'education',
    galleryLabel: 'Education',
    images: [
      'assets/images/programs/education.jpg',
      'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80'
    ],
    summary: 'Inside humble homes of daily-wage workers and remote farming settlements, young children are often forced to drop out far too early. Through warm Evening Pathshalas and Vidya-Setu study centers, we place bright notebooks, backpacks, caring teachers, and evening nourishment into eager little hands—making sure poverty never extinguishes a child’s dream.',
    highlights: [
      'Free remedial evening coaching in Bengali, English, Mathematics, Science, and foundational literacy.',
      'Annual distribution of school bags, textbooks, notebooks, geometry kits, and examination stationery.',
      'Dedicated youth mentors nurturing confidence, curiosity, and joyful school attendance.'
    ]
  },
  'water-food': {
    badge: 'CLEAN WATER & FOOD • SCHEDULE VII (i)',
    badgeClass: 'bg-info text-dark',
    title: 'Drops of Life — Water Purification & Daily Food Relief',
    location: 'Purulia Drought-Prone Blocks & Kolkata Wards',
    impact: '30+ Clean Water Points & 15,000+ Nutritious Meals Delivered',
    galleryCategory: 'relief',
    galleryLabel: 'Water & Relief',
    images: [
      'assets/images/programs/water-food.jpg',
      'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80'
    ],
    summary: 'No mother should have to walk miles under scorching summer heat to carry unsafe water for her family, and no child or elder should fall asleep hungry. In parched villages of Purulia and urban clusters in Kolkata, we restore tube-wells, install safe water purification stations, and share warm cooked meals and wholesome dry ration kits with love.',
    highlights: [
      'Borewell restoration, community water purifiers, and safe drinking water access in Purulia villages.',
      'Freshly cooked community meal drives and balanced dry ration hampers (rice, lentils, oil, grains).',
      'Clean hydration and child nutrition packs preventing waterborne illnesses across rural settlements.'
    ]
  },
  'hygiene-sanitation': {
    badge: 'HYGIENE & DIGNITY • SCHEDULE VII (i & iii)',
    badgeClass: 'bg-danger',
    title: 'Swachhata & Dignity — Bathrooms, Sanitization & Sanitary Pads',
    location: 'Rural Schools, Purulia & Kolkata Communities',
    impact: '40+ Sanitization Drives & 2,400+ Adolescent Girls Reached',
    galleryCategory: 'health',
    galleryLabel: 'Health & Hygiene',
    images: [
      'assets/images/programs/hygiene-sanitation.jpg',
      'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=800&q=80'
    ],
    summary: 'True dignity begins when every woman and child has a safe bathroom, clean surroundings, and stigma-free menstrual care. Countless rural girls miss days of schooling simply because sanitary pads and clean restrooms are out of reach. Kolkata Hridam repairs and builds community bathrooms, conducts neighbourhood sanitization drives, and distributes free hygienic sanitary napkins alongside compassionate women-led health education.',
    highlights: [
      'Construction, repair, and cleanliness upkeep of safe community & school bathrooms and handwashing stations.',
      'Periodic village drainage sanitization, mosquito control, and clean-neighbourhood drives.',
      'Free monthly sanitary napkin distribution paired with dignified menstrual health awareness workshops.'
    ]
  },
  'farming-plantation': {
    badge: 'GREEN FUTURE • SCHEDULE VII (iv & x)',
    badgeClass: 'bg-success',
    title: 'Sabuj Prithibi — Sustainable Farming & Tree Plantation',
    location: 'Purulia Red-Soil Belt & Rural West Bengal',
    impact: '5,000+ Saplings Planted & Marginal Farmers Supported',
    galleryCategory: 'community',
    galleryLabel: 'Farming & Plantation',
    images: [
      'assets/images/programs/farming-plantation.jpg',
      'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80'
    ],
    summary: 'When barren heat threatens farmland, an entire rural community struggles to survive. By placing climate-resilient seeds, organic kitchen-garden tools, and practical training in the hands of marginal farmers—and uniting village youth for monsoon fruit and shade-tree plantations—we heal bruised soil and grow green self-reliance for decades to come.',
    highlights: [
      'Drought-resilient vegetable seeds, natural compost training, and backyard kitchen gardens for rural households.',
      'Community tree plantation drives planting fruit-bearing (mango, guava, jackfruit) and shade-giving native saplings.',
      'Youth eco-stewardship protecting sapling survival and local water retention.'
    ]
  },
  'football-archery-santhali': {
    badge: 'SPORTS & CULTURAL PRIDE • SCHEDULE VII (v & vii)',
    badgeClass: 'bg-success',
    title: 'Youth & Heritage Academy — Football, Archery & Santhali Culture',
    location: 'Purulia Grounds & Santhali Village Clusters',
    impact: '350+ Tribal & Rural Youth in Sports, Dhamsa Madol & Santhali Dance',
    galleryCategory: 'community',
    galleryLabel: 'Sports & Santhali Academy',
    images: [
      'assets/images/programs/football-archery-santhali.jpg',
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80'
    ],
    summary: 'Across the red-earth playgrounds of Purulia, young talent beats as strong as traditional drums—waiting only for opportunity and encouragement. Our Football Academy & Archery training camps put proper boots, jerseys, bows, and coached discipline into the hands of rural youth, while our Santhali Cultural Academy preserves ancestral beauty through the resonant heartbeat of Dhamsa, Madol, and traditional Santhali dance.',
    highlights: [
      'Structured Football Academy providing jerseys, football boots, nutrition kits, and local tournament exposure.',
      'Grassroots Archery training celebrating traditional dexterity and preparing talented rural youths for district level.',
      'Santhali Cultural Academy preserving Dhamsa, Madol, indigenous folk music, and authentic Santhali Dance.'
    ]
  },
  'health-camps': {
    badge: 'HEALTHCARE • SCHEDULE VII (i)',
    badgeClass: 'bg-danger',
    title: 'Free Healthcare, Eye Screening & Cataract Camps',
    location: 'Jadavpur (Kolkata) & Purulia Rural Blocks',
    impact: '120+ Medical & Eye Camps • 15,000+ Patients Screened',
    galleryCategory: 'health',
    galleryLabel: 'Health Camps',
    images: [
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=800&q=80'
    ],
    summary: 'Access to preventive diagnostics and specialized eye care remains scarce across urban slum clusters in Kolkata and remote villages of Purulia district. Kolkata Hridam partners with volunteer physicians, optometrists, and local clinics to conduct full-day diagnostic camps.',
    highlights: [
      'Free blood pressure, random blood glucose, hemoglobin, and general physician consultations.',
      'Comprehensive eye testing, cataract referral coordination, and free prescription spectacles distribution.',
      'Essential 15–30 day medication packs for chronic senior and low-income patients.'
    ]
  },
  'women-livelihood': {
    badge: 'WOMEN EMPOWERMENT • SCHEDULE VII (iii)',
    badgeClass: 'bg-success',
    title: 'Swabalamban Women Tailoring & Self-Help Clusters',
    location: 'Kolkata Suburbs & Purulia',
    impact: '400+ Rural & Urban Women Trained',
    galleryCategory: 'community',
    galleryLabel: 'Community',
    images: [
      'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=800&q=80'
    ],
    summary: 'Economic self-reliance transforms an entire household. Through certified vocational batches in tailoring, embroidery, and handicraft making, we equip women from marginalized backgrounds with sustainable livelihoods.',
    highlights: [
      '3-month hands-on sewing, garment stitching, and local handicraft production workshops.',
      'Sewing machine toolkits provided to top-performing graduates from low-income households.',
      'Micro-enterprise guidance and SHG market linkage support.'
    ]
  },
  'disaster-relief': {
    badge: 'DISASTER RELIEF • SCHEDULE VII (xii)',
    badgeClass: 'bg-warning text-dark',
    title: 'Cyclone, Flood & Emergency Ration Relief Drives',
    location: 'South 24 Parganas, Sundarbans & Purulia',
    impact: '15,000+ Family Ration Kits Delivered',
    galleryCategory: 'relief',
    galleryLabel: 'Disaster Relief',
    images: [
      'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80'
    ],
    summary: 'When cyclones, floods, or sudden economic shocks strike Bengal’s coastal and rural districts, Kolkata Hridam mobilizes volunteers within 24 hours to deliver dry rations, tarpaulins, and emergency hygiene supplies directly to affected doorsteps.',
    highlights: [
      'Standardized family ration kits containing rice, lentils, cooking oil, ORS, biscuits, and soap.',
      'Tarpaulin sheets, solar lanterns, and mosquito nets for flood-displaced households.',
      'Zero-intermediary last-mile verification with photo documentation for CSR donors.'
    ]
  },
  'blood-donation': {
    badge: 'HEALTHCARE • SCHEDULE VII (i)',
    badgeClass: 'bg-danger',
    title: 'Voluntary Blood Donation & Thalassemia Support',
    location: 'Bijoygarh, Jadavpur & South Kolkata',
    impact: '1,200+ Units Collected for Govt. & Charitable Blood Banks',
    galleryCategory: 'health',
    galleryLabel: 'Health Camps',
    images: [
      'https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=800&q=80'
    ],
    summary: 'Working closely with licensed blood banks and community youth clubs in Jadavpur, Kolkata Hridam organizes safe, doctor-supervised voluntary blood donation drives to bridge seasonal blood shortages for thalassemia and emergency patients.',
    highlights: [
      'Safe donor screening, medical supervision, and hygienic post-donation refreshment.',
      'Direct blood component support for pediatric thalassemia warriors and trauma cases.',
      'Community awareness drives promoting regular voluntary blood donation among college youth.'
    ]
  }
};

function initProjectFilter() {
  const filterBtns = document.querySelectorAll('.project-filter-btn, .project-tab-btn');
  const projectCols = document.querySelectorAll('.project-col');
  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-project-filter') || btn.getAttribute('data-filter') || 'all';
      projectCols.forEach(col => {
        if (filter === 'all' || col.getAttribute('data-category') === filter) {
          col.style.display = 'block';
        } else {
          col.style.display = 'none';
        }
      });
      if (typeof refreshScrollAnimations === 'function') {
        refreshScrollAnimations();
      }
    });
  });
}

window.openProjectModal = function (projectId) {
  const proj = PROJECT_CATALOG[projectId];
  if (!proj) return;

  const badgeEl = document.getElementById('projModalBadge');
  const titleEl = document.getElementById('projModalTitle');
  const locEl = document.getElementById('projModalLocation');
  const impactEl = document.getElementById('projModalImpact');
  const summaryEl = document.getElementById('projModalSummary');
  const highlightsEl = document.getElementById('projModalHighlights');
  const img1El = document.getElementById('projModalImg1');
  const img2El = document.getElementById('projModalImg2');
  const galleryBtn = document.getElementById('projModalGalleryBtn');

  if (badgeEl) {
    badgeEl.className = `badge ${proj.badgeClass} mb-2`;
    badgeEl.textContent = proj.badge;
  }
  if (titleEl) titleEl.textContent = proj.title;
  if (locEl) locEl.textContent = proj.location;
  if (impactEl) impactEl.textContent = proj.impact;
  if (summaryEl) summaryEl.textContent = proj.summary;
  if (highlightsEl) {
    highlightsEl.innerHTML = proj.highlights
      .map(item => `<li class="mb-1"><i class="bi bi-check-circle-fill text-success me-2"></i>${item}</li>`)
      .join('');
  }
  if (img1El) img1El.src = proj.images[0] || '';
  if (img2El) img2El.src = proj.images[1] || proj.images[0] || '';
  if (galleryBtn) {
    galleryBtn.href = `gallery.html?category=${encodeURIComponent(proj.galleryCategory)}`;
    galleryBtn.innerHTML = `<i class="bi bi-images me-2"></i>View More ${proj.galleryLabel} Photos`;
  }

  const modalEl = document.getElementById('projectDetailModal');
  if (modalEl && window.bootstrap) {
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
  }
};

/* ==========================================================================
   6. Contact & Volunteer Actions
   ========================================================================== */
function initForms() {
  // Direct communication channels (WhatsApp, Phone, Email, Office Visit)
  // are connected directly without requiring backend form handlers.
}

/* ==========================================================================
   7. Back to Top Button
   ========================================================================== */
function initBackToTop() {
  const topBtn = document.getElementById('backToTopBtn');
  if (!topBtn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 350) {
      topBtn.classList.add('visible');
    } else {
      topBtn.classList.remove('visible');
    }
  });

  topBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ==========================================================================
   8. Generic Toast Alert Notification
   ========================================================================== */
function showToast(message) {
  const toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) return;

  const toastEl = document.createElement('div');
  toastEl.className = 'toast align-items-center text-bg-dark border-0 show shadow-lg mb-2';
  toastEl.setAttribute('role', 'alert');
  toastEl.setAttribute('aria-live', 'assertive');
  toastEl.setAttribute('aria-atomic', 'true');
  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body d-flex align-items-center gap-2">
        <i class="bi bi-check-circle-fill text-success fs-5"></i>
        <span>${message}</span>
      </div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  `;

  toastContainer.appendChild(toastEl);
  setTimeout(() => {
    toastEl.classList.remove('show');
    setTimeout(() => toastEl.remove(), 400);
  }, 4000);
}

/* ==========================================================================
   9. Bidirectional Scroll Animations (AOS-compatible, replays on scroll up & down)
   ========================================================================== */
let refreshScrollAnimations = null;

function initAOS() {
  const aosElements = Array.from(document.querySelectorAll('[data-aos]'));
  if (!aosElements.length) return;

  // Activate aos.css transition duration & easing rules
  document.body.setAttribute('data-aos-easing', 'ease-out-cubic');
  document.body.setAttribute('data-aos-duration', '800');
  document.body.setAttribute('data-aos-delay', '0');

  const getLayoutTop = (el) => {
    let top = 0;
    let cur = el;
    while (cur) {
      top += cur.offsetTop;
      cur = cur.offsetParent;
    }
    return top;
  };

  let ticking = false;

  const updateAnimations = () => {
    ticking = false;
    const navbar = document.querySelector('.main-navbar');
    const navHeight = navbar ? navbar.offsetHeight : 76;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const viewTop = scrollY + navHeight;
    const viewBottom = scrollY + window.innerHeight;
    const enterInset = 45;

    aosElements.forEach(el => {
      if (el.offsetParent === null) return;

      const elTop = getLayoutTop(el);
      const elBottom = elTop + el.offsetHeight;

      const isEntered = elBottom > (viewTop + enterInset) && elTop < (viewBottom - enterInset);
      const isCompletelyOut = elBottom <= viewTop || elTop >= viewBottom;

      if (isEntered) {
        el.classList.add('aos-animate');
      } else if (isCompletelyOut) {
        el.classList.remove('aos-animate');
      }
    });
  };

  const requestUpdate = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateAnimations);
    }
  };

  refreshScrollAnimations = requestUpdate;

  aosElements.forEach(el => el.classList.add('aos-init'));
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(updateAnimations);
  });

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  window.addEventListener('load', requestUpdate);
}

(function () {
  "use strict";

  const data = window.DEMO_DATA;
  const profileKey = "ohrDemo.profile.v1";
  const bookingKey = "ohrDemo.booking.v1";
  const eventsKey = "ohrDemo.events.v1";
  const subscribersKey = "ohrDemo.newsletter.v1";
  const visitorKey = "ohrDemo.visitor.v1";
  const preferencesKey = "ohrDemo.preferences.v1";
  const consentCookieName = "ohrDemo_consent";
  const isReservation = window.location.pathname.indexOf("/res/") !== -1;
  const root = isReservation ? "../" : "";
  const page = document.body.dataset.page;
  const content = document.getElementById("page-content");

  function read(key, fallback) {
    const stored = localStorage.getItem(key);
    return stored === null ? fallback : JSON.parse(stored);
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  async function apiRequest(endpoint, payload) {
    const options = payload ? {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    } : {};
    const response = await fetch(root + "api/" + endpoint, options);
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "The server could not process this request.");
    return result;
  }

  function profile() {
    return read(profileKey, null);
  }

  function booking() {
    return read(bookingKey, {});
  }

  function preferences() {
    return read(preferencesKey, {});
  }

  function hasPersonalizationConsent() {
    return consentStatus() === "accepted";
  }

  function consentStatus() {
    const prefix = consentCookieName + "=";
    const cookie = document.cookie.split(";").map(function (item) { return item.trim(); })
      .find(function (item) { return item.indexOf(prefix) === 0; });
    return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : null;
  }

  function clearPersonalizationData() {
    [eventsKey, visitorKey, preferencesKey].forEach(function (key) {
      localStorage.removeItem(key);
    });
    const currentProfile = profile();
    if (currentProfile && (currentProfile.anonymousId || currentProfile.lastViewedType)) {
      currentProfile.anonymousId = null;
      currentProfile.lastViewedType = null;
      write(profileKey, currentProfile);
    }
  }

  function visitorId() {
    let id = localStorage.getItem(visitorKey);
    if (!id) {
      id = "visitor-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      localStorage.setItem(visitorKey, id);
    }
    return id;
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function url(path) {
    return root + path;
  }

  function hotelBySlug(slug) {
    return data.hotels.find(function (hotel) { return hotel.slug === slug; }) || data.hotels[0];
  }

  function track(name, properties) {
    if (!hasPersonalizationConsent()) return;
    const events = read(eventsKey, []);
    const currentProfile = profile();
    events.push({
      event: name,
      timestamp: new Date().toISOString(),
      page: window.location.pathname,
      userId: currentProfile ? currentProfile.id : visitorId(),
      anonymousId: currentProfile ? currentProfile.anonymousId : visitorId(),
      properties: properties || {}
    });
    write(eventsKey, events.slice(-250));
  }

  function toast(message) {
    const element = document.getElementById("toast");
    if (!element) return;
    element.textContent = message;
    element.classList.add("show");
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(function () { element.classList.remove("show"); }, 3000);
  }

  function getPersonalizedHero() {
    const currentProfile = profile();
    const recentType = hasPersonalizationConsent()
      ? (currentProfile && currentProfile.lastViewedType) || preferences().lastViewedType
      : null;
    const preferredHotel = recentType && data.hotels.find(function (item) { return item.type === recentType; });
    const heroHotel = preferredHotel || hotelBySlug("udaivilas");
    let eyebrow = "A world of stays, thoughtfully considered";
    let title = "A stay that feels entirely your own";
    let description = "Discover places shaped by their surroundings, with details that make every moment feel personal.";

    if (currentProfile && currentProfile.member) {
      eyebrow = "Welcome back, " + (currentProfile.firstName || "traveller");
      title = "A little more personal, every time";
      description = "Your Oberoi One membership opens the door to preferred rates and thoughtful benefits on your next stay.";
    } else if (preferredHotel) {
      eyebrow = "A little more of what you love";
      title = "Find your next " + recentType.toLowerCase() + " escape";
      description = "Explore a stay inspired by the places you have been discovering.";
    }

    return { hotel: heroHotel, eyebrow: eyebrow, title: title, description: description };
  }

  function renderHeader() {
    const currentProfile = profile();
    const header = document.getElementById("site-header");
    const accountLabel = currentProfile ? "Hello, " + (currentProfile.firstName || "traveller") : "Login / Join";
    header.innerHTML =
      '<header class="site-header">' +
        '<div class="header-menu"><button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" data-action="toggle-nav"><span></span><span></span><span></span></button></div>' +
        '<a class="brand" href="' + url("index.html") + '" aria-label="Oberoi Hotels and Resorts home"><span class="brand-name">Oberoi</span><span class="brand-sub">HOTELS &amp; RESORTS</span></a>' +
        '<nav class="header-links" aria-label="Account and booking"><a class="hide-small" href="' + url("account.html?mode=login") + '">' + esc(accountLabel) + '</a><a href="' + url("res/search.html") + '">Book</a></nav>' +
        '<nav class="nav-panel" id="nav-panel" aria-label="Main navigation">' +
          '<a href="' + url("index.html") + '">Home</a><a href="' + url("index.html#destinations") + '">Our hotels</a><a href="' + url("offers.html") + '">Offers</a><a href="' + url("account.html?mode=join") + '">Oberoi One</a><a href="' + url("res/search.html") + '">Reservations</a><button type="button" class="text-link" data-action="show-data">View demo data</button>' +
        '</nav>' +
      '</header>';
  }

  function renderFooter() {
    document.getElementById("site-footer").innerHTML =
      '<footer class="site-footer"><div class="footer-top">' +
        '<a class="footer-brand" href="' + url("index.html") + '">Oberoi</a>' +
        '<nav class="footer-links" aria-label="Footer"><a href="' + url("index.html") + '">Home</a><a href="' + url("offers.html") + '">Offers</a><a href="' + url("account.html?mode=join") + '">Oberoi One</a><a href="' + url("res/search.html") + '">Book a stay</a><button type="button" data-action="show-data">View demo data</button><button type="button" data-action="show-cookie-settings">Cookie settings</button></nav>' +
        '<span class="demo-tag">Training demo · no real bookings</span>' +
      '</div><div class="footer-bottom"><span>For personalization practice only. No real reservations or payments are processed.</span><span>© Demo experience</span></div></footer>' +
      '<dialog id="debug-dialog" class="debug-dialog"><div class="debug-head"><h2>Personalization data</h2><button type="button" aria-label="Close" data-action="close-data">×</button></div><p>Demo profile, current booking and recent tracking events stored in this browser.</p><pre id="debug-content"></pre><div class="debug-actions"><button type="button" class="btn btn-outline-dark" data-action="clear-events">Clear tracking events</button><button type="button" class="btn btn-outline-dark" data-action="reset-demo">Reset all demo data</button><button type="button" class="btn btn-dark" data-action="close-data">Close</button></div></dialog>';
  }

  function hotelCard(hotel) {
    return '<article class="hotel-card">' +
      '<a class="hotel-card-image" href="' + url("hotel.html?slug=" + encodeURIComponent(hotel.slug)) + '"><img src="' + esc(hotel.image) + '" alt="' + esc(hotel.name + " in " + hotel.destination) + '" loading="lazy"></a>' +
      '<div class="hotel-card-copy"><h3><a href="' + url("hotel.html?slug=" + encodeURIComponent(hotel.slug)) + '">' + esc(hotel.name) + '</a></h3><span class="type-chip">' + esc(hotel.type) + ' · ' + esc(hotel.destination) + '</span><p>' + esc(hotel.short) + '</p><div class="card-bottom"><a class="text-link" href="' + url("hotel.html?slug=" + encodeURIComponent(hotel.slug)) + '">Explore hotel</a><a class="text-link" href="' + url("hotel.html?slug=" + encodeURIComponent(hotel.slug)) + '">View rooms</a></div></div>' +
    '</article>';
  }

  function offerCard(offer) {
    const memberClass = offer.memberOnly ? " member" : "";
    const offerLabel = offer.memberOnly && !profile() ? "Join to explore" : "Explore offer";
    return '<article class="offer-card' + memberClass + '"><span class="type-chip">' + esc(offer.label) + '</span><h3>' + esc(offer.title) + '</h3><p>' + esc(offer.description) + '</p><a class="text-link" data-action="offer-click" data-offer-title="' + esc(offer.title) + '" href="' + url(offer.memberOnly && !profile() ? "account.html?mode=join" : "res/search.html") + '">' + offerLabel + '</a></article>';
  }

  function hotelOptions(selected) {
    return data.hotels.map(function (hotel) {
      return '<option value="' + esc(hotel.slug) + '"' + (hotel.slug === selected ? " selected" : "") + '>' + esc(hotel.name + " — " + hotel.destination) + '</option>';
    }).join("");
  }

  function dateValue(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  function defaultDate(offset) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return dateValue(date);
  }

  function bookingWidget(existing) {
    const state = existing || {};
    const checkIn = state.checkIn || defaultDate(14);
    const checkOut = state.checkOut || defaultDate(15);
    return '<form class="booking-widget" id="booking-form">' +
      '<h2 class="booking-title">Plan your stay</h2>' +
      '<div class="booking-grid">' +
        '<label class="field">Hotel<select name="hotel" required><option value="">Choose a destination</option>' + hotelOptions(state.hotel) + '</select></label>' +
        '<label class="field">Check in<input type="date" name="checkIn" min="' + defaultDate(0) + '" value="' + esc(checkIn) + '" required></label>' +
        '<label class="field">Check out<input type="date" name="checkOut" min="' + defaultDate(1) + '" value="' + esc(checkOut) + '" required></label>' +
        '<label class="field">Guests<select name="guests"><option value="1"' + (String(state.guests || "2") === "1" ? " selected" : "") + '>1 guest</option><option value="2"' + (String(state.guests || "2") === "2" ? " selected" : "") + '>2 guests</option><option value="3"' + (String(state.guests || "2") === "3" ? " selected" : "") + '>3 guests</option><option value="4"' + (String(state.guests || "2") === "4" ? " selected" : "") + '>4 guests</option></select></label>' +
        '<button class="btn" type="submit">Search stays</button>' +
      '</div></form>';
  }

  function renderHome() {
    const hero = getPersonalizedHero();
    content.innerHTML =
      '<section class="hero" style="background-image:url(\'' + esc(hero.hotel.image) + '\')"><div class="hero-content">' +
        '<span class="eyebrow">' + esc(hero.eyebrow) + '</span><h1>' + esc(hero.title) + '</h1><p>' + esc(hero.description) + '</p>' +
        '<div class="hero-actions"><a class="btn" data-action="hero-click" data-hero-action="find_stay" href="#booking">Find your stay</a><a class="btn btn-outline" data-action="hero-click" data-hero-action="explore_hotels" href="' + url("index.html#destinations") + '">Explore our hotels</a></div>' +
      '</div></section>' +
      '<div class="booking-wrap" id="booking">' + bookingWidget(booking()) + '</div>' +
      '<section class="section" id="destinations"><div class="section-heading"><div><span class="eyebrow">Places to discover</span><h2>Find a stay that speaks to you</h2></div><p>From the energy of the city to the quiet of the wild, explore stays shaped by their setting.</p></div><div class="hotel-grid">' + data.hotels.map(hotelCard).join("") + '</div></section>' +
      '<section class="section section-paper"><div class="section-heading"><div><span class="eyebrow">A little more for your journey</span><h2>Offers made for a memorable stay</h2></div><a class="text-link" href="' + url("offers.html") + '">View all offers</a></div><div class="offer-grid">' + data.offers.slice(0, 3).map(offerCard).join("") + '</div></section>' +
      '<section class="membership"><div class="membership-art" style="background-image:url(\'' + esc(hotelBySlug("udaivilas").image) + '\')"></div><div class="membership-copy"><span class="eyebrow">Oberoi One</span><h2>A more personal way to stay</h2><p>Join our demo guest recognition programme to explore member-only experiences and see how a known guest can shape the welcome they receive.</p><a class="btn" href="' + url(profile() ? "account.html?mode=login" : "account.html?mode=join") + '">' + (profile() ? "View your demo profile" : "Join Oberoi One") + '</a></div></section>' +
      '<section class="section"><div class="newsletter"><div><span class="eyebrow">Stay in the know</span><h2>Notes from the journey</h2><p>Sign up for occasional inspiration and updates from our destinations. This demo saves your email on its server; use a test address.</p></div><form class="newsletter-form" id="newsletter-form"><label class="sr-only" for="newsletter-email">Email address</label><input id="newsletter-email" name="email" type="email" autocomplete="email" placeholder="Your email address" required><button class="btn" type="submit">Subscribe</button></form></div></section>';

    const lastViewedType = hasPersonalizationConsent()
      ? (profile() && profile().lastViewedType) || preferences().lastViewedType
      : null;
    track("home_view", { personalizedFor: profile() ? (profile().member ? "member" : (lastViewedType || "returning_guest")) : (lastViewedType ? "returning_visitor" : "anonymous") });
    track("hero_impression", { propertyType: hero.hotel.type, member: Boolean(profile() && profile().member) });
  }

  function renderHotel() {
    const slug = new URLSearchParams(window.location.search).get("slug") || "mumbai";
    const hotel = hotelBySlug(slug);
    const currentProfile = profile();
    if (hasPersonalizationConsent()) {
      const currentPreferences = preferences();
      currentPreferences.lastViewedType = hotel.type;
      currentPreferences.lastViewedHotel = hotel.slug;
      write(preferencesKey, currentPreferences);
      if (currentProfile) {
        currentProfile.lastViewedType = hotel.type;
        write(profileKey, currentProfile);
      }
    }
    track("hotel_view", { hotel: hotel.slug, propertyType: hotel.type });
    content.innerHTML =
      '<section class="hotel-hero" style="background-image:url(\'' + esc(hotel.image) + '\')"><div class="hotel-hero-copy"><span class="eyebrow">' + esc(hotel.type) + ' · ' + esc(hotel.destination) + '</span><h1>' + esc(hotel.name) + '</h1><p>' + esc(hotel.description) + '</p><button class="btn" type="button" data-action="book-hotel" data-hotel="' + esc(hotel.slug) + '">Check availability</button></div></section>' +
      '<section class="section"><div class="section-heading"><div><span class="eyebrow">Stay a little longer</span><h2>Rooms &amp; suites</h2></div><p>Choose a room to see a sample rate and continue through the simulated reservation flow.</p></div><div class="room-grid">' + hotel.rooms.map(function (room, index) {
        return '<article class="room-card"><img src="' + esc(hotel.roomImage) + '" alt="' + esc(room.name + " at " + hotel.name) + '" loading="lazy"><div class="room-copy"><span class="type-chip">Room ' + String(index + 1).padStart(2, "0") + '</span><h3>' + esc(room.name) + '</h3><p>' + esc(room.size) + '</p><div class="card-bottom"><a class="text-link" href="' + url("res/search.html") + '" data-action="book-hotel" data-hotel="' + esc(hotel.slug) + '">Check dates</a><span>From ₹' + Number(room.rate).toLocaleString("en-IN") + '</span></div></div></article>';
      }).join("") + '</div></section>' +
      '<section class="section section-paper"><div class="section-heading"><div><span class="eyebrow">Continue exploring</span><h2>More stays to discover</h2></div><a class="text-link" href="' + url("index.html#destinations") + '">All hotels</a></div><div class="hotel-grid">' + data.hotels.filter(function (item) { return item.slug !== hotel.slug; }).slice(0, 3).map(hotelCard).join("") + '</div></section>';
  }

  function renderOffers() {
    const currentProfile = profile();
    content.innerHTML =
      '<section class="page-intro text-center"><span class="eyebrow">Offers &amp; experiences</span><h1 class="page-heading">Make more of every stay</h1><p>Explore a selection of sample offers. Member-only content changes when you join the local demo profile.</p></section>' +
      '<section class="section"><div class="offer-grid">' + data.offers.map(offerCard).join("") + '</div><div class="notice">' + (currentProfile && currentProfile.member ? "You are signed in to a demo member profile. Member-only offers are visible for this session." : "Some offers are reserved for members. Join the demo programme to see the member experience.") + '</div></section>' +
      '<section class="section section-paper"><div class="section-heading"><div><span class="eyebrow">A destination for every mood</span><h2>Choose where to begin</h2></div></div><div class="hotel-grid">' + data.hotels.slice(0, 3).map(hotelCard).join("") + '</div></section>';
    track("offers_view", { member: Boolean(currentProfile && currentProfile.member) });
  }

  function renderAccount() {
    const mode = new URLSearchParams(window.location.search).get("mode") || "login";
    const joining = mode === "join";
    const currentProfile = profile();
    content.innerHTML =
      '<section class="form-layout"><aside class="form-aside"><span class="eyebrow">Oberoi One · Demo</span><h1>' + (joining ? "Make every stay feel more personal" : (currentProfile ? "Welcome back" : "Welcome to Oberoi One")) + '</h1><p>This is a local training experience. Join with a test email to create a demo identity, or log back in using the same email. No password or real account is required.</p><div class="demo-tag">Training account only</div></aside>' +
      '<div class="form-panel"><div class="form-tabs"><a class="' + (!joining ? "active" : "") + '" href="account.html?mode=login">Log in</a><a class="' + (joining ? "active" : "") + '" href="account.html?mode=join">Join now</a></div>' +
        (currentProfile ? '<div class="notice">Signed in as <strong>' + esc(currentProfile.email) + '</strong> · Demo ID ' + esc(currentProfile.id) + '</div><button class="btn btn-dark" type="button" data-action="logout">Log out of demo profile</button>' : '') +
        '<h2>' + (joining ? "Create your demo profile" : "Log in to your demo profile") + '</h2><p>' + (joining ? "Your demo profile unlocks the member-only offer slot and personalized homepage." : "Use the email address you entered when joining the demo.") + '</p>' +
        '<form class="form-stack" id="account-form" data-mode="' + (joining ? "join" : "login") + '">' +
          (joining ? '<div class="field"><label for="account-name">First name</label><input class="text-input" id="account-name" name="firstName" autocomplete="given-name" required></div>' : '') +
          '<div class="field"><label for="account-email">Email address</label><input class="text-input" id="account-email" name="email" type="email" autocomplete="email" required></div>' +
          '<button class="btn" type="submit">' + (joining ? "Join Oberoi One" : "Log in") + '</button><p class="form-note">This demo stores your name and email on its server without a password. Use test details only; never submit sensitive information.</p>' +
        '</form></div></section>';
    track("account_view", { mode: joining ? "join" : "login", signedIn: Boolean(currentProfile) });
  }

  function renderSearch() {
    const state = booking();
    if (!state.checkIn) {
      state.checkIn = defaultDate(14);
      state.checkOut = defaultDate(15);
      state.guests = state.guests || "2";
      write(bookingKey, state);
    }
    const selected = state.hotel && data.hotels.find(function (hotel) { return hotel.slug === state.hotel; });
    const results = selected ? [selected] : data.hotels;
    content.innerHTML =
      '<section class="page-intro text-center"><span class="eyebrow">Oberoi reservations · Training flow</span><h1 class="page-heading">Find your stay</h1><p>Search sample properties and continue through a booking flow that does not take payment.</p></section>' +
      '<section class="reservation-box"><div class="progress-steps"><span class="progress-step active">Search</span><span class="progress-step">Room &amp; rate</span><span class="progress-step">Guest details</span><span class="progress-step">Confirmation</span></div>' + bookingWidget(state) +
        '<div class="results-heading"><h2>' + (selected ? "Your selected destination" : "Explore our stays") + '</h2><span>' + results.length + ' stays</span></div>' +
        '<div class="results-list">' + results.map(function (hotel) {
          return '<article class="result-card"><img src="' + esc(hotel.image) + '" alt="' + esc(hotel.name) + '" loading="lazy"><div><span class="type-chip">' + esc(hotel.type) + ' · ' + esc(hotel.destination) + '</span><h2>' + esc(hotel.name) + '</h2><p>' + esc(hotel.short) + '</p><p>' + (state.checkIn ? esc(state.checkIn) + " to " + esc(state.checkOut) : "Choose dates to personalize your search") + ' · ' + esc(state.guests || "2") + ' guests</p></div><a class="btn" href="' + url("res/rooms.html") + '" data-action="select-hotel" data-hotel="' + esc(hotel.slug) + '">View rooms</a></article>';
        }).join("") + '</div></section>';
    track("booking_results_view", { hotel: state.hotel || "all", resultCount: results.length });
  }

  function nightsFor(state) {
    if (!state.checkIn || !state.checkOut) return 1;
    const nights = Math.round((new Date(state.checkOut + "T00:00:00") - new Date(state.checkIn + "T00:00:00")) / 86400000);
    return Math.max(nights, 1);
  }

  function renderRooms() {
    const state = booking();
    const hotel = hotelBySlug(state.hotel);
    if (!state.hotel) {
      content.innerHTML = '<section class="reservation-box"><div class="empty-state"><h1 class="page-heading">Choose a destination first</h1><p>Search stays to see rooms and sample rates.</p><a class="btn" href="' + url("res/search.html") + '">Back to search</a></div></section>';
      return;
    }
    const nights = nightsFor(state);
    const isMember = Boolean(profile() && profile().member);
    content.innerHTML =
      '<section class="page-intro text-center"><span class="eyebrow">Oberoi reservations · Training flow</span><h1 class="page-heading">Choose your room</h1><p>' + esc(hotel.name) + ' · ' + esc(state.checkIn || "Flexible dates") + ' to ' + esc(state.checkOut || "Flexible dates") + ' · ' + esc(state.guests || "2") + ' guests</p></section>' +
      '<section class="reservation-box"><div class="progress-steps"><span class="progress-step">Search</span><span class="progress-step active">Room &amp; rate</span><span class="progress-step">Guest details</span><span class="progress-step">Confirmation</span></div><div class="result-card"><img src="' + esc(hotel.image) + '" alt="' + esc(hotel.name) + '"><div><span class="type-chip">' + esc(hotel.type) + ' · ' + esc(hotel.destination) + '</span><h2>' + esc(hotel.name) + '</h2><p>' + nights + ' night' + (nights === 1 ? "" : "s") + ' · ' + esc(state.guests || "2") + ' guests</p></div></div>' +
      (isMember ? '<div class="notice">Demo member rate applied. This is a sample price for personalization practice.</div>' : '') +
      hotel.rooms.map(function (room, index) {
        const nightly = isMember ? Math.round(room.rate * 0.9) : room.rate;
        const total = nightly * nights;
        return '<article class="rate-card"><div><h3>' + esc(room.name) + '</h3><p>' + esc(room.size) + ' · Breakfast included</p><p>' + (isMember ? "Demo member rate" : "Flexible sample rate") + '</p></div><div class="rate-price"><strong>₹' + total.toLocaleString("en-IN") + '</strong><span>total for ' + nights + ' night' + (nights === 1 ? "" : "s") + '</span></div><button class="btn" type="button" data-action="choose-room" data-room-index="' + index + '">Select rate</button></article>';
      }).join("") + '<a class="text-link" href="' + url("res/search.html") + '">Change search</a></section>';
  }

  function renderGuest() {
    const state = booking();
    const hotel = hotelBySlug(state.hotel);
    if (!state.room) {
      content.innerHTML = '<section class="reservation-box"><div class="empty-state"><h1 class="page-heading">Select a room to continue</h1><p>Your search and room selection are saved in this browser until you submit the demo booking.</p><a class="btn" href="' + url("res/search.html") + '">Start a search</a></div></section>';
      return;
    }
    content.innerHTML =
      '<section class="page-intro text-center"><span class="eyebrow">Oberoi reservations · Training flow</span><h1 class="page-heading">Guest details</h1><p>Enter test details to complete the simulated reservation.</p></section>' +
      '<section class="reservation-box"><div class="progress-steps"><span class="progress-step">Search</span><span class="progress-step">Room &amp; rate</span><span class="progress-step active">Guest details</span><span class="progress-step">Confirmation</span></div>' +
      '<div class="notice">No payment is collected. Your name, email, and booking details are saved to the demo server. Use test details only; do not enter real personal or payment information.</div>' +
      '<div class="summary-row"><span>' + esc(hotel.name) + ' · ' + esc(state.room.name) + '</span><span>₹' + Number(state.room.total).toLocaleString("en-IN") + '</span></div>' +
      '<form class="form-stack guest-form" id="guest-form"><div class="form-row"><div class="field"><label for="guest-name">Guest name</label><input class="text-input" id="guest-name" name="guestName" autocomplete="name" required></div><div class="field"><label for="guest-email">Email address</label><input class="text-input" id="guest-email" name="guestEmail" type="email" autocomplete="email" value="' + esc(profile() ? profile().email : "") + '" required></div></div><label class="field">Special request <span class="form-note">(optional)</span><input class="text-input" name="request" maxlength="160" placeholder="Add a note for this demo"></label><button class="btn" type="submit">Confirm demo booking</button></form></section>';
  }

  function renderConfirmation() {
    const state = booking();
    const hotel = state.hotel ? hotelBySlug(state.hotel) : null;
    if (!state.confirmation || !hotel) {
      content.innerHTML = '<section class="reservation-box"><div class="empty-state"><h1 class="page-heading">No demo booking yet</h1><p>Complete the reservation steps to see a confirmation here.</p><a class="btn" href="' + url("res/search.html") + '">Find a stay</a></div></section>';
      return;
    }
    content.innerHTML =
      '<section class="page-intro text-center"><span class="eyebrow">Oberoi reservations · Training flow</span><h1 class="page-heading">Your stay is confirmed</h1><p>This confirmation is a local demo only. It has not been sent to a hotel.</p></section>' +
      '<section class="reservation-box"><div class="progress-steps"><span class="progress-step">Search</span><span class="progress-step">Room &amp; rate</span><span class="progress-step">Guest details</span><span class="progress-step active">Confirmation</span></div><div class="confirmation-mark">✓</div><span class="eyebrow">Demo reference <span id="confirmation-reference">' + esc(state.confirmation) + '</span></span><h1>We look forward to welcoming you, <span id="confirmation-guest-name">' + esc(state.guestName) + '</span>.</h1><p>A simulated reservation summary is ready. No email has been sent and no payment was taken.</p><div class="summary-list">' +
        '<div class="summary-row"><span>Hotel</span><strong id="confirmation-hotel">' + esc(hotel.name) + '</strong></div>' +
        '<div class="summary-row"><span>Room</span><strong id="confirmation-room">' + esc(state.room ? state.room.name : "") + '</strong></div>' +
        '<div class="summary-row"><span>Guest name</span><strong id="confirmation-guest-name-value">' + esc(state.guestName) + '</strong></div>' +
        '<div class="summary-row"><span>Check-in</span><strong id="confirmation-check-in">' + esc(state.checkIn || "") + '</strong></div>' +
        '<div class="summary-row"><span>Check-out</span><strong id="confirmation-check-out">' + esc(state.checkOut || "") + '</strong></div>' +
        '<div class="summary-row"><span>Guests</span><strong id="confirmation-guests">' + esc(state.guests || "2") + '</strong></div>' +
        '<div class="summary-row"><span>Guest email</span><strong id="confirmation-email">' + esc(state.guestEmail) + '</strong></div>' +
        '<div class="summary-row"><span>Sample total</span><strong id="confirmation-total">₹' + Number(state.room ? state.room.total : 0).toLocaleString("en-IN") + '</strong></div>' +
      '</div><div class="hero-actions"><a class="btn" href="' + url("index.html") + '">Return to home</a><a class="btn btn-dark" href="' + url("res/search.html") + '">Start another search</a></div></section>';
  }

  function handleBookingSubmit(form) {
    const formData = new FormData(form);
    const checkIn = formData.get("checkIn");
    const checkOut = formData.get("checkOut");
    const checkInDate = new Date(checkIn + "T00:00:00");
    const checkOutDate = new Date(checkOut + "T00:00:00");
    const checkOutInput = form.querySelector('[name="checkOut"]');
    if (checkOutDate <= checkInDate) {
      checkOutInput.setCustomValidity("Check-out must be after check-in.");
      checkOutInput.reportValidity();
      checkOutInput.setCustomValidity("");
      return;
    }
    const selectedHotel = hotelBySlug(formData.get("hotel"));
    const next = {
      hotel: selectedHotel.slug,
      checkIn: checkIn,
      checkOut: checkOut,
      guests: formData.get("guests") || "2"
    };
    write(bookingKey, next);
    track("booking_search", { hotel: next.hotel, propertyType: selectedHotel.type, checkIn: next.checkIn, checkOut: next.checkOut, guests: next.guests });
    window.location.href = url("res/rooms.html");
  }

  async function handleAccountSubmit(form) {
    const formData = new FormData(form);
    const email = String(formData.get("email") || "").trim().toLowerCase();
    if (form.dataset.mode === "join") {
      const firstName = String(formData.get("firstName") || "").trim();
      const result = await apiRequest("profiles", { firstName: firstName, email: email });
      write(profileKey, Object.assign({}, result.profile, {
        anonymousId: hasPersonalizationConsent() ? visitorId() : null,
        lastViewedType: hasPersonalizationConsent() ? preferences().lastViewedType || null : null
      }));
      track("identity_join", { method: "demo_form" });
      track("identity_login", { method: "demo_join" });
      toast("Demo profile saved. Member experience is now active.");
      window.setTimeout(function () { window.location.href = url("index.html"); }, 450);
      return;
    }
    const result = await apiRequest("profiles/login", { email: email });
    const currentProfile = profile();
    write(profileKey, Object.assign({}, result.profile, {
      anonymousId: currentProfile ? currentProfile.anonymousId : null,
      lastViewedType: currentProfile ? currentProfile.lastViewedType : null
    }));
    track("identity_login", { method: "demo_email" });
    toast("Welcome back to your demo profile.");
    window.setTimeout(function () { window.location.href = url("index.html"); }, 450);
  }

  async function handleNewsletter(form) {
    const email = String(new FormData(form).get("email") || "").trim().toLowerCase();
    await apiRequest("newsletter", { email: email });
    track("newsletter_submit", { formName: "homepage_newsletter" });
    form.reset();
    toast("Thank you. Your demo signup was saved.");
  }

  async function handleGuestSubmit(form) {
    const formData = new FormData(form);
    const state = booking();
    if (!state.room) {
      toast("Select a room before confirming.");
      return;
    }
    const guestName = String(formData.get("guestName") || "").trim();
    const guestEmail = String(formData.get("guestEmail") || "").trim().toLowerCase();
    const request = String(formData.get("request") || "").trim();
    const result = await apiRequest("bookings", {
      hotel: state.hotel,
      roomName: state.room.name,
      checkIn: state.checkIn,
      checkOut: state.checkOut,
      guests: state.guests || "2",
      total: state.room.total,
      guestName: guestName,
      guestEmail: guestEmail,
      request: request
    });
    state.guestName = guestName;
    state.guestEmail = guestEmail;
    state.request = request;
    state.confirmation = result.confirmation;
    state.isConfirmed = true;
    write(bookingKey, state);
    track("booking_confirmation", { hotel: state.hotel, room: state.room.name, member: Boolean(profile() && profile().member) });
    window.location.href = url("res/confirmation.html");
  }

  async function refreshDebugData() {
    const pre = document.getElementById("debug-content");
    if (!pre) return;
    const sample = {
      personalizationConsent: consentStatus() || "not decided",
      profile: profile(),
      visitorId: localStorage.getItem(visitorKey),
      preferences: preferences(),
      booking: booking(),
      recentEvents: read(eventsKey, []).slice(-40)
    };
    try {
      sample.serverData = await apiRequest("summary");
    } catch (error) {
      console.error("Could not fetch demo data summary:", error);
      sample.serverDataError = error.message;
    }
    pre.textContent = JSON.stringify(sample, null, 2);
  }

  function handleClick(event) {
    const actionElement = event.target.closest("[data-action]");
    if (!actionElement) return;
    const action = actionElement.dataset.action;

    if (action === "toggle-nav") {
      const nav = document.getElementById("nav-panel");
      const isOpen = nav.classList.toggle("open");
      actionElement.setAttribute("aria-expanded", String(isOpen));
    } else if (action === "book-hotel") {
      event.preventDefault();
      const selectedHotel = hotelBySlug(actionElement.dataset.hotel);
      const state = booking();
      state.hotel = selectedHotel.slug;
      state.checkIn = state.checkIn || defaultDate(14);
      state.checkOut = state.checkOut || defaultDate(15);
      state.guests = state.guests || "2";
      write(bookingKey, state);
      track("booking_start", { hotel: selectedHotel.slug, propertyType: selectedHotel.type, source: "hotel_page" });
      window.location.href = url("res/search.html");
    } else if (action === "hero-click") {
      track("hero_click", { action: actionElement.dataset.heroAction || "unknown" });
    } else if (action === "offer-click") {
      track("offer_click", { offer: actionElement.dataset.offerTitle || "unknown", member: Boolean(profile() && profile().member) });
    } else if (action === "consent-choice") {
      saveConsentChoice(actionElement.dataset.choice);
    } else if (action === "show-cookie-settings") {
      renderCookieConsent(true);
    } else if (action === "select-hotel") {
      event.preventDefault();
      const selectedHotel = hotelBySlug(actionElement.dataset.hotel);
      const state = booking();
      state.hotel = selectedHotel.slug;
      if (!state.checkIn) state.checkIn = defaultDate(14);
      if (!state.checkOut) state.checkOut = defaultDate(15);
      if (!state.guests) state.guests = "2";
      write(bookingKey, state);
      track("hotel_selected", { hotel: selectedHotel.slug, propertyType: selectedHotel.type });
      window.location.href = url("res/rooms.html");
    } else if (action === "choose-room") {
      const state = booking();
      const hotel = hotelBySlug(state.hotel);
      const index = Number(actionElement.dataset.roomIndex);
      const room = hotel.rooms[index];
      if (!room) {
        toast("That sample room is not available.");
        return;
      }
      const memberRate = profile() && profile().member ? Math.round(room.rate * 0.9) : room.rate;
      state.room = {
        name: room.name,
        nightlyRate: memberRate,
        total: memberRate * nightsFor(state)
      };
      delete state.confirmation;
      write(bookingKey, state);
      track("room_rate_selected", { hotel: hotel.slug, room: room.name, memberRate: Boolean(profile() && profile().member) });
      window.location.href = url("res/guest.html");
    } else if (action === "logout") {
      track("identity_logout", { method: "demo_button" });
      localStorage.removeItem(profileKey);
      toast("You are signed out of the demo profile.");
      window.setTimeout(function () { window.location.href = url("index.html"); }, 350);
    } else if (action === "show-data") {
      const dialog = document.getElementById("debug-dialog");
      refreshDebugData();
      if (dialog && typeof dialog.showModal === "function") dialog.showModal();
    } else if (action === "close-data") {
      const dialog = document.getElementById("debug-dialog");
      if (dialog && dialog.open) dialog.close();
    } else if (action === "clear-events") {
      write(eventsKey, []);
      refreshDebugData();
      toast("Tracking events cleared.");
    } else if (action === "reset-demo") {
      if (!window.confirm("Clear the local demo profile, booking and tracking data from this browser? Server submissions remain in the JSON file.")) return;
      [profileKey, bookingKey, eventsKey, subscribersKey, visitorKey, preferencesKey].forEach(function (key) {
        localStorage.removeItem(key);
      });
      setConsentCookie("");
      window.location.reload();
    }
  }

  function handleSubmit(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.id === "booking-form") {
      event.preventDefault();
      if (form.reportValidity()) handleBookingSubmit(form);
    } else if (form.id === "account-form") {
      event.preventDefault();
      if (form.reportValidity()) handleAccountSubmit(form).catch(handleFormError);
    } else if (form.id === "newsletter-form") {
      event.preventDefault();
      if (form.reportValidity()) handleNewsletter(form).catch(handleFormError);
    } else if (form.id === "guest-form") {
      event.preventDefault();
      if (form.reportValidity()) handleGuestSubmit(form).catch(handleFormError);
    }
  }

  function handleFormError(error) {
    console.error("Form submission failed:", error);
    toast(error.message || "The form could not be saved. Please try again.");
  }

  function renderCookieConsent(force) {
    const status = consentStatus();
    const existing = document.getElementById("cookie-consent");
    if (existing) existing.remove();
    if (!force && (status === "accepted" || status === "rejected")) return;

    const banner = document.createElement("aside");
    banner.id = "cookie-consent";
    banner.className = "cookie-consent";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-labelledby", "cookie-consent-title");
    banner.innerHTML =
      '<div class="cookie-consent-copy"><span class="eyebrow">Privacy preferences</span><h2 id="cookie-consent-title">Personalize your stay?</h2>' +
      '<p>Accept to personalize future visits with hotel views and offer clicks. Reject to keep tracking off. Engagement data stays in this browser; external fonts, styles, and photos still load from their providers.</p></div>' +
      '<div class="cookie-consent-actions"><button class="btn" type="button" data-action="consent-choice" data-choice="accepted">Accept cookies</button><button class="btn cookie-reject" type="button" data-action="consent-choice" data-choice="rejected">Reject optional cookies</button></div>';
    document.body.appendChild(banner);
  }

  function saveConsentChoice(choice) {
    if (choice !== "accepted" && choice !== "rejected") return;
    setConsentCookie(choice);
    document.getElementById("cookie-consent").remove();

    if (choice === "accepted") {
      const currentProfile = profile();
      if (currentProfile && !currentProfile.anonymousId) {
        currentProfile.anonymousId = visitorId();
        write(profileKey, currentProfile);
      }
      track("consent_accepted", { purpose: "personalization" });
      track("page_view", { pageType: page });
      toast("Personalization cookies accepted.");
      return;
    }

    function setConsentCookie(value) {
      const secure = window.location.protocol === "https:" ? "; Secure" : "";
      if (value) {
        document.cookie = consentCookieName + "=" + encodeURIComponent(value) + "; Max-Age=15552000; Path=/; SameSite=Lax" + secure;
        return;
      }
      document.cookie = consentCookieName + "=; Max-Age=0; Path=/; SameSite=Lax" + secure;
    }

    clearPersonalizationData();
    toast("Optional personalization tracking is off.");
  }

  if (!hasPersonalizationConsent()) clearPersonalizationData();

  renderHeader();
  renderFooter();
  if (page === "home") renderHome();
  else if (page === "hotel") renderHotel();
  else if (page === "offers") renderOffers();
  else if (page === "account") renderAccount();
  else if (page === "search") renderSearch();
  else if (page === "rooms") renderRooms();
  else if (page === "guest") renderGuest();
  else if (page === "confirmation") renderConfirmation();
  else content.innerHTML = '<section class="empty-state"><h1>Page not found</h1><a class="btn" href="' + url("index.html") + '">Return home</a></section>';

  document.addEventListener("click", handleClick);
  document.addEventListener("submit", handleSubmit);
  renderCookieConsent(false);
})();

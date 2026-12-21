// The catalog shares the same film records, player and project dialogs as the reel.
if (!cinemaMode) {
  const get = selector => document.querySelector(selector);
  const grid = get("#catalog-grid");
  const header = get(".mast");
  const art = get("#feature-art");
  const watch = get(".feature-play");
  const chips = get("#categories");
  const picks = ["22", "10", "04", "05", "03"].map(id => selectedFilms.findIndex(film => film.id === id)).filter(n => n >= 0);
  let feature = initialPosition < 0 ? picks[0] : initialPosition;
  let featuredOrder = picks.includes(feature) ? picks : [feature, ...picks];
  let group = "all";
  let order = allPositions;
  const cards = selectedFilms.map((film, index) => {
    const button = create("button", "cover");
    button.setAttribute("aria-haspopup", "dialog");
    const frame = create("span", "cover-frame");
    const img = create("img");
    img.alt = "";
    img.style.objectPosition = film.id === "20" ? "50% 17%" : film.position;
    deferImage(img, thumbPath(film));
    frame.append(img, create("small", "", durationLabel(film)));
    button.dataset.film = film.id;
    button.append(frame, create("strong"), create("span", "cover-kind"));
    button.onclick = () => openPlayer(index, frame, order);
    return button;
  });
  grid.append(...cards);
  for (const key of ["all", ...Object.keys(categoryNames)]) {
    const button = create("button");
    button.dataset.key = key;
    button.onclick = () => {
      group = key;
      filter();
    };
    chips.append(button);
  }

  function filter() {
    order = allPositions.filter(i => group === "all" || selectedFilms[i].category === group);
    cards.forEach((card, i) => { card.hidden = !order.includes(i); });
    get("#catalog-count").textContent = numberLabel(order.length);
    for (const chip of chips.children) {
      const key = chip.dataset.key;
      chip.setAttribute("aria-pressed", String(key === group));
      chip.textContent = key === "all" ? t("全部", "All") : categoryName(key);
    }
  }

  function playlist() {
    return featuredOrder;
  }
  function showFeature() {
    const film = selectedFilms[feature];
    const list = playlist();
    const slot = list.indexOf(feature);
    const path = posterPath(film, true);
    if (art.getAttribute("src") !== path) art.src = path;
    art.parentElement.dataset.format = orientation(film);
    art.style.objectPosition = film.id === "22" ? "50% 18%" : orientation(film) === "portrait" ? film.position : "60% 45%";
    setDisplayTitle(get("#feature-title"), film);
    get(".feature-tag").textContent = film.project ? filmCredit(film) : t("推荐影像", "Featured film");
    art.parentElement.dataset.film = film.id;
    get("#feature-subtitle").textContent = t(film.titleEn || "", film.title);
    get("#feature-subtitle").lang = t("en", "zh-CN");
    get("#feature-length").textContent = durationLabel(film);
    get("#feature-count").textContent = numberLabel(slot + 1);
    get("#feature-total").textContent = numberLabel(list.length);
    get(".meter i").style.width = (slot + 1) * 100 / list.length + "%";
    watch.setAttribute("aria-label", playLabel(film));
    get("#immersive").href = viewLink("cinema", film.id);
  }
  function stepFeature(delta) {
    const list = playlist();
    feature = list[cycleIndex(list.indexOf(feature), delta, list.length)];
    history.replaceState(null, "", "#film-" + selectedFilms[feature].id);
    showFeature();
  }
  watch.onclick = () => openPlayer(feature, art, playlist());
  get("#feature-prev").onclick = () => stepFeature(-1);
  get("#feature-next").onclick = () => stepFeature(1);
  get("#quick-about").onclick = () => aboutDialog.showModal();
  function localizeCatalog() {
    cards.forEach((card, index) => {
      const film = selectedFilms[index];
      card.setAttribute("aria-label", playLabel(film) + " · " + durationLabel(film));
      card.querySelector("strong").textContent = filmTitle(film);
      card.querySelector(".cover-kind").textContent = filmCredit(film);
    });
    filter();
    showFeature();
  }
  localizeCatalog();
  document.addEventListener("portfolio-language", localizeCatalog);
  window.addEventListener("hashchange", () => {
    const n = positionFromHash();
    if (n >= 0) {
      feature = n;
      featuredOrder = picks.includes(feature) ? picks : [feature, ...picks];
      showFeature();
      window.scrollTo(0, 0);
    }
  });

  const links = Array.from(header.querySelectorAll("nav a"));
  const sections = links.map(a => get(a.hash));
  const updateNav = () => {
    const limit = header.offsetHeight + 8;
    header.classList.toggle("solid", window.scrollY > 24);
    let active = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= limit) active = i;
    });
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) active = links.length - 1;
    links.forEach((link, i) => {
      if (i === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  let queued = false;
  function track() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; updateNav(); });
  }
  window.addEventListener("scroll", track, {passive:true});
  window.addEventListener("resize", track);
  window.addEventListener("load", track);
  updateNav();
}

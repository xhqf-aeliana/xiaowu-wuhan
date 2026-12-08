'use strict';

function createScenicGuide({ places, escapeHtml, findPlaces, isSaved, visits, visitText, onAskPlace }) {
  const urbanTours = [
    {
      id: 'river', name: '一桥两山', featured: 'm-yct', x: .603, y: .681,
      description: '从龟山到蛇山，沿江看晴川阁、长江大桥和黄鹤楼。',
      stops: ['m-guqintai', 'm-qingchuan', 'm-bridge', 'm-yct'],
      nearby: ['m-hanyangzao', 'm-liangdao', 'm-tanhualin', 'm-hubuxiang']
    },
    {
      id: 'hankou', name: '汉口老街', featured: 'm-jianghanguan', x: .255, y: .325,
      description: '从江汉关出发，逛老里份、红砖街巷和智民里 SPU 社区。',
      stops: ['m-jianghanguan', 'm-pinghe', 'm-zhiminli', 'm-lihuangpi'],
      nearby: ['m-jianghanlu', 'm-xiananfang', 'm-whmuseum', 'm-gudesi', 'm-sanyang', 'm-baqi']
    },
    {
      id: 'eastlake', name: '省博与东湖', featured: 'm-hbmuseum', x: .758, y: .345,
      description: '在省博看编钟，下午沿东湖听涛的湖岸走走。',
      stops: ['m-hbmuseum', 'm-eastlake'],
      nearby: []
    },
    {
      id: 'optics', name: '光谷科技', featured: 'm-skyrail', x: .847, y: .847,
      description: '游科技馆、体验光谷空轨，再到光谷创新天地探访 SPU 社区。',
      stops: ['m-scimuseum', 'm-skyrail', 'm-guanggu-spu'],
      nearby: []
    }
  ].map(tour => ({ ...tour, scope: 'urban' }));
  // These positions identify details in the illustration. Navigation uses the place data.
  const urbanLandmarks = [
    { id: 'm-jianghanguan', name: '江汉关', x: .348, y: .246 },
    { id: 'm-hanyangzao', name: '汉阳造', x: .133, y: .497 },
    { id: 'm-qingchuan', name: '晴川阁', x: .108, y: .651 },
    { id: 'm-bridge', name: '武汉长江大桥', x: .289, y: .593 },
    { id: 'm-yct', name: '黄鹤楼', x: .503, y: .695 },
    { id: 'm-hbmuseum', name: '湖北省博物馆', x: .667, y: .405 },
    { id: 'm-eastlake', name: '东湖听涛', x: .833, y: .535 },
    { id: 'm-scimuseum', name: '湖北省科技馆', x: .815, y: .756 },
    { id: 'm-skyrail', name: '光谷空轨', x: .875, y: .847 },
    { id: 'm-zhiminli', name: '江岸智民里', x: .205, y: .302 },
    { id: 'm-guanggu-spu', name: '光谷创新天地', x: .941, y: .909 },
    { id: 'm-liangdao', name: '粮道街', x: .631, y: .721 },
    { id: 'm-hubuxiang', name: '户部巷', x: .43, y: .748 },
    { id: 'm-guqintai', name: '古琴台', x: .062, y: .522, whenSelected: true },
    { id: 'm-lihuangpi', name: '黎黄陂路', x: .32, y: .173, whenSelected: true },
    { id: 'm-pinghe', name: '平和打包厂', x: .267, y: .228, whenSelected: true },
    { id: 'm-jianghanlu', name: '江汉路', x: .174, y: .287, whenSelected: true },
    { id: 'm-xiananfang', name: '咸安坊', x: .268, y: .281, whenSelected: true },
    { id: 'm-whmuseum', name: '武汉博物馆', x: .098, y: .161, whenSelected: true },
    { id: 'm-gudesi', name: '古德寺', x: .312, y: .096, whenSelected: true },
    { id: 'm-sanyang', name: '汉口江滩', x: .408, y: .185, whenSelected: true },
    { id: 'm-baqi', name: '八七会议会址', x: .268, y: .16, whenSelected: true },
    { id: 'm-tanhualin', name: '昙华林', x: .564, y: .608, whenSelected: true }
  ];
  const outerTours = WuhanAtlasRegions.map(region => ({
    ...region, scope: 'wide', stops: region.sites.map(place => place.id), nearby: []
  }));
  const outerLandmarks = outerTours.flatMap(region => region.sites);
  const tours = [...outerTours, ...urbanTours];

  const byId = new Map(places.map(place => [place.id, place]));
  const byPlace = new Map(tours.flatMap(tour => [...tour.stops, ...tour.nearby].map(id => [id, tour])));
  const artworkById = new Map([...urbanLandmarks, ...outerLandmarks].map(point => [point.id, point]));
  const outdoor = new Set(['m-eastlake', 'm-sanyang', ...outerLandmarks
    .filter(place => !['m-wenjin', 'm-hannan-airport'].includes(place.id)).map(place => place.id)]);
  const food = new Set(['m-liangdao', 'm-hubuxiang']);
  const displayName = place => place.type === 'campus' ? place.name.split(' · ')[0] : place.name;
  const $ = id => document.getElementById('scenic-' + id);
  const areas = $('areas');
  const landmarkLayer = $('landmarks');
  const steps = $('stops');
  const detail = $('place');
  const detailSlot = $('place-slot');
  const itinerary = $('itinerary');
  const save = $('save');
  const scopes = $('scopes');
  const scopeButtons = scopes.querySelectorAll('[data-scenic-scope]');
  const filter = $('filter');
  const search = $('search');
  const catalogue = $('catalogue');
  const results = $('results');
  const listToggle = $('list-toggle');
  const sheet = $('sheet');
  const navigation = $('navigation');
  const locate = $('place-on-map');
  const mobile = matchMedia('(max-width: 849px)');
  let listing = false;
  let catalogueStart;
  let scope = 'wide';
  let tour = outerTours[0];
  let selected = byId.get(tour.featured);
  let customStops = [];
  let photoPlace;
  let photoIndex = 0;

  function placeKind(place) {
    if (place.type === 'campus') return 'campus';
    if (outdoor.has(place.id)) return 'nature';
    if (food.has(place.id)) return 'food';
    return 'landmark';
  }

  function symbol(id) {
    const sketch = scenicLandmarkIcons[id] ||
      '<path fill="#83a47c" stroke="#46644b" stroke-width="1.3" d="M38 19c0 10-14 21-14 21S10 29 10 19a14 14 0 0 1 28 0Z"/>' +
      '<circle cx="24" cy="19" r="5.2" fill="#fff2cf"/>';
    return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      sketch + '</svg>';
  }

  function addMarker(layer, point, subtitle = '', title = point.name) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'scenic-area';
    button.hidden = true;
    const sublabel = subtitle ? '<small>' + escapeHtml(subtitle) + '</small>' : '';
    button.innerHTML = '<span class="scenic-area-mark" aria-hidden="true">' + symbol(point.id) +
      '</span><span class="scenic-marker-copy"><strong>' + escapeHtml(title) + '</strong>' + sublabel + '</span>';
    layer.append(button);
    return button;
  }

  function regionMarker(area) {
    const point = artworkById.get(area.featured);
    const subtitle = area.label ? point.name : area.name;
    const button = addMarker(areas, point, subtitle, area.label || point.name);
    button.classList.add(area.label ? 'scenic-region' : 'scenic-landmark');
    button.dataset.tour = area.id;
    button.setAttribute('aria-controls', 'scenic-itinerary scenic-place');
    return { x: area.x, y: area.y, button };
  }

  function landmarkMarker(point) {
    const button = addMarker(landmarkLayer, point);
    button.classList.add('scenic-landmark');
    button.dataset.landmark = point.id;
    button.dataset.tone = byPlace.get(point.id).id;
    button.setAttribute('aria-controls', 'scenic-place');
    return { ...point, button };
  }

  function urbanEntry() {
    const button = addMarker(areas, { id: 'm-yct', name: '武汉城区' }, '进入细图');
    button.classList.add('scenic-region', 'scenic-city-entry');
    button.dataset.openScope = 'urban';
    button.setAttribute('aria-controls', 'scenic-viewport');
    return { x: .509, y: .535, button };
  }
  const atlases = {
    wide: {
      startingZoom: 1.13,
      overview: [...outerTours.map(regionMarker), urbanEntry()],
      landmarks: [...outerLandmarks.map(landmarkMarker), urbanEntry()]
    },
    urban: { overview: urbanTours.map(regionMarker), landmarks: urbanLandmarks.map(landmarkMarker) }
  };
  const camera = createScenicViewport({
    frame: $('viewport'),
    scene: $('scene'),
    zoomIn: $('zoom-in'),
    zoomOut: $('zoom-out'),
    reset: $('reset')
  });

  function matchingMarkers(scopeId) {
    return atlases[scopeId].landmarks.filter(({ id }) =>
      id && placeKind(byId.get(id)) === filter.value);
  }

  function atlasForView() {
    if (filter.value !== 'all') return { overview: [], landmarks: matchingMarkers(scope), startingZoom: 1, detailZoom: 1 };
    const atlas = atlases[scope];
    if (customStops.length) {
      return { ...atlas, overview: [], detailZoom: 1, landmarks: atlas.landmarks.filter(point =>
        customStops.some(place => place.id === point.id)) };
    }
    return { ...atlas, landmarks: atlas.landmarks.filter(point => !point.whenSelected || point.id === selected.id) };
  }

  function updateButtons() {
    for (const button of scopeButtons) {
      button.setAttribute('aria-pressed', String(!listing && button.dataset.scenicScope === scope));
    }
    listToggle.setAttribute('aria-pressed', String(listing));
  }

  function drawCatalogue() {
    const pool = places.filter(place => filter.value === 'all' || placeKind(place) === filter.value);
    const matches = findPlaces(search.value, pool);
    $('result-count').textContent = matches.length + ' 处';
    $('list-empty').hidden = matches.length > 0;
    results.innerHTML = matches.map(place =>
      '<li><button type="button" class="scenic-catalog-card" data-catalog-place="' + escapeHtml(place.id) +
      '" aria-controls="scenic-place" aria-pressed="' +
      (selected.id === place.id) + '">' + catalogueCover(place) +
      '<span class="scenic-catalog-copy"><strong>' + escapeHtml(displayName(place)) + '</strong><small>' +
      escapeHtml(place.town + ' · ' + filter.querySelector('option[value="' + placeKind(place) + '"]').textContent) +
      '</small></span></button></li>'
    ).join('');
  }

  function catalogueCover(place) {
    const photo = visits[place.id].photos[0];
    const focus = typeof photo.focus === 'number' ? ' style="--cover-focus:' + photo.focus + '%"' : '';
    return '<span class="scenic-catalog-cover" aria-hidden="true"><img src="' +
      escapeHtml(photo.src) + '" alt="" loading="lazy" decoding="async"' +
      (photo.portrait ? ' data-portrait' : '') + focus + '></span>';
  }

  function setCatalogue(show) {
    if (show && !listing) catalogueStart = { place: selected, filter: filter.value };
    listing = show;
    $('viewport').hidden = $('caption').hidden = show;
    $('instructions').hidden = show;
    $('layout').toggleAttribute('data-catalogue', show);
    $('catalogue').hidden = !show;
    locate.hidden = !show;
    navigation.classList.toggle('secondary', show);
    navigation.classList.toggle('primary', !show);
    if (show) drawCatalogue();
    updateButtons();
  }

  function showScope(nextScope, focus) {
    scope = nextScope;
    for (const button of scopeButtons) {
      $(button.dataset.scenicScope).hidden = button.dataset.scenicScope !== scope;
    }
    updateButtons();
    $('viewport').dataset.scope = scope;
    camera.open(atlasForView(), focus);
  }

  function regionFocus(region) {
    const xs = region.sites.map(place => place.x);
    const ys = region.sites.map(place => place.y);
    return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, zoom: 2.34 };
  }

  function routeFocus() {
    const points = customStops.filter(place => byPlace.get(place.id)?.scope === tour.scope)
      .map(place => artworkById.get(place.id)).filter(Boolean);
    if (points.length < 2) return artworkById.get(selected.id);
    const xs = points.map(point => point.x);
    const ys = points.map(point => point.y);
    const dx = Math.max(...xs) - Math.min(...xs);
    const dy = Math.max(...ys) - Math.min(...ys);
    return { x: Math.min(...xs) + dx / 2, y: Math.min(...ys) + dy / 2, zoom: Math.min(2, .81 / Math.max(dx, dy)) };
  }

  function orderedRoute() {
    return customStops.length > 0 || tour.scope === 'urban';
  }

  function routeStops() {
    return customStops.length ? customStops : tour.stops.map(id => byId.get(id));
  }

  function updateBookmark() {
    const saved = isSaved(selected);
    save.dataset.savePlace = selected.id;
    save.setAttribute('aria-pressed', saved);
    save.textContent = saved ? '已收藏' : '收藏地点';
  }

  function drawPhoto() {
    if (photoPlace !== selected.id) {
      photoIndex = 0;
      photoPlace = selected.id;
    }
    const photos = visits[selected.id]?.photos || [];
    const photo = photos[photoIndex];
    $('photo').hidden = !photo;
    $('photo-controls').hidden = photos.length < 2;
    if (!photo) return;
    const image = $('photo-image');
    image.toggleAttribute('data-portrait', Boolean(photo.portrait));
    image.src = photo.src;
    image.alt = photo.caption;
    $('photo-caption').textContent = photo.caption;
    $('photo-count').textContent = (photoIndex + 1) + ' / ' + photos.length;
    const credit = $('photo-credit-note');
    credit.hidden = !photo.credit;
    credit.textContent = photo.credit || '';
    const source = $('photo-source');
    source.hidden = !photo.source;
    source.href = photo.source || '';
    source.textContent = photo.author || photo.sourceLabel || '';
    const license = $('photo-license');
    license.hidden = !photo.licenseUrl;
    license.href = photo.licenseUrl || '';
    license.textContent = photo.license ? photo.license + ' · WebP' : '';
  }

  function stepPhoto(offset) {
    const photos = visits[selected.id]?.photos || [];
    if (photos.length < 2) return;
    photoIndex = (photoIndex + offset + photos.length) % photos.length;
    drawPhoto();
  }

  function refreshVisitText() {
    const copy = visitText();
    const rail = /地鐵|地铁|\d\s*号线|\d\s*號線/.test(visits[selected.id]?.transit || selected.metro);
    $('place-transit-label').textContent = rail ? copy.metro : copy.arrival;
    $('place-transit-action').textContent = rail ? copy.askMetro : copy.askArrival;
    $('photo-prev').setAttribute('aria-label', copy.previousPhoto);
    $('photo-next').setAttribute('aria-label', copy.nextPhoto);
  }

  function drawVisit(visit) {
    $('place-description').textContent = visit.description || selected.description;
    $('place-tickets').hidden = !visit.tickets;
    $('place-ticket-value').textContent = visit.tickets || '';
    $('place-hours').hidden = !visit.hours;
    $('place-hours-value').textContent = visit.hours || '';
    $('place-metro').textContent = visit.transit || selected.metro;
    const location = visit.address || selected.address;
    const address = $('place-address');
    address.hidden = !location;
    address.textContent = location ? (selected.mapReference ? '位置参考 · ' : '地址 · ') + location : '';
    $('place-note').hidden = Boolean(visit.hours) || !selected.closedMonday;
    const original = selected.source || (selected.sourcePage ? '《2026武汉旅游产品手册》第 ' + selected.sourcePage + ' 页' : '');
    const sources = visit.sources || (original ? [{ name: original, url: selected.sourceUrl }] : []);
    const sourceLabel = $('place-source');
    sourceLabel.hidden = !sources.length;
    sourceLabel.replaceChildren();
    for (const [index, source] of sources.entries()) {
      if (index) sourceLabel.append(' · ');
      if (source.url) {
        const link = document.createElement('a');
        link.href = source.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = source.name + ' ↗';
        sourceLabel.append(link);
      } else sourceLabel.append(source.name);
    }
    refreshVisitText();
    drawPhoto();
  }

  function drawSelection() {
    itinerary.dataset.tone = detail.dataset.tone = tour.id;
    for (const button of areas.children) {
      if (button.dataset.tour) button.setAttribute('aria-pressed', String(button.dataset.tour === tour.id));
    }
    for (const button of landmarkLayer.children) {
      button.setAttribute('aria-pressed', String(button.dataset.landmark === selected.id));
    }
    for (const button of steps.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.scenicPlace === selected.id));
    }
    for (const button of results.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.catalogPlace === selected.id));
    }

    const position = routeStops().indexOf(selected);
    const label = [selected.town];
    if (position >= 0 && orderedRoute()) label.unshift('第 ' + (position + 1) + ' 站');
    if (selected.type === 'campus') label.push('SPU 社区');
    $('place-label').textContent = label.join(' · ');
    $('place-name').textContent = displayName(selected);
    $('chat-destination-name').textContent = selected.shortName || displayName(selected);
    $('place-icon').innerHTML = symbol(selected.id);
    drawVisit(visits[selected.id] || {});

    const poi = selected.amapPoi;
    const destination = new URL(poi ? 'https://uri.amap.com/marker' : 'https://uri.amap.com/search');
    const query = poi ? { poiid: poi } : {
      keyword: selected.navigation || selected.name,
      city: '武汉',
      view: 'map'
    };
    destination.search = new URLSearchParams({
      ...query,
      src: 'xiaowu_wuhan_guide',
      callnative: '1'
    }).toString();
    navigation.href = destination.href;
    $('amap-place').hidden = !poi;
    $('amap-search').hidden = Boolean(poi);
    updateBookmark();
  }

  function drawRoute() {
    const placesOnRoute = routeStops();
    const numbered = orderedRoute();
    $('route-name').textContent = customStops.length ? '行程站点' : tour.name;
    $('stop-count').textContent = placesOnRoute.length + (numbered ? ' 站' : ' 处');
    $('route-summary').textContent = customStops.length ? '点选当天的站点，查看到达方式。' : tour.description;
    steps.setAttribute('aria-label', numbered ? '游览顺序' : '片区景点');
    steps.dataset.numbered = String(numbered);
    steps.innerHTML = placesOnRoute.map((place, index) =>
      '<li><button class="scenic-stop" type="button" aria-controls="scenic-place" ' +
        'data-scenic-place="' + escapeHtml(place.id) + '"><span class="scenic-step" aria-hidden="true">' +
        (numbered ? index + 1 : symbol(place.id)) + '</span><span>' + escapeHtml(displayName(place)) + '</span></button></li>'
    ).join('');
    drawSelection();
  }

  function reflectSelection() {
    const params = new URLSearchParams();
    params.set('scope', scope);
    if (customStops.length) params.set('stops', customStops.map(place => place.id).join(','));
    else params.set('tour', tour.id);
    params.set('place', selected.id);
    if (listing) params.set('catalog', '1');
    history.replaceState(history.state, '', '#map?' + params.toString());
  }

  function restorePlace() {
    if (detail.parentElement !== detailSlot) detailSlot.append(detail);
    detailSlot.style.minHeight = '';
  }

  function dismiss() {
    if (sheet.open) sheet.close();
    restorePlace();
  }

  function presentPlace(event) {
    if (mobile.matches) {
      detailSlot.style.minHeight = detailSlot.offsetHeight + 'px';
      $('sheet-body').append(detail);
      $('sheet-body').scrollTop = 0;
      sheet.showModal();
    } else if (event?.detail === 0) {
      $('place-name').focus({ preventScroll: true });
    }
  }
  $('chat-destination').addEventListener('click', () => {
    if (mobile.matches) presentPlace();
    else {
      $('place-name').focus({ preventScroll: true });
      detail.scrollIntoView({ block: 'nearest' });
    }
  });
  $('close').addEventListener('click', dismiss);
  $('photo-prev').addEventListener('click', () => stepPhoto(-1));
  $('photo-next').addEventListener('click', () => stepPhoto(1));
  $('place-ask').addEventListener('click', event => onAskPlace(selected, false, event.currentTarget));
  $('place-transit').addEventListener('click', event => onAskPlace(selected, true, event.currentTarget));
  sheet.addEventListener('close', restorePlace);
  sheet.addEventListener('click', event => {
    if (event.target !== sheet) return;
    const { left, right, top } = sheet.getBoundingClientRect();
    if (event.clientY < top || event.clientX < left || event.clientX > right) dismiss();
  });
  mobile.addEventListener('change', event => { if (!event.matches) dismiss(); });

  function chooseScope(nextScope) {
    if (filter.value !== 'all' && !matchingMarkers(nextScope).length) filter.value = 'all';
    const keepPlace = listing && byPlace.get(selected.id)?.scope === nextScope &&
      (filter.value === 'all' || placeKind(selected) === filter.value);
    setCatalogue(false);
    customStops = [];
    if (!keepPlace) {
      tour = nextScope === 'wide' ? outerTours[0] : urbanTours[0];
      const match = filter.value === 'all' ? null : matchingMarkers(nextScope)[0];
      if (match) tour = byPlace.get(match.id);
      selected = byId.get(match ? match.id : tour.featured);
    }
    detailSlot.before(itinerary);
    drawRoute();
    showScope(nextScope, keepPlace ? artworkById.get(selected.id) : undefined);
    reflectSelection();
  }

  scopes.addEventListener('click', event => {
    const button = event.target.closest('[data-scenic-scope]');
    if (button && (listing || button.dataset.scenicScope !== scope)) chooseScope(button.dataset.scenicScope);
  });
  function showPlaceOnMap() {
    dismiss();
    if (filter.value !== 'all' && filter.value !== placeKind(selected)) filter.value = 'all';
    setCatalogue(false);
    showScope(tour.scope, artworkById.get(selected.id));
    reflectSelection();
  }

  listToggle.addEventListener('click', () => {
    if (!listing) {
      setCatalogue(true);
    } else if (selected !== catalogueStart.place) {
      showPlaceOnMap();
    } else {
      setCatalogue(false);
      if (filter.value !== catalogueStart.filter) applyMapFilter();
    }
    reflectSelection();
  });
  locate.addEventListener('click', () => {
    showPlaceOnMap();
    const viewport = $('viewport');
    viewport.scrollIntoView({ block: 'nearest' });
    viewport.focus({ preventScroll: true });
  });
  search.addEventListener('input', drawCatalogue);

  function applyMapFilter() {
    if (filter.value === 'all') showScope(scope);
    else chooseScope(matchingMarkers(scope).length ? scope : (scope === 'urban' ? 'wide' : 'urban'));
  }

  filter.addEventListener('change', () => {
    if (listing) drawCatalogue();
    else applyMapFilter();
  });

  areas.addEventListener('click', event => {
    if (event.target.closest('[data-open-scope]')) {
      chooseScope('urban');
      $('viewport').focus({ preventScroll: true });
      return;
    }
    const button = event.target.closest('[data-tour]');
    if (!button) return;
    const nextTour = tours.find(area => area.id === button.dataset.tour);
    tour = nextTour;
    customStops = [];
    selected = byId.get(tour.featured);
    if (scope === 'wide') {
      detailSlot.before(itinerary);
      drawRoute();
      showScope(scope, regionFocus(tour));
      if (event.detail === 0) $('viewport').focus({ preventScroll: true });
    } else {
      itinerary.before(detailSlot);
      drawRoute();
      presentPlace(event);
    }
    reflectSelection();
  });

  function selectPlace(place, event, fromMap) {
    const nextTour = byPlace.get(place.id) || tour;
    const leavingTrip = customStops.length && !customStops.includes(place);
    const routeChanged = leavingTrip || (!customStops.length && nextTour !== tour);
    if (leavingTrip) customStops = [];
    selected = place;
    tour = nextTour;
    if (fromMap || listing) itinerary.before(detailSlot);
    if (routeChanged) drawRoute();
    else drawSelection();
    const differentKind = filter.value !== 'all' && placeKind(place) !== filter.value;
    if (!listing && (differentKind || scope !== tour.scope || !fromMap || leavingTrip)) {
      if (differentKind) filter.value = 'all';
      showScope(tour.scope, artworkById.get(place.id));
    }
    reflectSelection();
    presentPlace(event);
  }

  landmarkLayer.addEventListener('click', event => {
    const button = event.target.closest('[data-landmark]');
    if (button) selectPlace(byId.get(button.dataset.landmark), event, true);
  });

  steps.addEventListener('click', event => {
    const button = event.target.closest('[data-scenic-place]');
    if (button) selectPlace(byId.get(button.dataset.scenicPlace), event, false);
  });
  results.addEventListener('click', event => {
    const button = event.target.closest('[data-catalog-place]');
    if (button) selectPlace(byId.get(button.dataset.catalogPlace), event, false);
  });

  function open({ placeId, tourId, scopeId, routeIds, showCatalogue }) {
    dismiss();
    filter.value = 'all';
    setCatalogue(false);
    customStops = [...new Set(routeIds)].map(id => byId.get(id)).filter(Boolean);
    const requestedPlace = byId.get(placeId);
    const requestedTour = tours.find(area => area.id === tourId);
    const defaultTour = scopeId === 'urban' ? urbanTours[0] : outerTours[0];
    if (customStops.length) {
      selected = customStops.includes(requestedPlace) ? requestedPlace : customStops[0];
      tour = byPlace.get(selected.id) || defaultTour;
    } else {
      tour = byPlace.get(placeId) || requestedTour || defaultTour;
      selected = requestedPlace || byId.get(tour.featured);
    }
    if (requestedPlace && !tourId && !customStops.length) itinerary.before(detailSlot);
    else detailSlot.before(itinerary);
    drawRoute();
    let focus;
    if (customStops.length) focus = requestedPlace ? artworkById.get(selected.id) : routeFocus();
    else if (requestedPlace) focus = artworkById.get(selected.id);
    else if (requestedTour?.scope === 'wide' && tour.scope === 'wide' && !customStops.length) focus = regionFocus(tour);
    showScope(tour.scope, focus);
    if (showCatalogue) setCatalogue(true);
  }

  return { open, updateBookmark, dismiss, presentSelection: presentPlace, selectedPlace: () => selected,
    refreshLanguage() {
      refreshVisitText();
      if (listing) drawCatalogue();
    }
  };
}


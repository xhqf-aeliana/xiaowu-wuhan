'use strict';

function createScenicViewport({ frame, scene, zoomIn, zoomOut, reset }) {
  const fullView = { zoom: 1, x: .5, y: .5 };
  const startingView = { zoom: 1.2, x: .5, y: .5 };
  const maxZoom = 3.2;
  const detailZoom = 1.6;
  const zoomStep = 1.42;
  const markerPadding = 7;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const limitZoom = value => clamp(value, fullView.zoom, maxZoom);
  const pointers = new Map();
  let width = 0;
  let height = 0;
  let size = 0;
  let view = startingView;
  let nextFrame = 0;
  let previousGesture;
  let dragging = false;
  let skipClick = false;
  let atlas = { overview: [], landmarks: [] };

  function paint() {
    nextFrame = 0;
    const span = size * view.zoom;
    const left = width / 2 - view.x * span;
    const top = height / 2 - view.y * span;
    scene.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0) scale(' + view.zoom + ')';
    scene.style.setProperty('--map-scale', view.zoom);
    const detailed = view.zoom >= (atlas.detailZoom ?? detailZoom);
    const visibleMarkers = [];
    for (const [markers, visible] of [[atlas.overview, !detailed], [atlas.landmarks, detailed]]) {
      for (const { x, y, button } of markers) {
        const screenX = left + x * span;
        const screenY = top + y * span;
        button.hidden = !visible || screenX < 0 || screenX > width || screenY < 0 || screenY > height;
        if (!button.hidden) visibleMarkers.push({ button, screenX, screenY });
      }
    }
    const markerPositions = visibleMarkers.map(({ button, screenX, screenY }) => {
      const halfWidth = button.offsetWidth / 2;
      const halfHeight = button.offsetHeight / 2;
      const fitX = clamp(screenX, halfWidth + markerPadding, width - halfWidth - markerPadding);
      const fitY = clamp(screenY, halfHeight + markerPadding, height - halfHeight - markerPadding);
      const tip = clamp(screenX - fitX, -halfWidth + 10, halfWidth - 10);
      return { button, fitX, fitY, tip, halfWidth, halfHeight };
    });
    if (detailed) {
      markerPositions.sort((a, b) =>
        Number(b.button.getAttribute('aria-pressed') === 'true') - Number(a.button.getAttribute('aria-pressed') === 'true'));
    }
    const placed = [];
    for (const marker of markerPositions) {
      const { button, fitX, fitY, tip, halfWidth, halfHeight } = marker;
      const overlaps = detailed && placed.some(other =>
        Math.abs(fitX - other.fitX) < halfWidth + other.halfWidth + 3 &&
        Math.abs(fitY - other.fitY) < halfHeight + other.halfHeight + 3);
      button.style.visibility = overlaps ? 'hidden' : '';
      if (!overlaps) placed.push(marker);
      button.style.setProperty('--marker-x', fitX + 'px');
      button.style.setProperty('--marker-y', fitY + 'px');
      button.style.setProperty('--marker-tip', tip + 'px');
    }
    zoomIn.disabled = view.zoom >= maxZoom;
    zoomOut.disabled = view.zoom <= fullView.zoom;
  }

  function setView({ zoom, x, y }) {
    zoom = limitZoom(zoom);
    const span = size * zoom;
    const guardX = Math.min(.5, width / (2 * span)) || 0;
    const guardY = Math.min(.5, height / (2 * span)) || 0;
    view = { zoom, x: clamp(x, guardX, 1 - guardX), y: clamp(y, guardY, 1 - guardY) };
    if (size && !nextFrame) nextFrame = requestAnimationFrame(paint);
  }

  function moveAnchor(zoom, from, to = from) {
    zoom = limitZoom(zoom);
    setView({
      zoom,
      x: view.x + (from.x - width / 2) / (size * view.zoom) - (to.x - width / 2) / (size * zoom),
      y: view.y + (from.y - height / 2) / (size * view.zoom) - (to.y - height / 2) / (size * zoom)
    });
  }

  function zoomFromCenter(factor) {
    setView({ ...view, zoom: view.zoom * factor });
  }

  new ResizeObserver(([entry]) => {
    const rect = entry.contentRect;
    if (!rect.width || !rect.height) return;
    width = rect.width;
    height = rect.height;
    size = Math.max(width, height);
    scene.style.width = scene.style.height = size + 'px';
    setView(view);
  }).observe(frame);

  function sampleGesture() {
    const [first, second] = pointers.values();
    return second ? {
      x: (first.x + second.x) / 2,
      y: (first.y + second.y) / 2,
      distance: Math.hypot(first.x - second.x, first.y - second.y)
    } : first;
  }

  function startDrag() {
    dragging = skipClick = true;
    frame.setAttribute('data-dragging', '');
    for (const id of pointers.keys()) frame.setPointerCapture(id);
  }

  frame.addEventListener('pointerdown', event => {
    if (!size || pointers.size === 2 || (event.pointerType === 'mouse' && event.button !== 0)) return;
    if (!pointers.size) {
      skipClick = false;
      if (!event.target.closest('button')) frame.setPointerCapture(event.pointerId);
    }
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    previousGesture = sampleGesture();
    if (pointers.size === 2) startDrag();
  });

  frame.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const next = sampleGesture();
    if (!dragging) {
      if (Math.hypot(next.x - previousGesture.x, next.y - previousGesture.y) < 6) return;
      startDrag();
    }
    const origin = frame.getBoundingClientRect();
    const factor = previousGesture.distance && next.distance ? next.distance / previousGesture.distance : 1;
    moveAnchor(
      view.zoom * factor,
      { x: previousGesture.x - origin.left, y: previousGesture.y - origin.top },
      { x: next.x - origin.left, y: next.y - origin.top }
    );
    previousGesture = next;
  });

  function endPointer(event) {
    if (!pointers.delete(event.pointerId)) return;
    previousGesture = sampleGesture();
    if (!pointers.size) {
      dragging = false;
      frame.removeAttribute('data-dragging');
    }
  }

  frame.addEventListener('pointerup', endPointer);
  frame.addEventListener('pointercancel', endPointer);
  frame.addEventListener('pointerleave', event => {
    if (!dragging && event.pointerType === 'mouse') endPointer(event);
  });
  frame.addEventListener('lostpointercapture', event => {
    if (event.target === frame) endPointer(event);
  });
  frame.addEventListener('click', event => {
    if (skipClick && event.detail > 0) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, { capture: true });

  frame.addEventListener('wheel', event => {
    if (!size || !event.deltaY) return;
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1;
    const zoom = limitZoom(view.zoom * Math.exp(clamp(-event.deltaY * units * .002, -.46, .46)));
    if (zoom === view.zoom && !event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const origin = frame.getBoundingClientRect();
    moveAnchor(zoom, { x: event.clientX - origin.left, y: event.clientY - origin.top });
  }, { passive: false });

  const arrowDirections = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  frame.addEventListener('keydown', event => {
    if (event.target !== frame || event.altKey || event.ctrlKey || event.metaKey) return;
    const direction = arrowDirections[event.key];
    if (direction) {
      const distance = .15 / view.zoom;
      setView({ ...view, x: view.x + direction[0] * distance, y: view.y + direction[1] * distance });
    } else if (event.key === '+' || event.key === '=') zoomFromCenter(zoomStep);
    else if (event.key === '-') zoomFromCenter(1 / zoomStep);
    else if (event.key === '0') setView(fullView);
    else return;
    event.preventDefault();
  });

  zoomIn.addEventListener('click', () => zoomFromCenter(zoomStep));
  zoomOut.addEventListener('click', () => zoomFromCenter(1 / zoomStep));
  reset.addEventListener('click', () => setView(fullView));

  return {
    open(nextAtlas, focus) {
      if (atlas !== nextAtlas) {
        for (const {button} of [...atlas.overview, ...atlas.landmarks]) button.hidden = true;
        atlas = nextAtlas;
      }
      setView(focus ? { x: focus.x, y: focus.y, zoom: focus.zoom || 2 } :
        { ...startingView, zoom: atlas.startingZoom || startingView.zoom });
    }
  };
}

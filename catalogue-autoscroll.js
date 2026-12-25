(function () {
  'use strict';

  var SPEED_PX_PER_SECOND = 40;
  var SCROLL_DELTA_THRESHOLD_PX = 30;
  var BOTTOM_THRESHOLD_PX = 4;
  var POLL_INTERVAL_MS = 500;
  var START_DELAY_MS = 2000;

  var SCROLL_KEYS = {
    ArrowUp: true,
    ArrowDown: true,
    ArrowLeft: true,
    ArrowRight: true,
    PageUp: true,
    PageDown: true,
    Home: true,
    End: true,
    ' ': true,
    Spacebar: true
  };

  var INTERACTIVE_SELECTOR =
    'a, button, input, textarea, select, label, audio, video, [role="button"], [contenteditable="true"], [contenteditable=""]';

  function isInteractiveElement(target) {
    if (!target) return false;
    if (target.isContentEditable) return true;
    if (typeof target.closest === 'function') {
      return Boolean(target.closest(INTERACTIVE_SELECTOR));
    }
    return false;
  }

  function getComputedOverflowY(element) {
    if (!element || typeof window === 'undefined' || !window.getComputedStyle) return '';
    try {
      return window.getComputedStyle(element).overflowY || '';
    } catch {
      return '';
    }
  }

  function findScrollTarget() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return null;

    var se = document.scrollingElement || document.documentElement || document.body;
    var docEl = document.documentElement;
    var body = document.body;
    var innerH = window.innerHeight || 0;

    var docOverflowY = getComputedOverflowY(docEl);
    var bodyOverflowY = getComputedOverflowY(body);
    var isDocHidden = docOverflowY === 'hidden' || bodyOverflowY === 'hidden';

    if (se && (se.scrollHeight - innerH > 40) && !isDocHidden) {
      return {
        isWindow: true,
        element: se,
        getScrollTop: function () {
          return window.pageYOffset || (docEl ? docEl.scrollTop : 0) || (body ? body.scrollTop : 0) || 0;
        },
        setScrollTop: function (top) {
          window.scrollTo(0, top);
          if (docEl) docEl.scrollTop = top;
          if (body) body.scrollTop = top;
        },
        getMaxScroll: function () {
          return Math.max(0, se.scrollHeight - innerH);
        },
        getScrollHeight: function () {
          return se.scrollHeight;
        }
      };
    }

    var all = document.querySelectorAll('*');
    var best = null;
    var maxScrollHeight = -1;

    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var ov = getComputedOverflowY(el);
      if (ov === 'auto' || ov === 'scroll') {
        var diff = el.scrollHeight - el.clientHeight;
        if (diff > 40 && el.clientHeight >= 0.5 * innerH) {
          if (el.scrollHeight > maxScrollHeight) {
            maxScrollHeight = el.scrollHeight;
            best = el;
          }
        }
      }
    }

    if (best) {
      return {
        isWindow: false,
        element: best,
        getScrollTop: function () {
          return best.scrollTop;
        },
        setScrollTop: function (top) {
          best.scrollTop = top;
        },
        getMaxScroll: function () {
          return Math.max(0, best.scrollHeight - best.clientHeight);
        },
        getScrollHeight: function () {
          return best.scrollHeight;
        }
      };
    }

    return null;
  }

  var state = {
    hasStarted: false,
    isPaused: false,
    reachedBottom: false,
    expectedPos: 0,
    target: null,
    pollTimer: null,
    delayTimer: null,
    animFrameId: null,
    lastTime: null,
    options: null
  };

  function pause() {
    if (state.reachedBottom) return;
    state.isPaused = true;
    state.lastTime = null;
    if (state.animFrameId) {
      window.cancelAnimationFrame(state.animFrameId);
      state.animFrameId = null;
    }
  }

  function resume() {
    if (state.reachedBottom) return;
    if (!state.target) return;
    state.isPaused = false;
    state.expectedPos = state.target.getScrollTop();
    state.lastTime = null;
    if (!state.animFrameId) {
      state.animFrameId = window.requestAnimationFrame(step);
    }
  }

  function step(now) {
    if (state.reachedBottom) return;
    if (state.isPaused) {
      state.lastTime = null;
      state.animFrameId = null;
      return;
    }

    if (state.lastTime === null) {
      state.lastTime = now;
      state.expectedPos = state.target.getScrollTop();
      state.animFrameId = window.requestAnimationFrame(step);
      return;
    }

    var deltaMs = now - state.lastTime;
    state.lastTime = now;
    if (deltaMs <= 0) {
      state.animFrameId = window.requestAnimationFrame(step);
      return;
    }
    if (deltaMs > 200) {
      deltaMs = 200;
    }

    var currentPos = state.target.getScrollTop();
    if (Math.abs(currentPos - state.expectedPos) > SCROLL_DELTA_THRESHOLD_PX) {
      pause();
      return;
    }

    var speed = (state.options && typeof state.options.speed === 'number')
      ? state.options.speed
      : SPEED_PX_PER_SECOND;

    var deltaPx = (speed * deltaMs) / 1000;
    state.expectedPos += deltaPx;
    var maxScroll = state.target.getMaxScroll();

    if (state.expectedPos >= maxScroll - BOTTOM_THRESHOLD_PX) {
      state.target.setScrollTop(maxScroll);
      state.reachedBottom = true;
      state.isPaused = true;
      state.animFrameId = null;
      return;
    }

    state.target.setScrollTop(state.expectedPos);
    state.animFrameId = window.requestAnimationFrame(step);
  }

  function startAutoScroll(target) {
    state.target = target;
    state.hasStarted = true;
    state.isPaused = false;
    state.expectedPos = target.getScrollTop();
    state.lastTime = null;
    if (state.animFrameId) {
      window.cancelAnimationFrame(state.animFrameId);
    }
    state.animFrameId = window.requestAnimationFrame(step);
  }

  function handleWheel() {
    if (!state.reachedBottom && state.hasStarted) {
      pause();
    }
  }

  function handleTouchMove() {
    if (!state.reachedBottom && state.hasStarted) {
      pause();
    }
  }

  function handleKeyDown(e) {
    if (e && SCROLL_KEYS[e.key] && !state.reachedBottom && state.hasStarted) {
      pause();
    }
  }

  function handleClick(e) {
    if (!state.hasStarted || state.reachedBottom) return;

    var target = e ? e.target : null;
    if (isInteractiveElement(target)) {
      pause();
      return;
    }

    if (state.isPaused) {
      resume();
    } else {
      pause();
    }
  }

  var eventsBound = false;
  function bindEvents() {
    if (eventsBound) return;
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('click', handleClick);
    eventsBound = true;
  }

  function unbindEvents() {
    if (!eventsBound) return;
    window.removeEventListener('wheel', handleWheel);
    window.removeEventListener('touchmove', handleTouchMove);
    window.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('click', handleClick);
    eventsBound = false;
  }

  function stop() {
    if (state.pollTimer) {
      clearInterval(state.pollTimer);
      state.pollTimer = null;
    }
    if (state.delayTimer) {
      clearTimeout(state.delayTimer);
      state.delayTimer = null;
    }
    if (state.animFrameId) {
      window.cancelAnimationFrame(state.animFrameId);
      state.animFrameId = null;
    }
    unbindEvents();
    state.hasStarted = false;
    state.isPaused = false;
    state.reachedBottom = false;
    state.target = null;
    state.lastTime = null;
  }

  function init(options) {
    stop();
    state.options = options || {};

    if (typeof window !== 'undefined' && window.matchMedia) {
      try {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          return;
        }
      } catch {
        // Ignore matchMedia errors
      }
    }

    bindEvents();

    var pollInterval = (state.options && typeof state.options.pollIntervalMs === 'number')
      ? state.options.pollIntervalMs
      : POLL_INTERVAL_MS;
    var delayMs = (state.options && typeof state.options.delayMs === 'number')
      ? state.options.delayMs
      : START_DELAY_MS;

    function checkAndSchedule() {
      // TASK-1202: mẫu lật trang tự trình diễn (mở thiệp, lật từng trang) thay cho cuộn dọc.
      if (typeof window.THIEP_CATALOGUE_TOUR === 'function') {
        if (state.pollTimer) {
          clearInterval(state.pollTimer);
          state.pollTimer = null;
        }
        unbindEvents();
        state.delayTimer = setTimeout(function () {
          state.delayTimer = null;
          try { window.THIEP_CATALOGUE_TOUR(); } catch (e) { /* mẫu tự lo */ }
        }, delayMs);
        return true;
      }
      var t = findScrollTarget();
      if (t) {
        if (state.pollTimer) {
          clearInterval(state.pollTimer);
          state.pollTimer = null;
        }
        state.target = t;
        state.delayTimer = setTimeout(function () {
          state.delayTimer = null;
          startAutoScroll(t);
        }, delayMs);
        return true;
      }
      return false;
    }

    if (!checkAndSchedule()) {
      state.pollTimer = setInterval(function () {
        checkAndSchedule();
      }, pollInterval);
    }
  }

  if (typeof window !== 'undefined') {
    window.__thiepCatalogueAutoScroll = {
      SPEED_PX_PER_SECOND: SPEED_PX_PER_SECOND,
      findScrollTarget: findScrollTarget,
      isInteractiveElement: isInteractiveElement,
      init: init,
      start: function (options) {
        init(options);
      },
      stop: stop,
      pause: pause,
      resume: resume,
      getState: function () {
        return {
          hasStarted: state.hasStarted,
          isPaused: state.isPaused,
          reachedBottom: state.reachedBottom,
          expectedPos: state.expectedPos,
          target: state.target
        };
      }
    };

    if (!window.__THIEP_AUTOSCROLL_MANUAL_START__) {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
          init();
        });
      } else {
        init();
      }
    }
  }
})();

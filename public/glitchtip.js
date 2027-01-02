(function () {
  var el = document.currentScript;
  if (!el) return;
  var projectId = el.getAttribute('data-project-id');
  var key = el.getAttribute('data-sentry-key');
  if (!projectId || !key) return;
  var endpoint = 'https://errors.builtbytushar.tech/api/' + projectId + '/store/?sentry_version=7&sentry_key=' + key;
  var sent = 0;

  function eventId() {
    var s = '';
    for (var i = 0; i < 32; i++) s += Math.floor(Math.random() * 16).toString(16);
    return s;
  }

  function send(message, level, extra) {
    if (sent >= 10) return;
    sent += 1;
    try {
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          event_id: eventId(),
          timestamp: Date.now() / 1000,
          platform: 'javascript',
          level: level || 'error',
          environment: 'production',
          message: String(message || 'Unknown error').slice(0, 1000),
          request: { url: location.href },
          extra: extra || {},
        }),
      }).catch(function () {});
    } catch (_) {}
  }

  window.addEventListener('error', function (e) {
    send(e.message || 'Script error', 'error', {
      filename: e.filename,
      lineno: e.lineno,
      colno: e.colno,
      stack: e.error && e.error.stack ? String(e.error.stack).slice(0, 3000) : undefined,
    });
  });

  window.addEventListener('unhandledrejection', function (e) {
    var reason = e.reason;
    var msg = reason && reason.message ? reason.message : String(reason || 'Unhandled rejection');
    send(msg, 'error', {
      stack: reason && reason.stack ? String(reason.stack).slice(0, 3000) : undefined,
    });
  });
})();

(function () {
  'use strict';

  var form = document.getElementById('interview-unlock-form');
  var content = document.getElementById('interview-content');
  var status = document.getElementById('interview-gate-status');
  if (!form || !content || !status) return;

  var storageKey = 'interview-access-granted';
  var passwordHash = 'fcddf1d09deb85edbb3f106125a95c0d147c8c8ebe3dc71b189f476d4a420deb';

  function unlock() {
    content.hidden = false;
    form.closest('.interview-gate').hidden = true;
  }

  if (sessionStorage.getItem(storageKey) === 'true') unlock();

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    status.textContent = '';

    if (!window.crypto || !window.crypto.subtle) {
      status.textContent = 'Password check is unavailable in this browser context. Open the site over HTTPS and try again.';
      return;
    }

    var passphrase = document.getElementById('interview-passphrase').value;
    window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(passphrase))
      .then(function (digest) {
        var actualHash = Array.prototype.map.call(new Uint8Array(digest), function (byte) {
          return byte.toString(16).padStart(2, '0');
        }).join('');

        if (actualHash !== passwordHash) {
          status.textContent = 'That passphrase does not match. Please try again.';
          return;
        }

        sessionStorage.setItem(storageKey, 'true');
        unlock();
      })
      .catch(function () {
        status.textContent = 'The passphrase could not be checked. Please refresh the page and try again.';
      });
  });
})();

(function () {
  'use strict';

  var form = document.getElementById('interview-unlock-form');
  var content = document.getElementById('interview-content');
  var status = document.getElementById('interview-gate-status');
  if (!form || !content || !status) return;

  var gate = form.closest('.interview-gate');
  var protectedPanel = content.closest('.interview-protected');
  var storageKey = 'interview-access-granted';
  var passwordHash = '02540942346fdfbf21a94f8b823af2ae315f20cb71721c2cc6e205097d560840';

  function unlock() {
    content.removeAttribute('aria-hidden');
    protectedPanel.classList.remove('is-locked');
    gate.hidden = true;
  }

  try {
    if (sessionStorage.getItem(storageKey) === 'true') unlock();
  } catch (error) {
    status.textContent = 'This browser cannot remember the unlocked state. You can still enter the password on this page.';
  }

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

        try {
          sessionStorage.setItem(storageKey, 'true');
        } catch (error) {
          status.textContent = 'Access unlocked, but this browser could not remember it for other Interview pages.';
        }
        unlock();
      })
      .catch(function () {
        status.textContent = 'The passphrase could not be checked. Please refresh the page and try again.';
      });
  });
})();

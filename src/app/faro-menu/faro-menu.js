import { FARO_HTML, FARO_CSS } from '../generated-templates.js';

// Runs inside the existing game iframe. The host game owns Start and Home;
// this component only renders the entrance and manages its controls disclosure.
export function bindFaroIntro(panel, overlay, html, listen, getMode) {
  panel.innerHTML = html;
  overlay.hidden = false;
  const toggle = panel.querySelector('[data-faro-controls]');
  const controls = panel.querySelector('#faro-intro-controls');
  function toggleControls() {
    if (getMode() !== 'intro' || toggle.disabled) return;
    controls.hidden = !controls.hidden;
    toggle.setAttribute('aria-expanded', String(!controls.hidden));
  }
  listen(toggle, 'click', toggleControls);
  listen(panel.ownerDocument.defaultView, 'keydown', event => {
    if (event.key === 'Escape' && !event.repeat && getMode() === 'intro') {
      event.preventDefault();
      toggleControls();
    }
  });
}

// Serialize the isolated component so the Angular and standalone versions
// share exactly the same HTML, CSS and behaviour in the module document.
export function faroIntroBridge() {
  const html = JSON.stringify(FARO_HTML).replace(/</g, '\\u003c');
  return '<style>' + FARO_CSS + '</style><script>window.__NSP_MOUNT_FARO_MENU=(panel,overlay,listen,getMode)=>(' +
    bindFaroIntro.toString() + ')(panel,overlay,' + html + ',listen,getMode);<\/script>';
}

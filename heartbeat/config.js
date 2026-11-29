/*
 * Settings for the Heartbeat for the Emirates page.
 *
 * apiBase
 *   ''                       the counter server serves this page itself (same origin)
 *   'https://beats.example'  the page is hosted elsewhere (e.g. GitHub Pages) and the
 *                            server runs on another domain; add this page's origin to
 *                            the server's ALLOWED_ORIGINS.
 *   If the server cannot be reached the page switches to a clearly labelled demo mode
 *   that only counts in this browser.
 *
 * anthemUrl
 *   Path or URL of an officially licensed recording of the national anthem, played at
 *   the 300,000 moment. The repository ships no anthem recording: add the file the
 *   organisers are licensed to use (e.g. 'media/anthem.mp3') and set its path here.
 */
window.HEARTBEAT_CONFIG = {
  apiBase: '',
  goal: 300000,
  anthemUrl: '',
};

/* Android WebView host bridge.
 *
 * The desktop app talks to WPF through window.chrome.webview. On Android the
 * same protocol is provided by a small JavaScript interface named AndroidHost.
 * This shim is inert on the desktop, so index.html can load it everywhere.
 */
(function (global) {
  'use strict';

  if (!global.AndroidHost || (global.chrome && global.chrome.webview)) return;

  const listeners = [];

  const webview = {
    addEventListener(type, callback) {
      if (type === 'message' && typeof callback === 'function') listeners.push(callback);
    },

    removeEventListener(type, callback) {
      if (type !== 'message') return;
      const index = listeners.indexOf(callback);
      if (index >= 0) listeners.splice(index, 1);
    },

    postMessage(message) {
      try {
        global.AndroidHost.postMessage(JSON.stringify(message));
      } catch (error) {
        console.error('Android host bridge failed', error);
      }
    },

    __receive(message) {
      for (const callback of listeners.slice()) {
        try {
          callback({ data: message });
        } catch (error) {
          console.error('Android host listener failed', error);
        }
      }
    }
  };

  global.chrome = global.chrome || {};
  global.chrome.webview = webview;
})(typeof window !== 'undefined' ? window : globalThis);

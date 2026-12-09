(function(global) {
  const JQUERY_CDN = 'https://code.jquery.com/jquery-3.7.1.min.js';

  // Configurable flags
  const rubixConfig = {
    exposePublicMethods: true,
    exposePrivateMethods: false,
    exposeStaticProperties: true
  };

  // Asset registry
  const assetRegistry = new Map(); // key: URL, value: { type, element }

  function getType(url) {
    return url.endsWith('.css') ? 'css' : url.endsWith('.js') ? 'js' : null;
  }

  function createElement(url, type) {
    if (type === 'js') {
      const script = document.createElement('script');
      script.src = url;
      script.async = false;
      return script;
    } else if (type === 'css') {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      return link;
    }
    return null;
  }

  function loadSingleAsset(url, options = {}, callback) {
    const type = getType(url);
    if (!type) return console.error(`Unknown asset type: ${url}`);

    const cached = assetRegistry.get(url);

    if (cached && options.cache !== false) {
      console.log(`Asset already loaded (cached): ${url}`);
      if (callback) callback();
      return;
    }

    if (cached && options.cache === false) {
      unloadSingleAsset(url);
    }

    const el = createElement(url, type);
    if (!el) return;

    el.onload = () => {
      assetRegistry.set(url, { type, element: el });
      console.log(`Asset loaded: ${url}`);
      if (callback) callback();
    };
    el.onerror = () => console.error(`Failed to load: ${url}`);

    document.head.appendChild(el);
  }

  function loadAssets(urls, options = {}, finalCallback) {
    const list = Array.isArray(urls) ? urls : [urls];
    const queue = [...list];

    function next() {
      if (queue.length === 0) {
        if (finalCallback) finalCallback();
        return;
      }
      const url = queue.shift();
      loadSingleAsset(url, options, next);
    }

    next();
  }

  function unloadSingleAsset(url) {
    const entry = assetRegistry.get(url);
    if (!entry) return;

    document.head.removeChild(entry.element);
    assetRegistry.delete(url);
    console.log(`Asset unloaded: ${url}`);
  }

  function unloadAssets(urls) {
    const list = Array.isArray(urls) ? urls : [urls];
    list.forEach(unloadSingleAsset);
  }

  function listAssets() {
    const result = [];
    assetRegistry.forEach((value, key) => {
      result.push({ url: key, type: value.type });
    });
    return result;
  }

  function copyFromJQuery(target, source, config) {
    Object.getOwnPropertyNames(source).forEach(key => {
      const value = source[key];
      const isFunction = typeof value === 'function';
      const isPrivate = key.startsWith('_');

      if (isFunction) {
        if (config.exposePublicMethods && !isPrivate) {
          target[key] = value;
        } else if (config.exposePrivateMethods && isPrivate) {
          target[key] = value;
        }
      } else {
        if (config.exposeStaticProperties) {
          target[key] = value;
        }
      }
    });
  }

  function initRubix() {
    function Rubix(selector) {
      const jq = jQuery(selector);

      const proxy = new Proxy({}, {
        get(target, prop) {
          if (prop === 'log') {
            return () => { console.log(jq); return proxy; };
          }

          if (typeof jq[prop] === 'function') {
            return function(...args) {
              const result = jq[prop](...args);
              return result === jq ? proxy : result;
            };
          }

          return jq[prop];
        }
      });

      return proxy;
    }

    // Configure Rubix
    Rubix.configure = function(newConfig = {}) {
      Object.assign(rubixConfig, newConfig);
      Object.keys(Rubix).forEach(key => {
        if (key !== 'configure' && key !== 'assets') {
          delete Rubix[key];
        }
      });
      copyFromJQuery(Rubix, jQuery, rubixConfig);
      console.log('Rubix reconfigured:', rubixConfig);
    };

    // Copy jQuery static methods/properties
    copyFromJQuery(Rubix, jQuery, rubixConfig);

    // Attach asset loader
    Rubix.assets = {
      load: loadAssets,
      unload: unloadAssets,
      list: listAssets
    };

    global.Rubix = Rubix;
    global.X = Rubix;
    console.log('Rubix initialized ✅');
  }

  if (!global.jQuery) {
    console.log('jQuery not found. Loading from CDN...');
    loadSingleAsset(JQUERY_CDN, { cache: true }, initRubix);
  } else {
    initRubix();
  }
})(window);



/*
Example Usage
Load Assets with Callback
X.assets.load([
  'https://cdn.jsdelivr.net/npm/jquery',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
], { cache: true }, () => {
  console.log('All assets loaded!');
});

Force Reload
X.assets.load('https://cdn.jsdelivr.net/npm/lodash', { cache: false }, () => {
  console.log('Lodash reloaded!');
});

Unload Assets
X.assets.unload([
  'https://cdn.jsdelivr.net/npm/jquery',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
]);

List Loaded Assets
console.log(X.assets.list());
*/
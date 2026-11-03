// Runs before any Google or X tag. Keep identical to the copy in the app's src/index.html.
//
// Opt-in consent is asked only where the law requires it before advertising cookies:
// the EU/EEA, the UK and Switzerland. The browser's time zone decides who sees the
// bar; Google's consent mode also starts those countries at "denied" by IP, so a
// visitor there with another time zone gets no Google cookies without asking. The X
// pixel has no such fallback and goes by time zone alone. Elsewhere the tags run as
// before. The ad tags never build remarketing audiences, a GPC signal counts as
// declining and overrides Accept, and the choice lives in a .cyqle.in cookie so the
// website and the app ask at most once.
export const CONSENT_SNIPPET = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
(function () {
  var OPT_IN_COUNTRIES = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'];
  var OPT_IN_ZONES = /^(Europe\\/(Amsterdam|Andorra|Athens|Berlin|Bratislava|Brussels|Bucharest|Budapest|Busingen|Copenhagen|Dublin|Gibraltar|Guernsey|Helsinki|Isle_of_Man|Jersey|Lisbon|Ljubljana|London|Luxembourg|Madrid|Malta|Mariehamn|Monaco|Nicosia|Oslo|Paris|Prague|Riga|Rome|San_Marino|Sofia|Stockholm|Tallinn|Vaduz|Vatican|Vienna|Vilnius|Warsaw|Zagreb|Zurich)|Atlantic\\/(Azores|Canary|Faroe|Madeira|Reykjavik)|Asia\\/(Famagusta|Nicosia)|Arctic\\/Longyearbyen)$/;
  var DENIED = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };
  var GRANTED = { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied', analytics_storage: 'granted' };
  var match = document.cookie.match(/(?:^|; )cyqle_consent=(granted|denied)/);
  var choice = match ? match[1] : null;
  var zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var gpc = navigator.globalPrivacyControl === true;
  var optInZone = OPT_IN_ZONES.test(zone);

  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', region: OPT_IN_COUNTRIES });
  gtag('consent', 'default', GRANTED);
  if (gpc || choice === 'denied' || (optInZone && choice !== 'granted')) {
    gtag('consent', 'update', DENIED);
  } else if (choice === 'granted') {
    gtag('consent', 'update', GRANTED);
  }

  function loadX() {
    if (window.twq) return;
    !function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments);
    },s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',
    a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');
    window.twq('config','ppfx0');
  }
  function save(value) {
    var domain = /(^|\\.)cyqle\\.in$/.test(location.hostname) ? '; Domain=.cyqle.in' : '';
    var secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = 'cyqle_consent=' + value + domain + '; Path=/; Max-Age=31536000; SameSite=Lax' + secure;
  }

  // state, reported to the broker's funnel by the app: granted | denied | gpc,
  // pending (opt-in country, not answered) or default (tags run without asking).
  window.cyqleConsent = {
    ask: !gpc && !choice && optInZone,
    state: gpc ? 'gpc' : choice || (optInZone ? 'pending' : 'default'),
    grant: function () {
      if (gpc) return;
      save('granted'); gtag('consent', 'update', GRANTED); loadX(); window.cyqleConsent.state = 'granted';
    },
    // The X pixel can't be unloaded, so a page that already loaded it reloads without it.
    deny: function () {
      save('denied'); gtag('consent', 'update', DENIED); window.cyqleConsent.state = 'denied';
      if (window.twq) location.reload();
    },
  };
  if (!gpc && (choice === 'granted' || (!choice && !optInZone))) loadX();
})();
`;

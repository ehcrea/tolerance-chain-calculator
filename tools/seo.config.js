// Settings for tools/build-pages.js (language pages, SEO tags, sitemap).
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// Load the browser translation files (i18n/*.js call I18N.add(code, dict)).
const dicts = {};
const sandbox = { I18N: { add: (code, d) => { dicts[code] = Object.assign(dicts[code] || {}, d); } } };
for (const l of ['de', 'nl', 'tr', 'es']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'i18n', l + '.js'), 'utf8'), sandbox);
}

const cfg = {
  base: 'https://tools.ehcrea.com/tolerance-chain-calculator/',
  repo: 'https://github.com/ehcrea/tolerance-chain-calculator',
  name: 'Tolerance Chain Calculator',
  ogImage: 'og-image.png',
  langs: ['en', 'de', 'nl', 'tr', 'es'],
  meta: {
    title: {
      en: 'Tolerance Chain Calculator: tolerance stack-up with worst case, RSS and Monte Carlo',
      de: 'Toleranzketten-Rechner: Toleranzanalyse mit Worst Case, RSS und Monte Carlo',
      nl: 'Tolerantieketen-calculator: tolerantieanalyse met worst case, RSS en Monte Carlo',
      tr: 'Tolerans Zinciri Hesaplayıcı: en kötü durum, RSS ve Monte Carlo ile tolerans analizi',
      es: 'Calculadora de cadenas de tolerancias: análisis worst case, RSS y Monte Carlo',
    },
    description: {
      en: 'Free online 1D tolerance stack-up calculator with ISO 286 fits, ISO 2768 general tolerances, thermal expansion, angular deviations and play. Worst case, RSS and Monte Carlo results with pass/fail, Cpk and contribution charts.',
      de: 'Kostenloser Online-Rechner für 1D-Toleranzketten mit ISO-286-Passungen, ISO-2768-Allgemeintoleranzen, Wärmeausdehnung, Winkelabweichungen und Spiel. Ergebnisse nach Worst Case, RSS und Monte Carlo mit Gut/Schlecht-Prüfung, Cpk und Beitragsdiagrammen.',
      nl: 'Gratis online calculator voor 1D-tolerantieketens met ISO 286-passingen, ISO 2768-algemene toleranties, thermische uitzetting, hoekafwijkingen en speling. Resultaten volgens worst case, RSS en Monte Carlo met goed/fout, Cpk en bijdragegrafieken.',
      tr: 'ISO 286 geçmeleri, ISO 2768 genel toleransları, ısıl genleşme, açısal sapmalar ve boşluk ile ücretsiz çevrim içi 1B tolerans zinciri hesaplayıcısı. En kötü durum, RSS ve Monte Carlo sonuçları; uygun/uygun değil, Cpk ve katkı grafikleri.',
      es: 'Calculadora gratuita en línea de cadenas de tolerancias 1D con ajustes ISO 286, tolerancias generales ISO 2768, dilatación térmica, desviaciones angulares y juego. Resultados worst case, RSS y Monte Carlo con apto/no apto, Cpk y gráficos de contribución.',
    },
  },
  featureList: ['1D tolerance stack-up', 'ISO 286 fits and ISO 2768-1 general tolerances', 'Thermal expansion, angular deviations and play', 'Worst case, RSS and Monte Carlo analysis', 'Cpk and contribution charts', 'PDF report', 'English, German, Dutch, Turkish and Spanish'],
  dict: (l) => dicts[l],
};

const guide = {
  title: {
    en: 'How tolerance chains work: interactive guide to worst case, RSS, fits and Cpk',
    de: 'So funktionieren Toleranzketten: interaktive Anleitung zu Worst Case, RSS, Passungen und Cpk',
    nl: 'Zo werken tolerantieketens: interactieve gids over worst case, RSS, passingen en Cpk',
    tr: 'Tolerans zincirleri nasıl çalışır: en kötü durum, RSS, geçmeler ve Cpk için etkileşimli rehber',
    es: 'Cómo funcionan las cadenas de tolerancias: guía interactiva de worst case, RSS, ajustes y Cpk',
  },
  description: {
    en: 'Learn tolerance stack-up with figures you can play with: worst case against RSS and Monte Carlo, ISO 286 fits, thermal expansion, tilt, Cpk, and what to change when a stack does not fit.',
    de: 'Toleranzketten verstehen mit Abbildungen zum Ausprobieren: Worst Case, RSS und Monte Carlo, ISO-286-Passungen, Wärmeausdehnung, Verkippung, Cpk und was zu tun ist, wenn es nicht passt.',
    nl: 'Leer tolerantieketens met figuren om mee te spelen: worst case, RSS en Monte Carlo, ISO 286-passingen, thermische uitzetting, scheefstand, Cpk en wat je verandert als het niet past.',
    tr: 'Tolerans zincirlerini deneyebileceğiniz şekillerle öğrenin: en kötü durum, RSS ve Monte Carlo, ISO 286 geçmeleri, ısıl genleşme, eğiklik, Cpk ve uymadığında ne değiştirileceği.',
    es: 'Aprenda las cadenas de tolerancias con figuras interactivas: worst case, RSS y Monte Carlo, ajustes ISO 286, dilatación térmica, inclinación, Cpk y qué cambiar cuando algo no encaja.',
  },
};

// sub: folder of the template below the language folder; assets: relative paths that need one more ../ on language pages
cfg.pages = [
  { sub: '', meta: cfg.meta, assets: /\b(href|src)="(favicon|apple-touch-icon|app-icon|manifest\.webmanifest|engine\.js|preview\.js|suite\.|i18n|icon-)/g },
  { sub: 'guide/', meta: guide, assets: /\b(href|src)="(\.\.\/(?:favicon|app-icon|manifest\.webmanifest|engine\.js|guide\.js|suite\.|i18n))/g },
];
module.exports = cfg;

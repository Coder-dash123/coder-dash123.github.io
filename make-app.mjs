// Writes the Android project for the headset app into ./android-vr.
// Uses Meta's own Bubblewrap library, in immersive mode, so the app opens in VR and not as a flat window.
import core from '@meta-quest/bubblewrap-core';
import fs from 'node:fs';
import http from 'node:http';

const site = new URL(process.env.SITE_URL.replace(/\/?$/, '/'));   // for example https://name.github.io/
const version = Number(process.env.VERSION || 1);
const web = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));

// the icons are read from this folder, so nothing depends on how fast the site goes live
const files = { '/icon-512.png': 'image/png', '/icon-maskable-512.png': 'image/png' };
const srv = http.createServer((q, r) => {
  if (!files[q.url]) { r.statusCode = 404; r.end(); return; }
  r.setHeader('content-type', files[q.url]); r.end(fs.readFileSync('.' + q.url));
});
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const here = `http://127.0.0.1:${srv.address().port}/`;
const start = new URL(web.start_url, site);

const twa = new core.TwaManifest({
  packageId: 'com.splitjaw.vr',
  host: site.host,
  name: web.name,
  launcherName: web.short_name,
  display: 'standalone',
  themeColor: web.theme_color,
  navigationColor: '#000000',
  navigationDividerColor: '#000000',
  backgroundColor: web.background_color,
  startUrl: start.pathname + start.search,
  iconUrl: here + 'icon-512.png',
  maskableIconUrl: here + 'icon-maskable-512.png',
  fullScopeUrl: site.href,
  appVersion: `1.${version}`,
  appVersionCode: version,
  splashScreenFadeOutDuration: 300,
  enableNotifications: false,
  enableSiteSettingsShortcut: true,
  minSdkVersion: 29,
  orientation: 'landscape',
  isMetaQuest: true,
  horizonOSAppMode: 'immersive',
  signingKey: { path: './splitjaw-key.p12', alias: 'splitjaw' },
  features: {},
  shortcuts: [],
  generatorApp: 'bubblewrap-cli',
});

fs.mkdirSync('android-vr');
await new core.TwaGenerator().createTwaProject('android-vr', twa, new core.ConsoleLog('app'));
srv.close(); srv.closeAllConnections();

// the two changes Meta's packaging guide asks for
const top = 'android-vr/build.gradle', app = 'android-vr/app/build.gradle';
fs.writeFileSync(top, fs.readFileSync(top, 'utf8').replaceAll('jcenter()', 'mavenCentral()'));
fs.writeFileSync(app, fs.readFileSync(app, 'utf8').replace(/targetSdkVersion \d+/, '//noinspection ExpiredTargetSdkVersion\n            targetSdkVersion 34').replace(/compileSdkVersion \d+/, 'compileSdkVersion 34'));

const m = fs.readFileSync('android-vr/app/src/main/AndroidManifest.xml', 'utf8'), g = fs.readFileSync(app, 'utf8');
if (!m.includes('com.oculus.intent.category.VR') || !m.includes('horizonos.pwa.APP_MODE') || !g.includes("'immersive'") || !/targetSdkVersion 34/.test(g)) throw new Error('The app is not set to VR. Stopping.');
console.log('Android project ready: opens', site.host + twa.startUrl, 'in immersive VR');
process.exit(0);

// Puts the name, version and ids from app.json where Xcode and Capacitor look for them. Run by "npm run build".
import { readFileSync, writeFileSync } from 'node:fs';
const at = (p) => new URL('../' + p, import.meta.url), a = JSON.parse(readFileSync(at('app.json'), 'utf8'));
if (!/^[A-Za-z0-9.-]+$/.test(a.bundleId) || !/^\d+\.\d+(\.\d+)?$/.test(a.version) || !Number.isInteger(a.build)) throw new Error('Check bundleId, version and build in app.json');
if (a.name.length > 30 || a.storeName.length > 30) throw new Error('App Store names can have 30 characters at most');
const build = process.env.BUILD_NUMBER || a.build;
writeFileSync(at('ios/App/Config.xcconfig'), `// Made by scripts/config.mjs from app.json. Change app.json, not this file.
APP_DISPLAY_NAME = ${a.name}
PRODUCT_BUNDLE_IDENTIFIER = ${a.bundleId}
MARKETING_VERSION = ${a.version}
CURRENT_PROJECT_VERSION = ${build}
// Your team id goes in Local.xcconfig, which is not shared: DEVELOPMENT_TEAM = XXXXXXXXXX
#include? "Local.xcconfig"
`);
writeFileSync(at('capacitor.config.json'), JSON.stringify({ appId: a.bundleId, appName: a.name, webDir: 'www', backgroundColor: '#16211b', zoomEnabled: false, initialFocus: true, ios: { contentInset: 'never', scrollEnabled: false, allowsLinkPreview: false, preferredContentMode: 'mobile' }, plugins: { SystemBars: { hidden: true }, CapacitorHttp: { enabled: false }, CapacitorCookies: { enabled: false } } }, null, 2) + '\n');
console.log(a.name, a.version, 'build', build, a.bundleId);

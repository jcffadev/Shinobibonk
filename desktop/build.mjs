import { Arch, build, Platform } from 'electron-builder';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';

const version = JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8')).version;
const origin = process.env.SHINOBI_DESKTOP_ORIGIN;
if (!origin || new URL(origin).protocol !== 'https:' || origin !== new URL(origin).origin) {
  throw new Error('Defina SHINOBI_DESKTOP_ORIGIN como a origem HTTPS exata do jogo.');
}
const testing = process.argv.includes('--teste');
if (!testing && new URL(origin).hostname.endsWith('.test')) {
  throw new Error('Domínios .test são aceitos apenas no instalador interno.');
}
const appId = testing ? 'com.shinobibonk.desktop.test' : 'com.shinobibonk.desktop';

await build({
  projectDir:fileURLToPath(new URL('.',import.meta.url)),
  targets:Platform.WINDOWS.createTarget(['nsis'],Arch.x64),
  publish:'never',
  config:{
    appId,
    productName:testing?'ShinobiBonk Homologação':'ShinobiBonk',
    extraMetadata:{version,shinobiOrigin:origin,shinobiAppId:appId},
    files:['main.cjs','package.json'],
    directories:{output:testing?'dist/teste':'dist/windows'},
    win:{forceCodeSigning:!testing},
    nsis:{perMachine:false,createDesktopShortcut:true},
  },
});

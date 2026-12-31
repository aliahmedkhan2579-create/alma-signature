// Bundled WebP & high-res product photography registry for all 9 official Alma Signature fragrances
// Ensures instant zero-latency rendering without proxy dependency, while supporting custom /uploads/ filenames.

import blueSecrets300 from '../assets/blue-secrets-300w.webp';
import blueSecrets600 from '../assets/blue-secrets-600w.webp';
import blueSecretsFull from '../assets/blue-secrets.webp';
import blueSecretsJpg from '../assets/blue-secrets.jpg';

import casaroma300 from '../assets/casaroma-300w.webp';
import casaroma600 from '../assets/casaroma-600w.webp';
import casaromaFull from '../assets/casaroma.webp';
import casaromaJpg from '../assets/casaroma.jpg';

import dreamNight300 from '../assets/dream-night-300w.webp';
import dreamNight600 from '../assets/dream-night-600w.webp';
import dreamNightFull from '../assets/dream-night.webp';
import dreamNightJpg from '../assets/dream-night.jpg';

import executive300 from '../assets/executive-300w.webp';
import executive600 from '../assets/executive-600w.webp';
import executiveFull from '../assets/executive.webp';
import executiveJpg from '../assets/executive.jpg';

import extremeBlack300 from '../assets/extreme-black-300w.webp';
import extremeBlack600 from '../assets/extreme-black-600w.webp';
import extremeBlackFull from '../assets/extreme-black.webp';
import extremeBlackJpg from '../assets/extreme-black.jpg';

import mauve300 from '../assets/mauve-300w.webp';
import mauve600 from '../assets/mauve-600w.webp';
import mauveFull from '../assets/mauve.webp';
import mauveJpg from '../assets/mauve.jpg';

import millionaire300 from '../assets/millionaire-300w.webp';
import millionaire600 from '../assets/millionaire-600w.webp';
import millionaireFull from '../assets/millionaire.webp';
import millionaireJpg from '../assets/millionaire.jpg';

import royalVale300 from '../assets/royal-vale-300w.webp';
import royalVale600 from '../assets/royal-vale-600w.webp';
import royalValeFull from '../assets/royal-vale.webp';
import royalValeJpg from '../assets/royal-vale.jpg';

import senorita300 from '../assets/senorita-300w.webp';
import senorita600 from '../assets/senorita-600w.webp';
import senoritaFull from '../assets/senorita.webp';
import senoritaJpg from '../assets/senorita.jpg';

import impressionBottlePng from '../assets/impression-bottle.png';

const OFFICIAL_MEDIA_MAP = {
  'blue-secrets': { webp300: blueSecrets300, webp600: blueSecrets600, webpFull: blueSecretsFull, fallbackUrl: blueSecretsJpg },
  casaroma: { webp300: casaroma300, webp600: casaroma600, webpFull: casaromaFull, fallbackUrl: casaromaJpg },
  'dream-night': { webp300: dreamNight300, webp600: dreamNight600, webpFull: dreamNightFull, fallbackUrl: dreamNightJpg },
  executive: { webp300: executive300, webp600: executive600, webpFull: executiveFull, fallbackUrl: executiveJpg },
  'extreme-black': { webp300: extremeBlack300, webp600: extremeBlack600, webpFull: extremeBlackFull, fallbackUrl: extremeBlackJpg },
  mauve: { webp300: mauve300, webp600: mauve600, webpFull: mauveFull, fallbackUrl: mauveJpg },
  millionaire: { webp300: millionaire300, webp600: millionaire600, webpFull: millionaireFull, fallbackUrl: millionaireJpg },
  'royal-vale': { webp300: royalVale300, webp600: royalVale600, webpFull: royalValeFull, fallbackUrl: royalValeJpg },
  senorita: { webp300: senorita300, webp600: senorita600, webpFull: senoritaFull, fallbackUrl: senoritaJpg },
  'impression-bottle': { webp300: impressionBottlePng, webp600: impressionBottlePng, webpFull: impressionBottlePng, fallbackUrl: impressionBottlePng, isExactRaster: true }
};

export function resolveProductMedia(productOrFilename) {
  const rawName =
    typeof productOrFilename === 'string'
      ? productOrFilename
      : productOrFilename?.image || productOrFilename?.thumbnail || 'executive.jpg';

  // Extract basename without directory or extension
  const filePart = String(rawName).split('/').pop() || 'executive.jpg';
  const key = filePart.replace(/-(300w|600w)/i, '').replace(/\.[^/.]+$/, '').toLowerCase();

  if (OFFICIAL_MEDIA_MAP[key]) {
    return OFFICIAL_MEDIA_MAP[key];
  }

  // Fallback for any custom admin-uploaded image stored on the backend server
  const customUrl =
    typeof productOrFilename === 'object' && productOrFilename?.image_url
      ? productOrFilename.image_url
      : `/uploads/${filePart}`;
  const noExt = filePart.replace(/\.[^/.]+$/, '');

  return {
    webp300: `/uploads/${noExt}-300w.webp`,
    webp600: `/uploads/${noExt}-600w.webp`,
    webpFull: `/uploads/${noExt}.webp`,
    fallbackUrl: customUrl
  };
}

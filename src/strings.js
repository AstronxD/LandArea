// All on-screen text, in English and Nepali, plus the letter names for triangles.

const LATIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const DEVANAGARI = 'क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह'.split(' ');

/** Letter name for the triangle at `index` (0-based): A, B ... Z, A2, B2 ... or क, ख, ग ... */
export function triangleName(index, lang) {
  const letters = lang === 'ne' ? DEVANAGARI : LATIN;
  const round = Math.floor(index / letters.length);
  return letters[index % letters.length] + (round > 0 ? String(round + 1) : '');
}

export const STRINGS = {
  en: {
    title: 'Land Area',
    subtitle: 'Split the plot into triangles and enter the three sides of each one.',
    feetHint: 'Enter feet and inches, or decimal feet with inches left empty.',
    feet: 'Feet',
    metres: 'Metres',
    sqFtShort: 'sq ft',
    sqMShort: 'sq m',
    triangle: 'Triangle',
    side: 'Side',
    ftBox: 'ft',
    inBox: 'in',
    feetWord: 'feet',
    inchesWord: 'inches',
    remove: 'Remove',
    invalid:
      'These sides cannot form a triangle. The two shorter sides together must be longer than the longest side.',
    addTriangle: '+ Add triangle',
    totalArea: 'Total area',
    counted: (n, m) => `${n} of ${m} ${m === 1 ? 'triangle' : 'triangles'}`,
    invalidCount: (n) =>
      `${n} ${n === 1 ? 'triangle is' : 'triangles are'} not valid and not included.`,
    sqFt: 'Square feet',
    sqM: 'Square metres',
    ropani: 'Ropani-Aana-Paisa-Daam',
    bigha: 'Bigha-Kattha-Dhur',
    clearAll: 'Clear all',
    figureEmpty: 'The figure appears here once a triangle is complete.',
    figureNote: 'Triangles are joined where a side has the same length; others are drawn apart.',
    figureMoveHint: 'Tap a triangle, or its ↻ button, to move it to another matching side.',
    move: 'Move to another matching side',
    figureLabel: (n) => `Figure showing ${n} ${n === 1 ? 'triangle' : 'triangles'}`,
    switchLanguage: 'नेपाली',
    switchLanguageLabel: 'Switch to Nepali',
    darkMode: 'Dark mode',
    lightMode: 'Light mode',
  },
  ne: {
    title: 'जग्गाको क्षेत्रफल',
    subtitle: 'जग्गालाई त्रिभुजमा बाँड्नुहोस् र प्रत्येक त्रिभुजका तीनवटै भुजा लेख्नुहोस्।',
    feetHint: 'फिट र इन्च लेख्नुहोस्, वा इन्च खाली छोडेर दशमलवमा फिट मात्र लेख्नुहोस्।',
    feet: 'फिट',
    metres: 'मिटर',
    sqFtShort: 'वर्ग फिट',
    sqMShort: 'वर्ग मिटर',
    triangle: 'त्रिभुज',
    side: 'भुजा',
    ftBox: 'फिट',
    inBox: 'इन्च',
    feetWord: 'फिट',
    inchesWord: 'इन्च',
    remove: 'हटाउनुहोस्',
    invalid:
      'यी भुजाबाट त्रिभुज बन्दैन। दुई छोटा भुजाको जोड सबैभन्दा लामो भुजाभन्दा बढी हुनुपर्छ।',
    addTriangle: '+ त्रिभुज थप्नुहोस्',
    totalArea: 'जम्मा क्षेत्रफल',
    counted: (n, m) => `${m} मध्ये ${n} त्रिभुज`,
    invalidCount: (n) => `${n} वटा त्रिभुज मान्य छैन, त्यसैले जोडिएको छैन।`,
    sqFt: 'वर्ग फिट',
    sqM: 'वर्ग मिटर',
    ropani: 'रोपनी-आना-पैसा-दाम',
    bigha: 'बिघा-कट्ठा-धुर',
    clearAll: 'सबै मेटाउनुहोस्',
    figureEmpty: 'एउटा त्रिभुज पूरा भएपछि यहाँ चित्र देखिन्छ।',
    figureNote: 'बराबर लम्बाइको भुजा भएका त्रिभुज जोडिन्छन्; अरू छुट्टै देखाइन्छन्।',
    figureMoveHint: 'त्रिभुजलाई अर्को मिल्ने भुजामा सार्न त्रिभुज वा ↻ बटन थिच्नुहोस्।',
    move: 'अर्को मिल्ने भुजामा सार्नुहोस्',
    figureLabel: (n) => `${n} वटा त्रिभुजको चित्र`,
    switchLanguage: 'English',
    switchLanguageLabel: 'अङ्ग्रेजीमा बदल्नुहोस्',
    darkMode: 'अँध्यारो मोड',
    lightMode: 'उज्यालो मोड',
  },
};

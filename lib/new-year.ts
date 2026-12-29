// When New Year starts and when the site stops showing it. Both use the clock of whoever is looking,
// so midnight is midnight in their own country.
export const year = 2027;
export const starts = () => new Date(year, 0, 1).getTime();
export const ends = () => new Date(year, 0, 2).getTime();       // the end of 1 January

// Runs before the page is drawn. After New Year app/(maker)/maker.css hides the menu link and the pages, with no new build needed.
export const seasonScript = `if(Date.now()>=new Date(${year},0,2))document.documentElement.dataset.over='new-year'`;

export const rightToLeft = ['ar', 'ur', 'he'];

// Languages of each country, the most common one first. Countries whose language we don't have use English.
export const countries: Record<string, string> = {
  Argentina: 'es', Australia: 'en', Austria: 'de', Bahrain: 'ar en', Bangladesh: 'bn en', Belgium: 'nl fr de', Brazil: 'pt', Brunei: 'ms en', Canada: 'en fr',
  Chile: 'es', China: 'zh', Colombia: 'es', Cyprus: 'el tr en', Egypt: 'ar', France: 'fr', Germany: 'de', Greece: 'el', 'Hong Kong': 'zh en', India: 'hi en ta ml bn ur',
  Indonesia: 'id', Ireland: 'en', Israel: 'he ar en', Italy: 'it', Japan: 'ja', Jordan: 'ar', Kuwait: 'ar en', Lebanon: 'ar fr', Malaysia: 'ms en zh ta',
  Maldives: 'en', Mexico: 'es', Nepal: 'en', Netherlands: 'nl', 'New Zealand': 'en', Nigeria: 'en', Norway: 'en', Oman: 'ar en', Pakistan: 'ur en',
  Peru: 'es', Philippines: 'fil en', Poland: 'pl', Portugal: 'pt', Qatar: 'ar en', Russia: 'ru', 'Saudi Arabia': 'ar en', Singapore: 'en zh ms ta',
  'South Africa': 'en', 'South Korea': 'ko', Spain: 'es', 'Sri Lanka': 'si ta en', Sweden: 'sv', Switzerland: 'de fr it', Taiwan: 'zh', Thailand: 'th', Turkey: 'tr',
  'United Arab Emirates': 'ar en', 'United Kingdom': 'en', 'United States': 'en es', Vietnam: 'vi'
};

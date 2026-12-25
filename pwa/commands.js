// Pure, deterministic voice-command parsing; no network or audio generation.
export function normalize(value = '') {
  return String(value).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
}
const groups = {
  stop: ['stop','stop playback','stop music','ఆపు','ఆపేయి','ఆపండి','ನಿಲ್ಲಿಸು','ನಿಲ್ಲಿಸಿ','ಸ್ಟಾಪ್'],
  pause: ['pause','pause playback','కాసేపు ఆపు','పాజ్','పాజ్ చెయ్యి','ವಿರಾಮ','ಪಾಸ್','ಪಾಸ್ ಮಾಡಿ','ಸ್ವಲ್ಪ ನಿಲ್ಲಿಸು'],
  resume: ['resume','continue','play','play music','కొనసాగించు','ప్లే చెయ్యి','ಪ್ಲೇ ಮಾಡು','ಮುಂದುವರಿಸು','ಮುಂದುವರಿಸಿ'],
  next: ['next','next track','next song','play next','తర్వాతి పాట','తరువాతి పాట','నెక్స్ట్','ಮುಂದಿನ ಹಾಡು','ಮುಂದಿನ ಟ್ರ್ಯಾಕ್'],
  previous: ['previous','previous song','previous track','play previous','ముందు పాట','మునుపటి పాట','ಹಿಂದಿನ ಹಾಡು','ಹಿಂದಿನ ಟ್ರ್ಯಾಕ್'],
  restart: ['restart','start over','repeat from beginning','మళ్ళీ మొదటి నుంచి','మళ్లీ మొదటి నుంచి','మొదటి నుంచి','ಮತ್ತೆ ಮೊದಲಿನಿಂದ','ಮೊದಲಿನಿಂದ'],
  playFavorites: ['play favorites','play favourites','play my favorites','play my favourites','ఫేవరెట్స్ ప్లే చెయ్యి','ఇష్టమైన పాటలు ప్లే చెయ్యి','ಮೆಚ್ಚಿನ ಹಾಡುಗಳನ್ನು ಹಾಕು'],
  playAll: ['play all','play all tracks','play all songs','play everything','అన్ని పాటలు ప్లే చెయ్యి','ಎಲ್ಲಾ ಹಾಡುಗಳನ್ನು ಹಾಕು'],
  repeatOne: ['repeat','repeat one','repeat track','repeat this song','repeat on','ఈ పాట మళ్ళీ మళ్ళీ ప్లే చెయ్యి','ಈ ಹಾಡು ಮತ್ತೆ ಮತ್ತೆ ಹಾಕು'],
  repeatAll: ['repeat all','repeat playlist','loop playlist','ప్లేలిస్ట్ రిపీట్ చెయ్యి','ಪ್ಲೇಲಿಸ್ಟ್ ಪುನರಾವರ್ತಿಸು'],
  repeatOff: ['repeat off','turn off repeat','stop repeating','రిపీట్ ఆపు','ಪುನರಾವರ್ತನೆ ನಿಲ್ಲಿಸು'],
  cancelTimer: ['cancel timer','cancel sleep timer','టైమర్ రద్దు','ಟೈಮರ್ ರದ್ದು'],
};
const lookup = new Map(Object.entries(groups).flatMap(([action, phrases]) => phrases.map(p => [normalize(p), action])));
const playTokens = ['play','play song','play track','start','ప్లే చెయ్యి','ప్లే చేయి','ప్లే చేయండి','ప్లే చేయ్','ప్రారంభించు','వినిపించు','ప్లే','ಪ್ಲೇ ಮಾಡಿ','ಪ್ಲೇ ಮಾಡು','ಹಾಕು','ಹಾಕಿ','ಪ್ರಾರಂಭಿಸು','ಪ್ಲೇ'].sort((a,b)=>b.length-a.length).map(normalize);
// Recognizers can return either digits or English number words.
const units=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
export function spokenNumber(raw) {
  const s=normalize(raw);
  if(/^\d+$/.test(s))return Number(s);
  const parts=s.split(' ');
  const small=words=>{if(words.length===1){const u=units.indexOf(words[0]);if(u>=0)return u;const t=tens.indexOf(words[0]);if(t>=2)return 10*t;}if(words.length===2){const t=tens.indexOf(words[0]),u=units.indexOf(words[1]);if(t>=2&&u>=1&&u<=9)return t*10+u;}return NaN;};
  if(parts[1]==='hundred'&&units.indexOf(parts[0])>=1&&units.indexOf(parts[0])<=9){const rest=parts.slice(2);if(rest[0]==='and')rest.shift();return units.indexOf(parts[0])*100+(rest.length?small(rest):0);}
  return small(parts);
}
export function parseCommand(raw) {
  let s = normalize(raw).replace(/^(?:(?:hey |హే |ಹೇ )?(?:gouri|gowri|gauri|గౌరి|గౌరీ|ಗೌರಿ)(?:\s+|$))/u,'').trim();
  s = s.replace(/^(?:please |దయచేసి |ದಯವಿಟ್ಟು )/u,'').replace(/ please$/u,'').trim();
  if (!s) return {action:'unknown'};
  if (lookup.has(s)) return {action:lookup.get(s)};
  let match=s.match(/^(?:sleep timer(?: for)?|stop after|timer(?: for)?) (.+) (?:minutes?|mins?)$/) || s.match(/^(\d+) (?:నిమిషాల తర్వాత ఆపు|నిమిషాల టైమర్|ನಿಮಿಷದ ನಂತರ ನಿಲ್ಲಿಸು|ನಿಮಿಷಗಳ ನಂತರ ನಿಲ್ಲಿಸು)$/u);
  if (match) { const minutes=spokenNumber(match[1]); return minutes >=1 && minutes<=720 ? {action:'timer',minutes} : {action:'unknown'}; }
  match=s.match(/^(forward|back|backward|rewind|skip forward|skip back) (.+) seconds?$/);
  if(match){const n=spokenNumber(match[2]);return Number.isFinite(n)&&n>0?{action:'seek',seconds:Math.min(n,3600)*(/back|rewind/.test(match[1])?-1:1)}:{action:'unknown'};}
  match=s.match(/^(\d+) (?:సెకన్లు|సెకండ్లు|ಸೆಕೆಂಡು|ಸೆಕೆಂಡುಗಳು) (ముందుకు|వెనక్కి|ಮುಂದೆ|ಹಿಂದೆ)(?: వెళ్ళు| వెళ్లు| ಹೋಗು)?$/u);
  if(match) return {action:'seek',seconds:Math.min(Number(match[1]),3600)*(/వెనక్కి|ಹಿಂದೆ/u.test(match[2])?-1:1)};
  for (const token of playTokens) {
    if (s.startsWith(token+' ')) return {action:'playTrack',query:s.slice(token.length).trim()};
    if (s.endsWith(' '+token)) return {action:'playTrack',query:s.slice(0,-token.length).trim()};
  }
  return {action:'unknown',query:s};
}
export function matchTracks(query, tracks) {
  const q=normalize(query); if(!q) return [];
  const ranked=tracks.map(track=>{const labels=[track.title,track.name?.replace(/\.[^.]+$/,''),...(track.aliases||[])].map(normalize).filter(Boolean); let score=labels.some(l=>l===q)?100:labels.some(l=>l.startsWith(q))?70:labels.some(l=>l.includes(q))?50:0; return {track,score};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
  return ranked.filter(x=>x.score===ranked[0]?.score).map(x=>x.track);
}

export function queueStep(ids,currentId,direction,{auto=false,repeat='off'}={}){
  if(!ids.length)return null;
  const index=ids.indexOf(currentId);
  if(auto&&repeat==='one'&&index>=0)return currentId;
  if(auto&&repeat==='off'&&index===ids.length-1)return null;
  return ids[index<0?(direction===1?0:ids.length-1):(index+direction+ids.length)%ids.length];
}

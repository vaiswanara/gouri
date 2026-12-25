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
  cancelTimer: ['cancel timer','cancel sleep timer','టైమర్ రద్దు','ಟೈಮರ್ ರದ್ದು'],
};
const lookup = new Map(Object.entries(groups).flatMap(([action, phrases]) => phrases.map(p => [normalize(p), action])));
const playTokens = ['play','play song','play track','start','ప్లే చెయ్యి','ప్లే చేయి','ప్లే చేయండి','ప్లే చేయ్','ప్రారంభించు','వినిపించు','ప్లే','ಪ್ಲೇ ಮಾಡಿ','ಪ್ಲೇ ಮಾಡು','ಹಾಕು','ಹಾಕಿ','ಪ್ರಾರಂಭಿಸು','ಪ್ಲೇ'].sort((a,b)=>b.length-a.length).map(normalize);
export function parseCommand(raw) {
  let s = normalize(raw).replace(/^(?:(?:hey |హే |ಹೇ )?(?:gouri|gowri|gauri|గౌరి|గౌరీ|ಗೌರಿ)(?:\s+|$))/u,'').trim();
  s = s.replace(/^(?:please |దయచేసి |ದಯವಿಟ್ಟು )/u,'').replace(/ please$/u,'').trim();
  if (!s) return {action:'unknown'};
  if (lookup.has(s)) return {action:lookup.get(s)};
  let match=s.match(/^(?:sleep timer|stop after|timer) (\d+) (?:minutes?|mins?)$/) || s.match(/^(\d+) (?:నిమిషాల తర్వాత ఆపు|నిమిషాల టైమర్|ನಿಮಿಷದ ನಂತರ ನಿಲ್ಲಿಸು|ನಿಮಿಷಗಳ ನಂತರ ನಿಲ್ಲಿಸು)$/u);
  if (match) { const minutes=Number(match[1]); return minutes >=1 && minutes<=720 ? {action:'timer',minutes} : {action:'unknown'}; }
  match=s.match(/^(forward|back|backward|rewind|skip forward|skip back) (\d+) seconds?$/);
  if(match) return {action:'seek',seconds:Math.min(Number(match[2]),3600)*(/back|rewind/.test(match[1])?-1:1)};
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

// Browser speech session. Treat transcript, microphone capture, and completion as separate events.
// A final result is never dependent on the browser emitting `end`.
export function voiceSession({Speech,lang,onStage=()=>{},onTranscript=()=>{},onComplete=()=>{},onFailure=()=>{},naturalEnd=false,timeoutMs=15000,finishMs=1800,schedule=setTimeout,cancel=clearTimeout}){
 const recognition=new Speech();let active=true,transcript='',capture=false,sound=false,deadline=null,finish=null,finalPending=false;
 recognition.lang=lang;recognition.continuous=false;recognition.interimResults=true;recognition.maxAlternatives=1;
 const stopTimers=()=>{cancel(deadline);cancel(finish);};
 const complete=()=>{if(!active)return;active=false;stopTimers();if(!naturalEnd){try{recognition.abort();}catch{}}onComplete(transcript);};
 const fail=(message,abort=true)=>{if(!active)return;active=false;stopTimers();if(abort){try{recognition.abort();}catch{}}onFailure(message,transcript);};
 const noResult=()=>capture?(sound?'Sound detected, but no words were recognized. Try English (US), check Siri and internet, or use keyboard dictation.':'Microphone opened, but no speech result. Check microphone input, Bluetooth routing and Siri, then retry.'):'Speech service started, but microphone capture was not confirmed. Check Safari microphone permission and Siri.';
 const waitForFinish=()=>{cancel(finish);finish=schedule(()=>{if(finalPending)complete();else fail(transcript?'Only a partial transcript was returned. Review it and tap Run.':noResult());},finishMs);};
 recognition.onstart=()=>{if(active)onStage('Listening…','Speech service started. Speak a short command.');};
 recognition.onaudiostart=()=>{if(active){capture=true;onStage('Listening…','Microphone capture started.');}};
 recognition.onsoundstart=()=>{if(active){sound=true;onStage('Listening…','Sound detected. Waiting for words…');}};
 recognition.onspeechstart=()=>{if(active){sound=true;onStage('Listening…','Speech detected.');}};
 recognition.onspeechend=()=>{if(active&&!finalPending)onStage('Processing…','Speech ended. Waiting for transcription…');};
 recognition.onresult=e=>{if(!active||finalPending)return;const results=Array.from(e.results||[]);const text=results.map(result=>result[0]?.transcript||'').join(' ').trim();if(!text)return;transcript=text;onTranscript(text);if(results.length&&results.every(result=>result.isFinal!==false)){finalPending=true;onStage('Command received','Final transcript received.');stopTimers();finish=schedule(complete,naturalEnd?2500:350);if(!naturalEnd){try{recognition.stop();}catch{complete();}}}else onStage('Listening…',`Heard: ${text}`);};
 recognition.onaudioend=()=>{if(active&&finalPending&&!naturalEnd)complete();};
 recognition.onnomatch=()=>fail('Speech was heard, but no matching words were recognized. Try another language or keyboard dictation.');
 recognition.onerror=e=>{if(!active)return;if(finalPending){complete();return;}const reasons={'not-allowed':'Microphone or speech recognition permission denied. Enable it in Safari settings.','service-not-allowed':'Speech recognition service is unavailable. Check Siri settings.','audio-capture':'No microphone input. Check microphone access and audio routing.','no-speech':'No speech was detected. Speak after Listening appears.','network':'Speech service network error. Check the internet connection.','language-not-supported':'Recognition language unavailable. Try English (US).','aborted':'Recognition canceled.'};fail(reasons[e.error]||`Speech recognition error: ${e.error||'unknown'}.`);};
 recognition.onend=()=>{if(!active)return;if(finalPending)complete();else fail(transcript?'Only a partial transcript was returned. Review it and tap Run.':noResult(),false);};
 const controller={start(){if(!active)return;onStage('Starting…','Requesting microphone and speech service.');deadline=schedule(()=>{if(!active)return;if(finalPending){complete();return;}onStage('Finishing…','Speech recognition timed out; waiting briefly for the result.');waitForFinish();try{recognition.stop();}catch{fail(noResult());}},timeoutMs);try{recognition.start();}catch(e){fail(`Voice unavailable: ${e.message}`);}},stop(){if(!active)return;if(finalPending){complete();return;}onStage('Finishing…','Waiting briefly for the final transcript.');waitForFinish();try{recognition.stop();}catch{fail(noResult());}},cancel(){fail('Voice session canceled.');},get active(){return active;}};
 return controller;
}

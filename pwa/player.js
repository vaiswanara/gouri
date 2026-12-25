// iOS voice-compatible playback adapter. It plays only the imported audio buffer.
// Long/large files use standard media playback to avoid excessive decoding memory.
export function isAppleMobile(nav=navigator){return /iPhone|iPad|iPod/i.test(nav.userAgent||'')||(/Mac/i.test(nav.platform||'')&&nav.maxTouchPoints>1);}
export class BufferPlayer extends EventTarget {
 constructor({Context,read=async url=>(await fetch(url)).arrayBuffer()}={}){super();this.Context=Context;this.read=read;this.context=null;this.buffer=null;this.node=null;this._src='';this._paused=true;this.offset=0;this.startedAt=0;this.token=0;this.playToken=0;this.pending=null;this.rate=1;this.clock=null;}
 emit(name){this.dispatchEvent(new Event(name));}
 get src(){return this._src;}set src(url){this.reset();this._src=url;}
 get paused(){return this._paused;}
 get duration(){return this.buffer?.duration??NaN;}
 get playbackRate(){return this.rate;}
 get currentTime(){return this._paused?this.offset:Math.min(this.duration,this.offset+this.context.currentTime-this.startedAt);}
 set currentTime(value){const target=Number.isFinite(this.duration)?Math.max(0,Math.min(this.duration,value)):0;const playing=!this._paused;this.detach();this.offset=target;this._paused=true;if(playing&&target<this.duration)this.begin();else if(playing)this.emit('pause');this.emit('seeking');this.emit('timeupdate');}
 detach(){clearInterval(this.clock);this.clock=null;if(this.node){this.node.onended=null;try{this.node.stop();}catch{}try{this.node.disconnect();}catch{}this.node=null;}}
 reset(){this.token++;this.playToken++;this.detach();this.buffer=null;this.pending=null;this.offset=0;this._paused=true;this._src='';}
 removeAttribute(name){if(name==='src')this.reset();}
 load(){if(!this._src)this.reset();this.emit('durationchange');}
 // Call during the initial tap to unlock Web Audio independently of an asynchronous IndexedDB read.
 async unlock(){if(!this.context)this.context=new this.Context();if(this.context.state!=='running')await this.context.resume();}
 async decode(){if(this.buffer)return;if(!this.pending){const token=this.token,url=this._src;this.pending=(async()=>{const bytes=await this.read(url);const decoded=await this.context.decodeAudioData(bytes);if(token!==this.token)throw new DOMException('Track changed','AbortError');this.buffer=decoded;this.emit('loadedmetadata');this.emit('durationchange');})();}await this.pending;}
 begin(){if(!this.buffer||this.offset>=this.duration)return;const node=this.context.createBufferSource();node.buffer=this.buffer;node.connect(this.context.destination);this.node=node;this.startedAt=this.context.currentTime;this._paused=false;node.onended=()=>{if(this.node!==node)return;this.detach();this.offset=this.duration;this._paused=true;this.emit('timeupdate');this.emit('ended');};node.start(0,this.offset);this.clock=setInterval(()=>this.emit('timeupdate'),250);this.emit('play');}
 async play(){if(!this._src||!this._paused)return;const token=this.token,playToken=++this.playToken;await this.unlock();await this.decode();if(token!==this.token||playToken!==this.playToken)throw new DOMException('Track changed','AbortError');if(!this._paused)return;if(this.offset>=this.duration)this.offset=0;this.begin();}
 pause(){this.playToken++;if(this._paused)return;this.offset=this.currentTime;this.detach();this._paused=true;this.emit('pause');this.emit('timeupdate');}
}
export class PlayerRouter extends EventTarget {
 constructor(native,buffer=null){super();this.native=native;this.buffer=buffer;this.player=native;for(const p of [native,buffer].filter(Boolean)){for(const name of ['timeupdate','loadedmetadata','durationchange','seeking','play','pause','ended','error'])p.addEventListener(name,()=>{if(this.player===p)this.dispatchEvent(new Event(name));});}}
 select(voiceMode){const target=voiceMode&&this.buffer?this.buffer:this.native;if(this.player!==target){this.player.pause();this.player.removeAttribute('src');this.player.load();this.player=target;}}
 get bufferedMode(){return this.player===this.buffer;}
 get src(){return this.player.src;}set src(v){this.player.src=v;}
 get paused(){return this.player.paused;}
 get duration(){return this.player.duration;}
 get playbackRate(){return this.player.playbackRate;}
 get currentTime(){return this.player.currentTime;}set currentTime(v){this.player.currentTime=v;}
 play(){return this.player.play();}pause(){this.player.pause();}load(){this.player.load();}removeAttribute(name){this.player.removeAttribute(name);}
}

/* Nhạc nền dùng chung: đọc cài đặt âm thanh của giáo viên theo mã game.
   Cách gắn vào một game: thêm dòng sau ngay trước thẻ </body>
   <script src="_nhac.js"></script> */
(function(){
 var API='https://firestore.googleapis.com/v1/projects/edu-game-hub-43fac/databases/(default)/documents/';
 function get(p){var x=new XMLHttpRequest();x.open('GET',API+p,false);x.send();
  return x.status===200?JSON.parse(x.responseText).fields:null}
 function fv(v){if(!v)return null;if('stringValue'in v)return v.stringValue;
  if('integerValue'in v)return Number(v.integerValue);
  if('doubleValue'in v)return v.doubleValue;
  if('booleanValue'in v)return v.booleanValue;
  if('mapValue'in v){var o={},f=v.mapValue.fields||{};for(var k in f)o[k]=fv(f[k]);return o}
  return null}
 var st=null;
 try{
  var code=(new URLSearchParams(location.search).get('code')
   ||localStorage.getItem('gameCode')||'').toUpperCase();
  if(code){var cd=get('gameCodes/'+encodeURIComponent(code));
   if(cd){var td=get('teacherData/'+encodeURIComponent(fv(cd.username)));
    if(td)st=fv(td.settings)||{}}}
 }catch(e){}
 if(!st||st.musicEnabled===false)return;
 var vol=(st.musicVolume==null?50:st.musicVolume)/100,started=false,audio=null,timer=null,ac=null;
 function start(){
  if(started)return;started=true;
  var tr=st.musicTrack||'arcade';
  if(tr.indexOf('custom:')===0){
   audio=new Audio(tr.slice(7));audio.loop=true;audio.volume=vol;
   audio.play().catch(function(){});return}
  var tracks={adventure:[392,440,523,587],playful:[523,587,659,784],
   chill:[330,392,440,392],arcade:[659,784,988,784]};
  var notes=tracks[tr]||tracks.arcade,i=0;
  try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  function note(){if(!ac)return;var o=ac.createOscillator(),g=ac.createGain();
   o.type='triangle';o.frequency.value=notes[i++%notes.length];
   g.gain.setValueAtTime(vol*0.12,ac.currentTime);
   g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+0.42);
   o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+0.45)}
  note();timer=setInterval(note,460);
 }
 /* Trình duyệt chỉ cho phát nhạc sau khi người chơi bấm/chạm lần đầu */
 document.addEventListener('pointerdown',start,{once:false});
 document.addEventListener('keydown',start);
 window.stopSharedMusic=function(){if(audio)audio.pause();
  if(timer)clearInterval(timer);timer=null;started=false};
})();

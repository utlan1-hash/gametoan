
// Thư viện dùng chung cho mọi trò chơi trong thư mục games/
// Mỗi game chỉ cần: const game = await GameBank.load();  // tự lấy mã game từ ?code= trên link
// game.set.questions = danh sách câu hỏi trong ngân hàng của giáo viên
// Xong game gọi: await GameBank.saveResult({name,className,score,correct,total,seconds});
window.GameBank={
 config:{apiKey:"AIzaSyCa9Ks8sCpQGmPxZhghJjfWSetJVsTLW2I",authDomain:"edu-game-hub-43fac.firebaseapp.com",projectId:"edu-game-hub-43fac",storageBucket:"edu-game-hub-43fac.firebasestorage.app",messagingSenderId:"18487036085",appId:"1:18487036085:web:dab411cab0be480dc596fc",measurementId:"G-H1LG7YY1H8"},
 db:null,
 init(){if(!this.db){firebase.initializeApp(this.config);this.db=firebase.firestore()}return this.db},
 code(){return (new URLSearchParams(location.search).get('code')||localStorage.getItem('gameCode')||'').toUpperCase()},
 async load(code){code=(code||this.code()).toUpperCase();const db=this.init();
  const gc=await db.collection('gameCodes').doc(code).get();if(!gc.exists)throw new Error('Mã game không đúng');
  const username=gc.data().username;
  const teacher=(await db.collection('teachers').doc(username).get()).data();
  const data=(await db.collection('teacherData').doc(username).get()).data();
  if(!data||!data.published)throw new Error('Giáo viên chưa mở game');
  const set=data.sets.find(s=>s.id===data.activeSetId);
  if(!set||!set.questions.length)throw new Error('Bộ câu hỏi chưa có câu nào');
  this.username=username;return{username,teacherName:teacher.displayName,data,set,settings:data.settings}},
 shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},
 questions(game){return this.shuffle(game.set.questions).map(q=>{const idx=this.shuffle(q.options.map((_,i)=>i));
  return{...q,correctOrder:q.options,options:idx.map(i=>q.options[i]),correctIndexes:(q.correctIndexes||[]).map(i=>idx.indexOf(i))}})},
 async saveResult(r){const db=this.init();const ref=db.collection('teacherData').doc(this.username);
  const cur=(await ref.get()).data();cur.results.push({...r,at:Date.now()});await ref.set(cur)}
};

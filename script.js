(() => {
  const $ = (id) => document.getElementById(id);
  let audioOn = false, synth = null, gameInterval = null, countdown = null, score = 0, timeLeft = 15;

  async function enableAudio() {
    try {
      if (window.Tone) {
        await Tone.start();
        if (!synth) synth = new Tone.Synth({ oscillator:{type:"sine"}, envelope:{attack:.01, decay:.15, sustain:.12, release:.5} }).toDestination();
        audioOn = true;
        $("soundToggle").textContent = "♫";
        return true;
      }
    } catch(e) {}
    audioOn = false;
    return false;
  }
  function beep(freq=660, duration="8n") {
    if (audioOn && synth) { try { synth.triggerAttackRelease(freq, duration); } catch(e){} }
  }
  async function toggleSound() {
    if (!audioOn) {
      const ok = await enableAudio();
      if (ok) { beep(660); $("soundToggle").title = "الصوت يعمل"; }
      else $("wishMessage").textContent = "الصوت غير متاح حاليًا؛ يمكنك متابعة الاحتفال بالمؤثرات البصرية.";
    } else {
      audioOn = false; $("soundToggle").textContent = "♫"; $("soundToggle").title = "تشغيل الصوت";
    }
  }
  $("soundToggle").addEventListener("click", toggleSound);
  $("themeToggle").addEventListener("click", () => document.body.classList.toggle("light"));

  function burst() {
    if (window.confetti) {
      confetti({particleCount:120,spread:85,origin:{y:.65},colors:["#ff9bd2","#b99aff","#f6d58a","#ffffff"]});
      setTimeout(()=>confetti({particleCount:65,spread:110,origin:{y:.55},colors:["#ff9bd2","#b99aff","#f6d58a"]}),250);
    }
    [523,659,784,1046].forEach((n,i)=>setTimeout(()=>beep(n,"16n"),i*100));
  }
  $("startBtn").addEventListener("click", async () => { await enableAudio(); burst(); $("wish").scrollIntoView({behavior:"smooth"}); });
  $("finalCelebrate").addEventListener("click", async () => { await enableAudio(); burst(); });
  if (window.gsap) gsap.from(".hero h1",{y:25,opacity:0,duration:1,delay:.15,ease:"power3.out"});
  if (window.gsap) gsap.from(".hero-copy,.hero-meta,.hero-buttons",{y:15,opacity:0,duration:.8,stagger:.13,delay:.35});

  function blowCandle() {
    const candle = $("wishCandle");
    if (candle.classList.contains("blown")) return;
    candle.classList.add("blown");
    $("wishMessage").textContent = "يا رب تكون سنة مليانة فرح ونجاح وتحقيق للأمنيات 💜";
    $("wishBtn").textContent = "تمّت الأمنية ✨";
    burst();
  }
  $("wishCandle").addEventListener("click", blowCandle);
  $("wishCandle").addEventListener("keydown", e => { if(e.key==="Enter"||e.key===" "){e.preventDefault();blowCandle();} });
  $("wishBtn").addEventListener("click", blowCandle);

  const modal = $("messageModal");
  function showModal(message) { $("modalText").textContent=message; modal.classList.add("open"); modal.setAttribute("aria-hidden","false"); beep(784); }
  function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");}
  document.querySelectorAll(".surprise-card").forEach(card => card.addEventListener("click", () => {
    const msg=card.dataset.message;
    $("revealMessage").textContent=msg;
    showModal(msg);
    if(window.confetti) confetti({particleCount:55,spread:65,origin:{y:.7},colors:["#ff9bd2","#b99aff","#f6d58a"]});
  }));
  $("modalClose").addEventListener("click",closeModal);
  $("modalOk").addEventListener("click",closeModal);
  modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});

  function spawnStar() {
    const arena=$("gameArena");
    const star=document.createElement("button");
    star.className="star-target";star.type="button";star.textContent="★";star.setAttribute("aria-label","اجمعي النجمة");
    const maxX=Math.max(10,arena.clientWidth-45), maxY=Math.max(10,arena.clientHeight-45);
    star.style.left=(Math.random()*maxX)+"px";star.style.top=(Math.random()*maxY)+"px";
    star.addEventListener("click",()=>{score++;$("score").textContent=score;beep(880,"16n");star.remove();});
    arena.appendChild(star);setTimeout(()=>star.remove(),1050);
  }
  $("gameStart").addEventListener("click",()=>{
    if(countdown) return;
    score=0;timeLeft=15;$("score").textContent=score;$("timer").textContent=timeLeft;
    $("gameResult").textContent="اجمعي أكبر عدد من النجوم!";
    $("gameArena").innerHTML="";
    $("gameStart").disabled=true;$("gameStart").textContent="اللعبة بدأت…";
    spawnStar();gameInterval=setInterval(spawnStar,550);
    countdown=setInterval(()=>{
      timeLeft--;$("timer").textContent=timeLeft;
      if(timeLeft<=0){
        clearInterval(countdown);clearInterval(gameInterval);countdown=null;gameInterval=null;
        document.querySelectorAll(".star-target").forEach(n=>n.remove());
        $("gameStart").disabled=false;$("gameStart").innerHTML='العبِي مرة أخرى <span>✦</span>';
        $("gameResult").textContent=`انتهى الوقت! جمعتي ${score} نجمة ⭐`;
        if(score>=10) burst(); else beep(523);
      }
    },1000);
  });
})();
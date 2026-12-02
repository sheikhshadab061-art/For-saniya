(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const screens = ["welcome","envelope","stars","gifts","cake","letter"];
  let current = 0, soundOn = true, audioCtx = null, score = 0, gameRunning = false;
  let starTimer = null, spawnTimer = null, openedGifts = new Set(), micStream = null, micFrame = null;
  const wishes = [
    "May your days be softer than your favourite song. ♡",
    "May the right doors open at exactly the right time. ✨",
    "May you always see the magic you bring to a room. 🌷",
    "May your heart feel safe, loved and understood. 🌙",
    "May this year surprise you in the loveliest ways. 💫"
  ];
  const gifts = [
    {title:"A soft reminder", text:"You don't have to be perfect to be precious. You are allowed to rest, to grow slowly, to change your mind, and to take up space. Bas, never forget how special you are."},
    {title:"A little wish", text:"I hope this new year brings you peaceful mornings, unexpected happiness, beautiful opportunities, and people who choose you with clarity. May every dua close to your heart find its way to you. Ameen. ♡"},
    {title:"Just because", text:"Not every lovely thing needs a reason. This one is simply because you deserve little moments that make you smile — today, tomorrow, and on all the ordinary days too."}
  ];
  const letter = "Dear Saniya,\n\nHappy birthday, beautiful. I hope you know how much light you bring into the world just by being yourself. I hope this year is gentle with your heart and generous with your dreams.\n\nKeep laughing loudly, keep chasing the things that make your eyes sparkle, and never make yourself smaller to fit anywhere. You deserve kindness that feels easy, love that feels safe, and happiness that stays.\n\nAaj ka din sirf tumhara hai. Smile a little extra, eat something delicious, make a wish that feels impossible, and let yourself be celebrated.\n\nHere's to more reasons to smile, more beautiful beginnings, and a year that feels like a warm hug.\n\nHappy birthday, Saniya. ♡";
  const $all = (selector, root=document) => [...root.querySelectorAll(selector)];

  function tone(freq=540, duration=.09, type="sine", volume=.035) {
    if (!soundOn) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = type; osc.frequency.value = freq; gain.gain.value = volume;
      gain.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + duration);
      osc.connect(gain); gain.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime + duration);
    } catch(e) {}
  }
  function toast(message) {
    const el=$("toast"); el.textContent=message; el.classList.add("show");
    clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("show"),2200);
  }
  function go(index) {
    current = Math.max(0, Math.min(screens.length-1,index));
    screens.forEach((id,i)=>$(id).classList.toggle("active",i===current));
    $all(".nav-step").forEach((el,i)=>{el.classList.toggle("current",i===current);el.classList.toggle("done",i<current);});
    window.scrollTo({top:0,behavior:"smooth"});
    tone(420 + current*65,.08);
    if(current===5) startTyping();
  }
  $("beginBtn").addEventListener("click",()=>go(1));
  $("restartTop").addEventListener("click",resetExperience);
  $("soundToggle").addEventListener("click",()=>{
    soundOn=!soundOn; $("soundLabel").textContent=soundOn?"Sound on":"Sound off";
    $("soundToggle").firstChild.textContent=soundOn?"♫ ":"♪ "; if(soundOn)tone(620,.12);
  });
  $("openEnvelope").addEventListener("click",()=>{
    const el=$("openEnvelope"); if(el.classList.contains("opened"))return;
    el.classList.add("opened"); $("envelopeHint").textContent="A LITTLE LOVE, SEALED JUST FOR YOU";
    tone(660,.16,"triangle"); setTimeout(()=>tone(880,.2,"triangle"),150);
    setTimeout(()=>$("toStars").classList.remove("hidden"),850);
  });
  $("toStars").addEventListener("click",()=>go(2));

  function startStarGame() {
    if(gameRunning)return;
    gameRunning=true; score=0; $("starScore").textContent="0 / 5";
    $("gameStart").classList.add("hidden"); $("gameMessage").classList.add("hidden");
    $("wishStrip").textContent="Catch your first star…";
    spawnTimer=setInterval(spawnStar,720);
    starTimer=setTimeout(()=>endStarGame(false),22000);
  }
  function spawnStar() {
    if(!gameRunning)return;
    const area=$("starGame"), star=document.createElement("button");
    star.className="falling-star"; star.type="button"; star.textContent=Math.random()>.2?"✦":"✧";
    star.setAttribute("aria-label","Catch falling star");
    star.style.left=(4+Math.random()*86)+"%";
    const duration=2.3+Math.random()*1.4; star.style.animationDuration=duration+"s";
    star.addEventListener("click",()=>{
      if(!gameRunning)return;
      score++; $("starScore").textContent=score+" / 5";
      $("wishStrip").textContent=wishes[score-1]; tone(700+score*90,.12,"sine");
      star.textContent="✧"; star.style.pointerEvents="none"; star.style.animationPlayState="paused";
      star.style.transform="scale(1.8)"; star.style.opacity="0"; setTimeout(()=>star.remove(),180);
      if(score>=5)endStarGame(true);
    });
    area.appendChild(star); setTimeout(()=>star.remove(),duration*1000+100);
  }
  function endStarGame(won) {
    if(!gameRunning)return; gameRunning=false; clearInterval(spawnTimer);clearTimeout(starTimer);
    $all(".falling-star").forEach(s=>s.remove());
    $("gameMessage").classList.remove("hidden");
    if(won) {
      $("gameMessage").innerHTML="Five wishes, just for you. <span style='display:block;font-size:13px;margin-top:10px;color:#cdb3c4'>You collected every bit of stardust. ✨</span>";
      $("wishStrip").textContent="A little universe is cheering for you. ♡";
      $("toGifts").classList.remove("hidden"); burstConfetti(75);
      tone(880,.18);setTimeout(()=>tone(1100,.25),140);
    } else {
      $("gameMessage").innerHTML="The stars are still here. <span style='display:block;font-size:13px;margin-top:10px;color:#cdb3c4'>Give it another try — you can do it. ♡</span>";
      $("gameStart").classList.remove("hidden"); $("gameStart").querySelector("p").textContent="The stars are waiting for you…";
      $("startGame").textContent="Try again";
    }
  }
  $("startGame").addEventListener("click",startStarGame);
  $("toGifts").addEventListener("click",()=>go(3));

  $all(".gift-card").forEach(card=>card.addEventListener("click",()=>{
    const index=Number(card.dataset.gift);
    if(openedGifts.has(index)){showGift(index);return;}
    openedGifts.add(index);card.classList.add("opened");card.querySelector(".gift-open").textContent="OPENED ✓";
    $("giftProgressText").textContent=openedGifts.size+" of 3 gifts opened";
    $("giftProgress").style.width=(openedGifts.size/3*100)+"%";
    showGift(index);tone(540+index*120,.16,"triangle");
    if(openedGifts.size===3){$("toCake").classList.remove("hidden");burstConfetti(35);}
  }));
  function showGift(index) {
    $("giftModalTitle").textContent=gifts[index].title;
    $("giftModalText").textContent=gifts[index].text;
    $("giftModal").classList.remove("hidden"); $("giftModalDone").focus();
  }
  function closeGift(){ $("giftModal").classList.add("hidden"); }
  $("closeGift").addEventListener("click",closeGift);
  $("giftModalDone").addEventListener("click",closeGift);
  $("giftModal").addEventListener("click",e=>{if(e.target===$("giftModal"))closeGift();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeGift();});
  $("toCake").addEventListener("click",()=>go(4));

  async function startMic() {
    if(!navigator.mediaDevices?.getUserMedia){$("micStatus").textContent="Microphone isn't available here — use the button above.";return;}
    try {
      micStream=await navigator.mediaDevices.getUserMedia({audio:true});
      audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
      const source=audioCtx.createMediaStreamSource(micStream), analyser=audioCtx.createAnalyser();
      analyser.fftSize=512;source.connect(analyser);const data=new Uint8Array(analyser.fftSize);
      $("micStatus").textContent="Microphone ready — blow gently near your mic, or use the button.";
      const listen=()=>{if($("candles").classList.contains("out"))return;analyser.getByteTimeDomainData(data);let sum=0;for(let i=0;i<data.length;i++){let v=(data[i]-128)/128;sum+=v*v;}let rms=Math.sqrt(sum/data.length);if(rms>.19){blowCandles();return;}micFrame=requestAnimationFrame(listen);};
      listen();
    } catch(e){$("micStatus").textContent="Mic permission not enabled. No problem — tap the blow button instead.";}
  }
  function stopMic(){if(micFrame)cancelAnimationFrame(micFrame);if(micStream){micStream.getTracks().forEach(t=>t.stop());micStream=null;}}
  function blowCandles() {
    if($("candles").classList.contains("out"))return;
    $("candles").classList.add("out");stopMic();$("blowBtn").classList.add("hidden");
    $("micStatus").textContent="Wish sent into the universe. May it find its way to you. ♡";
    $("toLetter").classList.remove("hidden");tone(260,.3,"triangle",.05);burstConfetti(120);
  }
  $("blowBtn").addEventListener("click",blowCandles);
  $("toLetter").addEventListener("click",()=>go(5));
  let typingTimer=null;
  function startTyping(){
    if($("typedText").dataset.done==="yes")return;
    clearInterval(typingTimer);const target=$("typedText");target.textContent="";let i=0;
    typingTimer=setInterval(()=>{
      target.textContent+=letter[i]||"";i++;
      if(i>=letter.length){clearInterval(typingTimer);target.dataset.done="yes";$("signoff").classList.remove("hidden");$("finalActions").classList.remove("hidden");burstConfetti(55);}
    },22);
  }
  $("celebrateAgain").addEventListener("click",resetExperience);
  $("copyLink").addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(location.href);toast("Link copied — send her a little magic ♡");}
    catch(e){toast("Copy the page URL from your browser's address bar.");}
  });

  function burstConfetti(count=60){
    const canvas=$("confetti"),ctx=canvas.getContext("2d");canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);
    const bits=Array.from({length:count},()=>({x:innerWidth/2+(Math.random()-.5)*160,y:innerHeight*.38,vx:(Math.random()-.5)*8,vy:-Math.random()*8-2,life:65+Math.random()*40,size:2+Math.random()*4,rot:Math.random()*6,spin:(Math.random()-.5)*.2,hue:Math.random()>.5?340:42}));
    let frame=0;function draw(){ctx.clearRect(0,0,innerWidth,innerHeight);bits.forEach(b=>{b.x+=b.vx;b.y+=b.vy;b.vy+=.16;b.rot+=b.spin;b.life--;ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.rot);ctx.fillStyle=`hsl(${b.hue},65%,${65+Math.random()*12}%)`;ctx.fillRect(-b.size/2,-b.size/2,b.size,b.size*1.7);ctx.restore();});if(++frame<115)requestAnimationFrame(draw);else ctx.clearRect(0,0,innerWidth,innerHeight);}
    draw();
  }
  function resetExperience(){
    clearInterval(spawnTimer);clearTimeout(starTimer);clearInterval(typingTimer);stopMic();gameRunning=false;score=0;openedGifts.clear();
    $("openEnvelope").classList.remove("opened");$("envelopeHint").textContent="TAP THE ENVELOPE TO OPEN";$("toStars").classList.add("hidden");
    $("starScore").textContent="0 / 5";$("gameStart").classList.remove("hidden");$("gameStart").querySelector("p").textContent="Ready to collect some magic?";$("startGame").textContent="Start the game";$("gameMessage").classList.add("hidden");$("wishStrip").textContent="Your wishes will appear here…";$("toGifts").classList.add("hidden");
    $all(".falling-star").forEach(s=>s.remove());$all(".gift-card").forEach(c=>{c.classList.remove("opened");c.querySelector(".gift-open").textContent="OPEN GIFT ↗";});
    $("giftProgressText").textContent="0 of 3 gifts opened";$("giftProgress").style.width="0%";$("toCake").classList.add("hidden");closeGift();
    $("candles").classList.remove("out");$("blowBtn").classList.remove("hidden");$("toLetter").classList.add("hidden");$("micStatus").textContent="Optional: allow microphone access to blow naturally. Your audio is not recorded.";
    $("typedText").textContent="";delete $("typedText").dataset.done;$("signoff").classList.add("hidden");$("finalActions").classList.add("hidden");
    go(0);
  }
  // Mic is requested only after the visitor explicitly chooses the cake chapter.
  const originalGo=go;
  // Keep microphone permission optional and user initiated.
  $("cake").addEventListener("pointerdown",()=>{if(current===4&&!micStream&&!$("candles").classList.contains("out"))startMic();},{once:true});
  window.addEventListener("resize",()=>{const c=$("confetti");c.width=innerWidth*devicePixelRatio;c.height=innerHeight*devicePixelRatio;});
  go(0);
})();
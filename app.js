(() => {
  "use strict";
  const cfg = window.BIRTHDAY_CONFIG || {};
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const toast = $("#toast");
  let toastTimer, currentPhoto = 0, wishMade = false, finaleRevealed = false;

  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  // ---------- Original Web Audio birthday sound identity ----------
  const audio = (() => {
    let ctx, master, musicGain, sfxGain, musicTimer, step = 0, musicOn = false, muted = false, volume = .62;
    const chords = [[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65]];
    const pattern = [0,2,1,3,2,1,2,3];
    const hz = n => 440 * Math.pow(2, (n - 69) / 12);
    function init() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = volume; master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.gain.value = 0; musicGain.connect(master);
      sfxGain = ctx.createGain(); sfxGain.gain.value = .8; sfxGain.connect(master);
      return true;
    }
    function tone(freq, start, duration, peak, type = "sine", destination = sfxGain, detune = 0) {
      if (!ctx) return;
      const osc = ctx.createOscillator(), env = ctx.createGain();
      osc.type = type; osc.frequency.setValueAtTime(freq, start); osc.detune.value = detune;
      env.gain.setValueAtTime(.0001, start);
      env.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), start + .035);
      env.gain.exponentialRampToValueAtTime(.0001, start + duration);
      osc.connect(env); env.connect(destination); osc.start(start); osc.stop(start + duration + .03);
    }
    function note(midi, t, vol = .12, duration = 1.5, dest = musicGain) {
      tone(hz(midi), t, duration, vol, "sine", dest);
      tone(hz(midi) * 2, t, duration * .48, vol * .16, "triangle", dest, 2);
    }
    function musicTick() {
      if (!ctx || !musicOn || muted) return;
      const chord = chords[Math.floor(step / 8) % chords.length];
      const t = ctx.currentTime + .025;
      note(chord[pattern[step % 8]] + 12, t, .075, 1.35);
      if (step % 4 === 0) note(chord[0] - 12, t, .055, 2.1);
      if (step % 8 === 0) {
        note(chord[1] + 12, t + .11, .027, 1.7);
        note(chord[2] + 12, t + .22, .025, 1.7);
      }
      step++;
    }
    function chime(sequence = [72,76,79,84], spacing = .105, peak = .12) {
      if (!init()) return;
      const start = ctx.currentTime + .02;
      sequence.forEach((n, i) => note(n, start + i * spacing, peak, 1.25, sfxGain));
    }
    function effect(kind) {
      if (!init()) return;
      const t = ctx.currentTime + .015;
      if (kind === "pop") { tone(660,t,.16,.09,"sine"); tone(990,t+.035,.2,.045,"sine"); }
      else if (kind === "sparkle") chime([79,84,88], .075, .075);
      else if (kind === "rose") chime([67,72,76], .13, .065);
      else if (kind === "gift") { tone(392,t,.28,.08,"triangle"); chime([72,76,79,84], .09, .09); }
      else if (kind === "balloon") { tone(520,t,.28,.08,"sine"); tone(760,t+.12,.48,.055,"sine"); }
      else if (kind === "memory") { tone(523,t,.35,.06,"sine"); tone(659,t+.08,.55,.045,"sine"); }
      else if (kind === "blow") { // soft airy noise-like filtered oscillator sweep
        const o = ctx.createOscillator(), g = ctx.createGain(), filter = ctx.createBiquadFilter();
        o.type = "sawtooth"; o.frequency.setValueAtTime(170,t); o.frequency.exponentialRampToValueAtTime(65,t+.65);
        filter.type = "lowpass"; filter.frequency.setValueAtTime(700,t); filter.frequency.exponentialRampToValueAtTime(180,t+.65);
        g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.035,t+.12); g.gain.exponentialRampToValueAtTime(.0001,t+.7);
        o.connect(filter); filter.connect(g); g.connect(sfxGain); o.start(t); o.stop(t+.72);
      }
      else if (kind === "celebrate") {
        chime([72,76,79,84,88], .085, .13);
        setTimeout(() => { if (ctx) chime([79,84,88,91], .07, .09); }, 420);
      }
      else if (kind === "letter") chime([60,67,72], .17, .045);
      else chime([72,79,84], .1, .07);
    }
    return {
      get on(){ return musicOn && !muted; }, get volume(){ return volume; }, get muted(){ return muted; },
      async unlock(){ if (!init()) return false; await ctx.resume(); return true; },
      async start(){ if (!await this.unlock()) return false; musicOn = true; musicGain.gain.cancelScheduledValues(ctx.currentTime); musicGain.gain.setTargetAtTime(.36,ctx.currentTime,.8); clearInterval(musicTimer); musicTick(); musicTimer = setInterval(musicTick,440); return true; },
      stop(){ musicOn = false; clearInterval(musicTimer); if (ctx) musicGain.gain.setTargetAtTime(0,ctx.currentTime,.35); },
      toggleMute(){ muted = !muted; if (ctx) master.gain.setTargetAtTime(muted ? 0 : volume,ctx.currentTime,.08); return muted; },
      setVolume(v){ volume = Math.max(0,Math.min(1,Number(v))); if (ctx && !muted) master.gain.setTargetAtTime(volume,ctx.currentTime,.08); },
      play: effect
    };
  })();

  // Personal details, images and text.
  document.title = `23 Looks Beautiful on You — ${cfg.name || "Allyna Mae"}`;
  const heroPhoto = $("#heroPhoto"), finalPhoto = $("#finalPhoto");
  if (cfg.heroPhoto) heroPhoto.src = cfg.heroPhoto;
  if (cfg.finalPhoto) finalPhoto.src = cfg.finalPhoto;
  [heroPhoto, finalPhoto].forEach(img => img?.addEventListener("load", () => img.classList.add("loaded")));
  [heroPhoto, finalPhoto].forEach(img => img?.addEventListener("error", () => img.classList.add("failed")));

  // Opening gate: all audio begins only after this user gesture.
  const gate = $("#welcomeGate");
  $("#enterBirthday").addEventListener("click", async () => {
    gate.classList.add("leaving");
    const unlocked = await audio.unlock();
    if (unlocked) {
      audio.play("celebrate");
      if (cfg.soundEnabledByDefault !== false) await audio.start();
      syncAudioUI();
    }
    confettiBurst(58);
    document.body.classList.add("birthday-entered");
    setTimeout(() => gate.remove(), reduceMotion ? 30 : 850);
  });

  // Music controls: play/pause, mute, and volume.
  const soundButton = $("#soundToggle"), volumeWrap = $("#volumeWrap"), volumeSlider = $("#volumeSlider"), muteButton = $("#muteButton");
  function syncAudioUI(){
    soundButton.setAttribute("aria-pressed",String(audio.on));
    $(".sound-label",soundButton).textContent = audio.on ? "Music on" : "Music off";
    muteButton.setAttribute("aria-pressed",String(audio.muted));
    muteButton.textContent = audio.muted ? "Unmute" : "Mute";
  }
  soundButton.addEventListener("click", async () => {
    try { if (audio.on) audio.stop(); else await audio.start(); syncAudioUI(); }
    catch { showToast("Audio is unavailable in this browser."); }
  });
  muteButton.addEventListener("click", async () => { await audio.unlock(); audio.toggleMute(); syncAudioUI(); });
  volumeSlider.addEventListener("input", e => audio.setVolume(e.target.value / 100));
  volumeWrap.addEventListener("mouseenter", () => volumeWrap.classList.add("expanded"));
  volumeWrap.addEventListener("mouseleave", () => volumeWrap.classList.remove("expanded"));
  volumeWrap.addEventListener("focusin", () => volumeWrap.classList.add("expanded"));
  volumeWrap.addEventListener("focusout", e => { if (!volumeWrap.contains(e.relatedTarget)) volumeWrap.classList.remove("expanded"); });

  // Little interactive objects sprinkled into the editorial layout.
  const objectMessages = cfg.objectMessages || {
    heart: "A little reminder: you are loved more than you know. ♡",
    rose: "If I could, I'd give you flowers every day.",
    star: "I hope every wish you make finds its way to you.",
    gift: "Your biggest gift is simply being you. Happy birthday!",
    balloon: "Up, up, and away—may this year lift you toward every dream."
  };
  $$(".discovery-object").forEach((object, index) => {
    object.addEventListener("click", () => {
      const type = object.dataset.object;
      showToast(objectMessages[type] || "A little surprise, just for you. ♡");
      audio.play(type === "heart" ? "pop" : type === "rose" ? "rose" : type === "gift" ? "gift" : type === "balloon" ? "balloon" : "sparkle");
      if (type === "balloon") {
        object.classList.remove("float-away"); void object.offsetWidth; object.classList.add("float-away");
      } else {
        object.classList.remove("object-pop"); void object.offsetWidth; object.classList.add("object-pop");
      }
      if (index % 2 === 0) sparkleBurst(object);
    });
  });

  // Appreciation cards unfold and can reveal a fresh note on every revisit.
  const thingsGrid = $("#thingsGrid");
  (cfg.littleThings || []).forEach((item, i) => {
    const card = document.createElement("button");
    card.className = "thing-card"; card.type = "button"; card.setAttribute("aria-expanded","false");
    const note = document.createElement("span"); note.className = "thing-note";
    card.innerHTML = `${item.image ? `<img class="thing-photo" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}">` : ""}<span class="thing-index">${String(i+1).padStart(2,"0")}</span><span class="thing-symbol">${escapeHTML(item.symbol || "♡")}</span><span class="thing-title">${escapeHTML(item.title)}</span><span class="thing-prompt">tap to unfold ↗</span>`;
    note.textContent = item.note || "One more reason you're special to me. ♡"; card.appendChild(note);
    card.addEventListener("click", () => {
      const opening = !card.classList.contains("open");
      $$(".thing-card.open").forEach(other => { other.classList.remove("open"); other.setAttribute("aria-expanded","false"); });
      if (opening) {
        const extras = item.alternatives || [];
        note.textContent = extras.length && card.dataset.visited === "yes" ? extras[Math.floor(Math.random()*extras.length)] : (item.note || "One more reason you're special to me. ♡");
        card.dataset.visited = "yes";
        card.classList.add("open"); card.setAttribute("aria-expanded","true");
        audio.play("sparkle"); sparkleBurst(card);
      } else { card.classList.remove("open"); card.setAttribute("aria-expanded","false"); audio.play("pop"); }
    });
    thingsGrid.appendChild(card);
  });

  // Memory gallery and accessible lightbox.
  const gallery = $("#memoryGallery"), memories = cfg.memories || [], modal = $("#imageModal");
  memories.forEach((memory, i) => {
    const button = document.createElement("button"); button.className = `memory-card memory-card-${i+1}`; button.type = "button";
    button.innerHTML = `<span class="memory-index">${String(i+1).padStart(2,"0")} / ${String(memories.length).padStart(2,"0")}</span><span class="memory-placeholder">${escapeHTML(memory.label || "A MEMORY")}<small>add your photo in config.js</small></span><img src="${escapeHTML(memory.image)}" alt="${escapeHTML(memory.caption)}"><span class="memory-caption">${escapeHTML(memory.caption)} <b>↗</b></span>`;
    const img = $("img",button);
    img.addEventListener("load",()=>button.classList.add("has-image"));
    img.addEventListener("error",()=>button.classList.add("no-image"));
    button.addEventListener("click",()=>{ openModal(i); audio.play("memory"); });
    gallery.appendChild(button);
  });
  let lastFocus = null;
  function renderModal(){ const item = memories[currentPhoto]; if (!item) return; $("#modalImage").src=item.image; $("#modalImage").alt=item.caption; $("#modalCaption").textContent=item.caption; $("#modalNote").textContent=item.note || "One of my favorite moments with you. ♡"; }
  function openModal(index){ if(!memories.length)return; currentPhoto=index; lastFocus=document.activeElement; renderModal(); modal.classList.add("visible"); document.body.classList.add("modal-open"); $("#modalClose").focus(); }
  function closeModal(){ modal.classList.remove("visible"); document.body.classList.remove("modal-open"); lastFocus?.focus?.(); }
  function movePhoto(delta){currentPhoto=(currentPhoto+delta+memories.length)%memories.length;renderModal();audio.play("memory");}
  $("#modalClose").addEventListener("click",closeModal); $("#modalPrev").addEventListener("click",()=>movePhoto(-1)); $("#modalNext").addEventListener("click",()=>movePhoto(1));
  modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
  document.addEventListener("keydown",e=>{if(!modal.classList.contains("visible"))return;if(e.key==="Escape")closeModal();if(e.key==="ArrowLeft")movePhoto(-1);if(e.key==="ArrowRight")movePhoto(1);});

  // Twenty-three candles: warm glow, sequential extinguish, and a celebration.
  const candles = $("#candles");
  for(let i=0;i<23;i++){const candle=document.createElement("span");candle.className="candle";candle.style.setProperty("--candle-index",i);candle.innerHTML="<i></i>";candles.appendChild(candle);}
  $("#wishButton").addEventListener("click",async()=>{
    if(wishMade){showToast(cfg.wishAfterMessage || "Your wish is sent into the universe. ♡");return;}
    wishMade=true; await audio.unlock(); audio.play("blow");
    $(".wish-content").classList.add("wish-moment");
    setTimeout(()=>{candles.classList.add("blown");audio.play("celebrate");confettiBurst(95);sparkleBurst($(".cake-scene"));},reduceMotion?20:620);
    $("#wishButton").classList.add("wished");$("#wishButton").innerHTML='Wish sent <span>♡</span>';
    $("#wishResult").textContent=cfg.wishAfterMessage || "Whatever you wished for, I hope life brings it closer to you. ♡";
    $("#wishResult").classList.add("wish-message-reveal");
  });

  // Letter reveal can be replayed without making the reader wait too long.
  const letterBody=$("#letterBody");
  (cfg.letter||[]).forEach((paragraph,i)=>{const p=document.createElement("p");p.textContent=paragraph;if(i===0)p.className="letter-opening";letterBody.appendChild(p);});
  function replayLetter(){
    const paragraphs=$$("p",letterBody); paragraphs.forEach(p=>{p.classList.remove("letter-reveal");p.style.animationDelay="0ms";});
    void letterBody.offsetWidth;
    paragraphs.forEach((p,i)=>{p.style.animationDelay=`${i*240}ms`;p.classList.add("letter-reveal");});
    audio.play("letter");
  }
  $("#replayLetter").addEventListener("click",replayLetter);
  const letterObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){replayLetter();letterObserver.disconnect();}},{threshold:.25});
  letterObserver.observe($("#letter"));

  // Finale surprise and celebration.
  $("#oneMoreSurprise").addEventListener("click",()=>{
    const hidden=$("#hiddenFinalMessage");
    if(!finaleRevealed){finaleRevealed=true;hidden.hidden=false;hidden.classList.add("revealed");$("#oneMoreSurprise").textContent="Read it again, my love ♡";audio.play("celebrate");confettiBurst(120);}
    else {hidden.classList.remove("revealed");void hidden.offsetWidth;hidden.classList.add("revealed");audio.play("letter");}
  });
  let finaleCelebrated=false;
  const finaleObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)&&!finaleCelebrated){finaleCelebrated=true;confettiBurst(75);audio.play("sparkle");}},{threshold:.45});
  finaleObserver.observe($("#finale"));

  // Chapter navigation, scroll reveals and progress.
  const sections=$$(".chapter"),navLinks=$$(".nav-link"),progress=$("#progressFill");
  const navObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)navLinks.forEach(link=>link.classList.toggle("active",link.dataset.nav===entry.target.id));}),{threshold:.35});
  sections.forEach(section=>navObserver.observe(section));
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("in-view");revealObserver.unobserve(entry.target);}}),{threshold:.12});
  $$(".section-heading,.memories-top,.letter-side,.letter-paper,.wish-content,.finale-chapter").forEach(el=>revealObserver.observe(el));
  function updateProgress(){const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=`${max>0?(scrollY/max)*100:0}%`;}
  window.addEventListener("scroll",updateProgress,{passive:true});updateProgress();

  // Lightweight particle bursts, removed automatically to keep DOM lean.
  function confettiBurst(count=54){
    if(reduceMotion)return;
    const colors=["#d94c67","#f2a6bb","#f6c9d5","#ffffff","#b72e4b","#e9b85e"];
    const frag=document.createDocumentFragment();
    for(let i=0;i<count;i++){const bit=document.createElement("i");bit.className="confetti-bit";bit.style.left=`${Math.random()*100}%`;bit.style.background=colors[i%colors.length];bit.style.setProperty("--drift",`${(Math.random()-.5)*260}px`);bit.style.animationDelay=`${Math.random()*.45}s`;frag.appendChild(bit);setTimeout(()=>bit.remove(),2900);}
    document.body.appendChild(frag);
  }
  function sparkleBurst(target){
    if(reduceMotion||!target)return;
    const rect=target.getBoundingClientRect();
    for(let i=0;i<7;i++){const spark=document.createElement("span");spark.className="sparkle-burst";spark.textContent=["✦","✧","♡"][i%3];spark.style.left=`${rect.left+rect.width*(.2+Math.random()*.6)}px`;spark.style.top=`${rect.top+scrollY+rect.height*(.2+Math.random()*.6)}px`;document.body.appendChild(spark);setTimeout(()=>spark.remove(),1100);}
  }
})();

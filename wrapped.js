"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const fmt = (n, decimals=0) => new Intl.NumberFormat("nl-NL",{minimumFractionDigits:decimals,maximumFractionDigits:decimals}).format(n);
  const pct = (n,d,decimals=0) => fmt(n/d*100,decimals)+"%";
  const photo = (slug,classes="",alt="") => '<img class="'+esc(classes)+'" src="players/'+esc(slug)+'.webp" data-photo="'+esc(slug)+'" alt="'+esc(alt)+'" draggable="false">';
  // Portraits are checked in with this standalone edition.
  function wirePhotos(root) {
    root.querySelectorAll("img[data-photo]").forEach(img => {
      const fallback = () => { img.hidden = true; };
      img.addEventListener("error", fallback);
      if (img.complete && !img.naturalWidth) fallback();
    });
  }
  function showRoster(data) {
    $("cutoff").textContent="Stand "+data.cutoff;
    $("roster").innerHTML=data.players.map(p=>{
      const tag=p.available?"a":"article";
      const attr=p.available?' href="'+esc(p.id)+'.html" aria-label="Open '+esc(p.name)+'s Wrapped"':'';
      return '<'+tag+' class="player-card '+(p.available?"available":"")+'"'+attr+'>'+
        photo(p.photo,"",p.name)+'<span class="state">'+(p.available?"Bekijk Wrapped":"Volgt")+'</span><h3>'+esc(p.name)+'</h3><p>'+esc(p.role)+'</p>'+(p.available?'<span class="card-arrow" aria-hidden="true">→</span>':'')+'</'+tag+'>';
    }).join("");
    wirePhotos($("roster"));
  }
  function bennieSlides(data) {
    const b=data.bennie, c=b.career, t=b.tracked, m=b.bestAssistMatch, session=b.bestAssistSession;
    const tracked="Gevolgde wedstrijden · 13 okt – 23 dec";
    const career="EA-carrièretotaal · 23 december";
    const ev="EA-eventcodes · "+t.eventMatches+" van "+t.matches+" wedstrijden";
    const most=b.duos.reduce((a,x)=>x.matches>a.matches?x:a);
    const best=b.duos.reduce((a,x)=>x.wins/x.matches>a.wins/a.matches?x:a);
    return [
      {kind:"hero",theme:"purple",kicker:"Jouw Frambroos 2026",name:"Bennie",title:"De snor. De pass. Het praatje.",copy:"Een jaar waarin je het liefst de assist gaf. En daarna uitlegde waarom.",portrait:"xero-023"},
      {theme:"gold",kicker:"Aanwezigheid",title:"Thuis wisten ze inmiddels waar je was.",number:fmt(c.matches),label:"wedstrijden in je clubcarrière",copy:"Je was in "+fmt(t.matches)+" van de "+fmt(data.clubMatches)+" gevolgde wedstrijden van de partij.",stats:[[pct(t.matches,data.clubMatches),"Aanwezigheid"],[fmt(Math.round(t.gameMinutes)),"Virtuele speelminuten"]],source:"Carrièretotaal EA; aanwezigheid en virtuele minuten sinds 13 okt."},
      {theme:"cream",kicker:"Afmaken",title:"Schieten kon je al.",number:fmt(c.goals),label:"goals in je clubcarrière",copy:"Van de "+fmt(t.shots)+" geregistreerde schoten gingen er "+fmt(t.goals)+" in. De rest was voor de keeper of het achterliggende landschap.",stats:[[fmt(t.goals/t.matches,2),"Goals per wedstrijd"],[pct(t.goals,t.shots),"Conversie"]],source:"Carrièretotaal EA; rendement in gevolgde wedstrijden."},
      {theme:"purple",kicker:"Aangever",title:"Zelf scoren is ook maar alleen.",number:fmt(c.assists),label:"assists in je clubcarrière",copy:"De meeste assists van de zes spelers. Je gaf er "+fmt(t.assists)+" sinds 13 oktober, waaronder "+fmt(session.assists)+" op één avond.",stats:[[fmt(t.assists/t.matches,2),"Assists per wedstrijd"],[fmt(t.passes),"Geslaagde passes"],[pct(t.passes,t.passAttempts),"Passnauwkeurigheid"],[fmt(session.matches),"Potjes op 26 oktober"]],source:"Carrièretotaal EA; overige cijfers sinds 13 okt."},
      {theme:"dark",kicker:"Het vuile werk",title:"Soms stond je ook aan de goede kant van de bal.",number:fmt(t.tackles),label:"gewonnen tackles",copy:"Ook nog nuttig zonder de bal. Wie had dat gedacht?",stats:[[fmt(t.redCards),"Rode kaarten"],[pct(t.tackles,t.tackleAttempts),"Tackles geslaagd"],[fmt(t.tackleAttempts),"Tacklepogingen"],[fmt(t.interceptions),"Onderscheppingen*"]],source:tracked+" · *eventcodes: "+t.eventMatches+" wedstrijden"},
      {theme:"gold",kicker:"De jury",title:"Het cijfer dat Bennie graag hoort.",number:fmt(c.rating,1),label:"gemiddelde rating volgens EA",copy:"De perfecte 10 verscheen drie keer op het scherm. De rest was volgens Bennie natuurlijk discutabel.",stats:[[fmt(c.mom),"MOTM carrière"],[fmt(t.mom),"MOTM sinds 13 okt"],[fmt(t.rating,1),"Rating sinds 13 okt"],[fmt(t.perfectRatings),"Perfecte tienen"]],source:"Carrièretotalen EA en gevolgde wedstrijden."},
      {theme:"cream",kicker:"Resultaat",title:"Met Bennie kan het alle kanten op.",number:pct(t.wins,t.matches,1),label:"gewonnen wanneer jij meespeelde",copy:"Zonder jou won de club "+fmt(t.withoutWins)+" van "+fmt(t.withoutMatches)+" potjes. Te weinig om conclusies te trekken. Gelukkig maar.",stats:[[fmt(t.wins),"Gewonnen"],[fmt(t.draws),"Gelijk"],[fmt(t.losses),"Verloren"],[fmt(t.withoutMatches),"Wedstrijden zonder jou"]],source:tracked+" · aanwezigheid, geen causaal effect"},
      {theme:"purple",kind:"duo",kicker:"Je maatje",title:"Samen op het veld.",number:fmt(most.matches),label:"wedstrijden met "+most.name,copy:"Jouw meest trouwe combinatie. De hoogste winratio had je met "+best.name+": "+pct(best.wins,best.matches,1)+".",bars:[most,best,...b.duos.filter(x=>x!==most&&x!==best)].map(x=>({label:x.name,value:x.matches,max:most.matches,display:fmt(x.matches)})),source:tracked+" · gedeelde wedstrijden, geen directe assists"},
      {theme:"dark",kicker:"Niemand vroeg hierom",title:"De persoonlijke sponsor van iedere keeper.",number:fmt(t.savedShots),label:"schoten gered door de keeper",copy:"Niet alles ging erin. Maar tegen "+m.opponent+" gaf je wel "+fmt(m.assists)+" assists én maakte je zelf een goal.",stats:[[fmt(m.assists),"Assists in één pot"],[m.score,"Uitslag op 7 december"]],source:ev+" · record uit gevolgde wedstrijden"},
      {kind:"award",theme:"dark",kicker:"Jouw Frambroos-award 2026",title:"DE GROTE AANGEVER",copy:"Niet zomaar een snor. De hofleverancier van de club.",portrait:"xero-023-vorm",stats:[[fmt(c.matches),"Wedstrijden"],[fmt(c.goals),"Goals"],[fmt(c.assists),"Assists"]],source:career}
    ];
  }
  function statMarkup(stats) {return stats?.length?'<dl class="slide-stats">'+stats.map(([value,label])=>'<div class="slide-stat"><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join("")+'</dl>':"";}
  function barsMarkup(bars) { return bars?.length?'<div class="bars">'+bars.map(b=>'<div class="bar-row"><span>'+esc(b.label)+'</span><strong>'+esc(b.display)+'</strong><div class="bar-track" aria-hidden="true"><span class="bar-fill" style="width:'+Math.min(100,b.value/b.max*100)+'%"></span></div></div>').join("")+'</div>':""; }
  function renderSlide(slide) {
    const heading='<p class="slide-kicker">'+esc(slide.kicker)+'</p>';
    const source=slide.source?'<p class="source">'+esc(slide.source)+'</p>':"";
    if(slide.kind==="hero") return photo(slide.portrait,"portrait","Bennie in Frambroos-tenue")+'<div class="slide-content">'+heading+'<h1 class="hero-name">'+esc(slide.name)+'<em>2026.</em></h1><div class="hero-bottom"><h2 class="slide-title">'+esc(slide.title)+'</h2><p class="slide-copy">'+esc(slide.copy)+'</p></div></div>';
    if(slide.kind==="award") return photo(slide.portrait,"portrait","Bennie in actie")+'<div class="slide-content">'+heading+'<h1 class="slide-title">'+esc(slide.title)+'</h1><p class="slide-copy">'+esc(slide.copy)+'</p><div class="slide-main">'+statMarkup(slide.stats)+source+'</div></div>';
    return '<div class="slide-content">'+heading+'<h1 class="slide-title">'+esc(slide.title)+'</h1><div class="slide-main"><p class="big-number '+(String(slide.number).length>4?"wide":"")+'">'+esc(slide.number)+'</p><p class="big-label">'+esc(slide.label)+'</p><p class="slide-copy">'+esc(slide.copy)+'</p>'+barsMarkup(slide.bars)+statMarkup(slide.stats)+source+'</div></div>';
  }
  function showStory(data) {
    const player=document.body.dataset.player;
    if(player!=="bennie") throw new Error("Onbekende speler");
    const slides=bennieSlides(data), total=slides.length;
    const stepFromHash=()=>Math.min(total-1,Math.max(0,Math.floor(Number(location.hash.replace("#",""))||1)-1));
    let index=stepFromHash();
    $("method-text").textContent=data.methodology;
    $("progress").innerHTML=slides.map((_,i)=>'<button type="button" aria-label="Ga naar slide '+(i+1)+'" data-step="'+i+'"></button>').join("");
    const progress=[...$("progress").querySelectorAll("button")];
    function paint(updateUrl=true) {
      const s=slides[index], stage=$("slide");
      stage.className="slide "+s.theme+(s.kind?" slide-"+s.kind+" "+s.kind:"");
      stage.innerHTML=renderSlide(s);
      // Start transition only on the newly rendered slide.
      stage.classList.add("animate"); wirePhotos(stage);
      $("counter").textContent=String(index+1).padStart(2,"0")+" / "+total;
      progress.forEach((p,i)=>{
        p.classList.toggle("done",i<index);p.classList.toggle("current",i===index);
        if(i===index)p.setAttribute("aria-current","step");else p.removeAttribute("aria-current");
      });
      $("prev").disabled=index===0;
      $("next").textContent=index===total-1?"↺":"→";
      $("next").setAttribute("aria-label",index===total-1?"Bekijk opnieuw":"Volgende slide");
      $("feedback").textContent="";
      if(updateUrl)history.replaceState(null,"","#"+(index+1));
    }
    function go(i){index=Math.min(total-1,Math.max(0,i));paint();}
    progress.forEach((p,i)=>p.addEventListener("click",()=>go(i)));
    $("prev").addEventListener("click",()=>go(index-1));
    $("next").addEventListener("click",()=>go(index===total-1?0:index+1));
    $("restart").addEventListener("click",()=>go(0));
    window.addEventListener("hashchange",()=>{index=stepFromHash();paint(false);});
    document.addEventListener("keydown",e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||["INPUT","TEXTAREA","SELECT"].includes(e.target.tagName))return;
      if(e.key==="ArrowLeft"){e.preventDefault();go(index-1);}
      if(e.key==="ArrowRight"){e.preventDefault();go(index+1);}
      if(e.key==="Home"){e.preventDefault();go(0);}
      if(e.key==="End"){e.preventDefault();go(total-1);}
    });
    let start=null;
    $("slide").addEventListener("touchstart",e=>{start=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;},{passive:true});
    $("slide").addEventListener("touchend",e=>{
      if(!start)return;const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];
      if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)go(index+(dx<0?1:-1));start=null;
    },{passive:true});
    $("share").addEventListener("click",async()=>{
      try{
        if(navigator.share){await navigator.share({title:"Bennie · Frambroos Wrapped 2026",url:location.href});return;}
        if(navigator.clipboard){await navigator.clipboard.writeText(location.href);$("feedback").textContent="Link gekopieerd.";}
        else $("feedback").textContent="Kopieer de link uit de adresbalk.";
      }catch(e){if(e.name!=="AbortError")$("feedback").textContent="Kopieer de link uit de adresbalk.";}
    });
    paint();
  }
  fetch("stats.json?v=1").then(r=>{if(!r.ok)throw new Error("Data niet gevonden");return r.json();}).then(data=>{
    if(document.body.dataset.page==="index")showRoster(data);else showStory(data);
  }).catch(()=>{
    const target=$("roster")||$("slide");target.textContent="Wrapped kon niet worden geladen. Vernieuw de pagina om het opnieuw te proberen.";
  });
})();

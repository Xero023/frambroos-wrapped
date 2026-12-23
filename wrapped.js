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
    const tracked="Wedstrijddata · 13 okt – 23 dec";
    const mixed="Carrièrecijfer + wedstrijddata sinds 13 okt";
    const most=b.duos.reduce((a,x)=>x.matches>a.matches?x:a);
    const best=b.duos.reduce((a,x)=>x.wins/x.matches>a.wins/a.matches?x:a);
    return [
      {kind:"hero",theme:"dark",kicker:"Frambroos / Wrapped 2026",name:"Bennie",title:"De man, de snor, de assist.",copy:"300 potjes. En nog steeds weet jij precies hoe het beter kan.",portrait:"xero-023"},
      {theme:"gold",kicker:"Speeltijd",title:"Een hobby die een beetje uit de hand liep.",number:fmt(c.matches),label:"wedstrijden voor Frambroos",copy:"Je stond langer op het veld dan Snoek thuis de was heeft gevouwen. Zeg je waarschijnlijk zelf.",stats:[[fmt(Math.round(t.gameMinutes)),"Virtuele speelminuten sinds 13 okt"],[pct(t.matches,data.clubMatches),"Aanwezigheid sinds 13 okt"]],source:"Wedstrijden: carrière · minuten: virtuele wedstrijdklok"},
      {theme:"silver",kicker:"Afmaken",title:"Toch nog in het net.",number:fmt(c.goals),label:"doelpunten in je clubcarrière",copy:"Sinds oktober scoorde je gemiddeld iedere "+fmt(t.gameMinutes/t.goals)+" virtuele minuten. De keeper kon even bijkomen.",stats:[[fmt(c.goals/c.matches,2),"Goals per carrièrewedstrijd"],[pct(t.goals,t.shots),"Conversie sinds 13 okt"]],source:mixed},
      {theme:"purple",kicker:"De aangever",title:"Wie heeft er nou zelf gescoord?",number:fmt(c.assists),label:"assists · de meeste van de club",copy:"Je ploeggenoten mogen inmiddels wel een bloemetje sturen.",stats:[[fmt(c.assists/c.matches,2),"Assists per carrièrewedstrijd"],[fmt(t.passes),"Geslaagde passes sinds 13 okt"],[fmt(t.throughBalls),"Steekpasses sinds 13 okt*"],[fmt(t.secondAssists),"Voorassists sinds 13 okt*"]],source:mixed+" · *eventdata: "+t.eventMatches+" potjes"},
      {theme:"dark",kicker:"Het vuile werk",title:"Verdedigen? Blijkbaar ook.",number:fmt(t.tackles),label:"gewonnen tackles",copy:"Bedankt namens de gehele verdediging. Ook namens de mensen die na jouw sliding nog overeind stonden.",stats:[[fmt(t.interceptions),"Onderscheppingen*"],[pct(t.tackles,t.tackleAttempts),"Tackles geslaagd"]],source:tracked+" · *eventdata: "+t.eventMatches+" potjes"},
      {theme:"gold",kicker:"Man of the Match",title:"Bescheiden blijven is optioneel.",number:fmt(c.mom)+"×",label:"man of the match",copy:"We weten het, Bennie. Je hoeft het niet nog een keer uit te leggen.",stats:[[fmt(c.rating,1),"Gemiddelde carrièrerating"],[fmt(t.perfectRatings),"Perfecte tienen sinds 13 okt"]],source:mixed},
      {theme:"purple",kicker:"Clubimpact",title:"Je had overal een hand in.",number:pct(t.goals+t.assists,t.teamGoals,1),label:"betrokken bij de doelpunten van jouw team",copy:"Bij bijna de helft van de goals tijdens jouw wedstrijden stond je naam op de een of andere manier genoteerd.",meter:[{value:t.goals+t.assists,max:t.teamGoals}],stats:[[fmt(t.goals+t.assists),"Goals + assists"],[fmt(t.teamGoals),"Clubgoals met jou"],[pct(t.wins,t.matches,1),"Gewonnen met jou"],[fmt(t.wins),"Overwinningen met jou"]],source:tracked},
      {kind:"duo",theme:"purple",kicker:"Je favoriete teamgenoot",title:most.name.toUpperCase()+".",number:fmt(most.matches),label:"wedstrijden samen",copy:"Of jullie het nou leuk vinden of niet. Samen weten jullie wie de echte sterkhouders zijn.",portraits:["xero-023","konijnenlover22"],stats:[[pct(most.wins,most.matches,1),"Samen gewonnen"],[pct(best.wins,best.matches,1),"Hoogste winratio: "+best.name]],source:tracked+" · gedeelde wedstrijden"},
      {theme:"silver",kicker:"Jouw topavond",title:"De assistfabriek draaide overuren.",number:fmt(session.assists),label:"assists op één avond",copy:"Op "+session.date+" verdeelde je de ballen alsof het je laatste werkdag was.",match:{score:m.score,detail:"Tegen "+m.opponent+" op "+m.date},stats:[[fmt(session.matches),"Wedstrijden op die avond"],[fmt(m.assists),"Persoonlijk record assists in één pot"]],source:tracked+" · twee verschillende records"},
      {theme:"dark",kicker:"De pijnlijke statistiek",title:"De reclameborden willen je spreken.",number:fmt(t.shots),label:"schoten gelost sinds 13 oktober",copy:"Je schiet graag hard. De keepers van de competitie hebben daar gemengde gevoelens over.",meter:[{value:t.goals,max:t.shots},{value:t.savedShots,max:t.shots}],stats:[[fmt(t.goals),"Schoten die erin gingen"],[fmt(t.savedShots),"Gered door de keeper*"]],source:tracked+" · *eventdata: "+t.eventMatches+" potjes"},
      {kind:"badges",theme:"gold",kicker:"Frambroos Awards 2026",title:"Jouw erelijst.",awards:b.awards,source:"Records binnen de zes vaste spelers · carrière of sinds 13 okt"},
      {kind:"poster",theme:"dark",kicker:"FRAMBROOS WRAPPED / 2026",name:"Bennie",role:"The Playmaker",portrait:"xero-023-vorm",stats:[[fmt(c.matches),"Wedstrijden"],[fmt(c.goals),"Goals"],[fmt(c.assists),"Assists"],[fmt(c.rating,1),"Rating"],[fmt(c.mom),"MOTM"],[fmt(c.goals+c.assists),"G+A"]],source:"Carrièretotalen · 23 december 2026"}
    ];
  }
  function statMarkup(stats) {return stats?.length?'<dl class="slide-stats">'+stats.map(([value,label])=>'<div class="slide-stat"><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join("")+'</dl>':"";}
  function meterMarkup(meter) {
    return meter?.length?'<div class="meter '+(meter.length>1?"dual":"")+'" aria-hidden="true">'+meter.map(x=>'<span style="width:'+Math.min(100,x.value/x.max*100)+'%"></span>').join("")+'</div>':"";
  }
  function matchMarkup(match) {return match?'<div class="match-strip"><strong>'+esc(match.score)+'</strong><span>'+esc(match.detail)+'</span></div>':"";}
  function badgeMarkup(awards) {
    const symbol={creator:"↗",defender:"◆",discipline:""};
    return '<div class="badge-list">'+awards.map(a=>'<div class="award-row"><div class="award-medal '+esc(a.kind)+'" aria-hidden="true"><span class="award-symbol">'+symbol[a.kind]+'</span></div><div class="award-text"><h2>'+esc(a.title)+'</h2><p>'+esc(a.achievement)+' · '+fmt(a.value)+'</p><small>'+esc(a.scope)+'</small></div></div>').join("")+'</div>';
  }
  function renderSlide(slide) {
    const heading='<p class="slide-kicker">'+esc(slide.kicker)+'</p>';
    const source=slide.source?'<p class="source">'+esc(slide.source)+'</p>':"";
    if(slide.kind==="hero") return photo(slide.portrait,"portrait","Bennie in Frambroos-tenue")+'<div class="slide-content">'+heading+'<h1 class="hero-name">'+esc(slide.name)+'<em>2026.</em></h1><div class="hero-bottom"><h2 class="slide-title">'+esc(slide.title)+'</h2><p class="slide-copy">'+esc(slide.copy)+'</p></div></div>';
    if(slide.kind==="poster") return photo(slide.portrait,"portrait","Bennie in actie")+'<div class="slide-content">'+heading+'<img class="poster-logo" src="crest.png" alt="Frambroos"><h1 class="hero-name">'+esc(slide.name)+'</h1><p class="poster-role">'+esc(slide.role)+'</p><div class="slide-main">'+statMarkup(slide.stats)+source+'</div></div>';
    if(slide.kind==="badges") return '<div class="slide-content">'+heading+'<h1 class="slide-title">'+esc(slide.title)+'</h1>'+badgeMarkup(slide.awards)+source+'</div>';
    const duo=slide.kind==="duo"?'<div class="duo-photos">'+slide.portraits.map((p,i)=>photo(p,"",i?"Petra":"Bennie")).join("")+'</div>':"";
    return '<div class="slide-content">'+heading+'<h1 class="slide-title">'+esc(slide.title)+'</h1>'+duo+'<div class="slide-main"><p class="big-number '+(String(slide.number).length>4?"wide":"")+'">'+esc(slide.number)+'</p><p class="big-label">'+esc(slide.label)+'</p>'+meterMarkup(slide.meter)+'<p class="slide-copy">'+esc(slide.copy)+'</p>'+matchMarkup(slide.match)+statMarkup(slide.stats)+source+'</div></div>';
  }
  async function downloadPoster(data) {
    const loadImage=src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});
    const [portrait,crest]=await Promise.all([loadImage("players/xero-023-vorm.webp"),loadImage("crest.png")]);
    const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1350;const ctx=canvas.getContext("2d");
    const gradient=ctx.createRadialGradient(790,480,40,690,500,850);gradient.addColorStop(0,"#503375");gradient.addColorStop(.55,"#16121d");gradient.addColorStop(1,"#09090b");ctx.fillStyle=gradient;ctx.fillRect(0,0,1080,1350);
    ctx.strokeStyle="#ffffff0e";ctx.lineWidth=2;for(let i=-900;i<1600;i+=135){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i-950,1350);ctx.stroke();}
    ctx.fillStyle="#e8c85b";ctx.font="bold 26px Arial";ctx.fillText("FRAMBROOS WRAPPED / 2026",66,80);
    ctx.drawImage(crest,930,50,82,82);ctx.fillStyle="#f7f5ef";ctx.font="900 142px Impact, Arial Narrow, Arial";ctx.fillText("BENNIE",60,219,915);
    ctx.fillStyle="#e8c85b";ctx.font="bold 32px Arial";ctx.fillText("THE PLAYMAKER",66,273);
    const scale=Math.min(835/portrait.width,840/portrait.height),w=portrait.width*scale,h=portrait.height*scale;ctx.drawImage(portrait,1080-w+40,970-h,w,h);
    const fade=ctx.createLinearGradient(0,695,0,1060);fade.addColorStop(0,"#09090b00");fade.addColorStop(1,"#09090b");ctx.fillStyle=fade;ctx.fillRect(0,695,1080,655);
    ctx.fillStyle="#09090b";ctx.fillRect(0,1058,1080,292);ctx.strokeStyle="#e8c85b";ctx.beginPath();ctx.moveTo(66,950);ctx.lineTo(1014,950);ctx.stroke();
    const c=data.bennie.career,stats=[[fmt(c.matches),"WEDSTRIJDEN"],[fmt(c.goals),"GOALS"],[fmt(c.assists),"ASSISTS"],[fmt(c.rating,1),"RATING"],[fmt(c.mom),"MOTM"],[fmt(c.goals+c.assists),"G+A"]];
    stats.forEach(([n,l],i)=>{const x=66+(i%3)*325,y=1035+Math.floor(i/3)*130;ctx.fillStyle="#f7f5ef";ctx.font="900 64px Arial";ctx.fillText(n,x,y);ctx.fillStyle="#aaa6b0";ctx.font="bold 21px Arial";ctx.fillText(l,x,y+34);});
    ctx.fillStyle="#a5a1ad";ctx.font="20px Arial";ctx.fillText("Carrièretotalen · 23 december 2026",66,1310);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));if(!blob)throw new Error("Poster kon niet worden gemaakt");
    const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="frambroos-wrapped-bennie-2026.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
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
      $("download").hidden=s.kind!=="poster";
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
    $("download").addEventListener("click",async()=>{try{await downloadPoster(data);$("feedback").textContent="Poster gedownload.";}catch{$("feedback").textContent="Download mislukt. Probeer opnieuw.";}});
    $("share").addEventListener("click",async()=>{
      try{
        if(navigator.share){await navigator.share({title:"Bennie · Frambroos Wrapped 2026",url:location.href});return;}
        if(navigator.clipboard){await navigator.clipboard.writeText(location.href);$("feedback").textContent="Link gekopieerd.";}
        else $("feedback").textContent="Kopieer de link uit de adresbalk.";
      }catch(e){if(e.name!=="AbortError")$("feedback").textContent="Kopieer de link uit de adresbalk.";}
    });
    paint();
  }
  fetch("stats.json?v=2").then(r=>{if(!r.ok)throw new Error("Data niet gevonden");return r.json();}).then(data=>{
    if(document.body.dataset.page==="index")showRoster(data);else showStory(data);
  }).catch(()=>{
    const target=$("roster")||$("slide");target.textContent="Wrapped kon niet worden geladen. Vernieuw de pagina om het opnieuw te proberen.";
  });
})();

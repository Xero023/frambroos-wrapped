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
        photo(p.photo,"",p.name)+'<span class="state">'+(p.available?"Bekijk Wrapped":"Volgt")+'</span><h3>'+esc(p.name)+'</h3><p>'+esc(p.role)+'</p>'+(p.available?'<i class="card-arrow ui-arrow" aria-hidden="true"></i>':'')+'</'+tag+'>';
    }).join("");
    wirePhotos($("roster"));
  }
  // One common twelve-slide structure: identical metrics, periods and order for each player.
  const narratives={
    bennie:{
      role:"The Playmaker",heroTitle:"De man, de snor, de assist.",
      hero:(c)=>fmt(c.matches)+" potjes. En nog steeds weet jij precies hoe het beter kan.",
      gamesTitle:"Een hobby die een beetje uit de hand liep.",games:"Je stond langer op het veld dan Snoek thuis de was heeft gevouwen. Zeg je waarschijnlijk zelf.",
      goalsTitle:"Toch nog in het net.",goals:(t)=>"Sinds oktober scoorde je gemiddeld iedere "+fmt(t.gameMinutes/t.goals)+" virtuele minuten. De keeper kon even bijkomen.",
      assistsTitle:"Wie heeft er nou zelf gescoord?",assistsLabel:"assists · de meeste van de club",assists:"Je ploeggenoten mogen inmiddels wel een bloemetje sturen.",
      tacklesTitle:"Verdedigen? Blijkbaar ook.",tackles:"Bedankt namens de gehele verdediging. Ook namens de mensen die na jouw sliding nog overeind stonden.",
      momTitle:"Bescheiden blijven is optioneel.",mom:"We weten het, Bennie. Je hoeft het niet nog een keer uit te leggen.",
      impactTitle:"Je had overal een hand in.",impact:"Bij bijna de helft van de goals tijdens jouw wedstrijden stond je naam op de een of andere manier genoteerd.",
      duo:"Of jullie het nou leuk vinden of niet. Samen weten jullie wie de echte sterkhouders zijn.",
      recordTitle:"De assistfabriek draaide overuren.",record:(session)=>"Op "+session.date+" verdeelde je de ballen alsof het je laatste werkdag was.",
      painTitle:"De reclameborden willen je spreken.",pain:"Je schiet graag hard. De keepers van de competitie hebben daar gemengde gevoelens over."
    },
    petra:{
      role:"The Golden Boot",heroTitle:"De bril, de goals, de machine.",
      hero:(c)=>fmt(c.matches)+" potjes. Tegenstanders hopen nog altijd dat je een keer een avondje vrij neemt.",
      gamesTitle:"Een rustdag? Wat is dat?",games:"Je stond bijna iedere speelavond op het veld. De rest van Frambroos moest alleen nog even aansluiten.",
      goalsTitle:"Iemand moest ze maken.",goals:(t)=>"Sinds oktober scoorde je gemiddeld iedere "+fmt(t.gameMinutes/t.goals)+" virtuele minuten. Kennelijk is dat nog steeds niet goed genoeg voor jezelf.",
      assistsTitle:"Je kunt ze ook afgeven.",assistsLabel:"assists in je clubcarrière",assists:"Zelfs als je niet scoorde, moest de keeper van de tegenstander alsnog aan het werk. Graag gedaan, jongens.",
      tacklesTitle:"Ook zonder de bal actief.",tackles:"Je kreeg geen enkele rode kaart in de gevolgde wedstrijden. Misschien even doorgeven aan Bennie.",
      momTitle:"De lat ligt belachelijk hoog.",mom:"Zelfs met een 10 op het scherm is er waarschijnlijk nog ruimte voor verbetering. Aldus Petra.",
      impactTitle:"Bijna overal een hand in.",impact:"Bij bijna de helft van alle clubgoals tijdens jouw wedstrijden was je betrokken. De overige goals waren kennelijk zonder jouw hulp gelukt.",
      duo:"Of jullie het nou leuk vinden of niet. Samen weten jullie precies wie de echte sterkhouders zijn.",
      recordTitle:"Een avondje anderen laten scoren.",record:(session)=>"Op "+session.date+" gaf je in "+fmt(session.matches)+" wedstrijden "+fmt(session.assists)+" assists. Dat is nog eens teamwerk.",
      painTitle:"Werkverschaffing voor keepers.",pain:"De keepers kregen geen seconde rust. De clubtopscorer schiet kennelijk ook graag hun kant op."
    },
    snoek:{
      role:"The Aerial Threat",heroTitle:"Boven de rest. Letterlijk.",
      hero:(c)=>fmt(c.matches)+" potjes. De was is inmiddels ook bijna klaar.",
      gamesTitle:"De was moest maar even wachten.",games:"Niet iedere avond vrij, maar als je er was, wist de hele kleedkamer het.",
      goalsTitle:"De lucht is van jou.",goals:(t)=>"Sinds oktober scoorde je gemiddeld iedere "+fmt(t.gameMinutes/t.goals)+" virtuele minuten. Volgens jezelf had dat sneller gekund.",
      assistsTitle:"Afgeven kan dus ook.",assistsLabel:"assists in je clubcarrière",assists:"Zelfs jij laat af en toe iemand anders juichen. Petra in het bijzonder.",
      tacklesTitle:"Ook beneden gebeurt er iets.",tackles:"Mo zal blij zijn dat je af en toe ook op eigen helft bent gesignaleerd.",
      momTitle:"Je wist het natuurlijk al.",mom:"Bescheidenheid is nooit echt jouw sterkste statistiek geweest.",
      impactTitle:"Gemist als je er niet bent.",impact:"Bij meer dan de helft van de clubgoals tijdens jouw wedstrijden was je betrokken. Helaas weet je dat nu ook.",
      duo:"Net zoveel wedstrijden met Bennie als met Petra. Maar met Petra won je er eentje meer. Toeval?",
      recordTitle:"Een avondje zonder eigenbelang.",record:(session)=>"Op "+session.date+" deelde je "+fmt(session.assists)+" assists uit. De wasmand bleef onaangeroerd.",
      painTitle:"Niet elke bal hoeft erin.",pain:"Je hebt genoeg geschoten. De keeper van de tegenpartij heeft ook nog iets te doen."
    },
    terry:{
      role:"The Everywhere Man",heroTitle:"Links, rechts, spits. Ja.",
      hero:(c)=>fmt(c.matches)+" potjes. Niemand weet waar je loopt. Zelfs de tegenstander niet.",
      gamesTitle:"Stilstaan is geen optie.",games:"Bennie probeert je te coachen in het Engels. Jij knikt en rent de andere kant op.",
      goalsTitle:"Van overal gevaarlijk.",goals:(t)=>"Sinds oktober scoorde je gemiddeld iedere "+fmt(t.gameMinutes/t.goals)+" virtuele minuten. Posities zijn kennelijk een suggestie.",
      assistsTitle:"Ook op de juiste plek.",assistsLabel:"assists in je clubcarrière",assists:"De rest wil graag weten of dit allemaal opzet was. Hou dat vooral geheim.",
      tacklesTitle:"Zelfs op eigen helft.",tackles:"Van rechtsbuiten tot achterin. De trainer heeft inmiddels opgegeven een positie op te schrijven.",
      momTitle:"Blijven lachen.",mom:"Volgens EA de hoogste gemiddelde carrièrerating van de zes. En gewoon weer naar de gym.",
      impactTitle:"Overal en nergens.",impact:"Bij bijna de helft van de clubgoals tijdens jouw wedstrijden was je betrokken. Niet gek voor iemand die moeilijk te coachen is.",
      duo:"Evenveel potjes met Bennie als met Petra. Met Petra won je er twee meer. Bennie legt het later wel uit in het Engels.",
      recordTitle:"De assistmachine.",record:(session)=>"Op "+session.date+" gaf je "+fmt(session.assists)+" assists. Dat is een hele avond niemand kunnen vertellen waar je stond.",
      painTitle:"Gewoon nog een keer proberen.",pain:"De keeper redt er genoeg. Je blijft vrolijk schieten alsof er niets gebeurd is."
    },
    mo:{
      role:"The Enforcer",heroTitle:"Meer dan een middenvelder.",
      hero:(c)=>fmt(c.matches)+" potjes. En minstens zoveel tactische besprekingen.",
      gamesTitle:"De motor blijft draaien.",games:"Je stond er weer. En je hebt de rest ook keurig verteld waar zij hadden moeten staan.",
      goalsTitle:"Af en toe zelf maar doen.",goals:(t)=>"Sinds oktober scoorde je gemiddeld iedere "+fmt(t.gameMinutes/t.goals)+" virtuele minuten. De rest van de tijd stond je hun fouten op te ruimen.",
      assistsTitle:"Het begint op het middenveld.",assistsLabel:"assists in je clubcarrière",assists:"Een goede aanval begint bij een goede balverovering. Dat leg je desnoods nog een keer uit.",
      tacklesTitle:"Geen doorgang.",tackles:"De tegenstander mag er langs. Alleen zonder bal. Bedankt namens de achterste vier.",
      momTitle:"Eindelijk erkenning.",mom:"EA heeft af en toe door dat er ook een middenveld op het veld staat.",
      impactTitle:"Niet alles staat op het scorebord.",impact:"Goals en assists zijn maar een deel van je werk. Gelukkig tellen onderscheppingen ook mee in dit overzicht.",
      duo:"De meeste potjes met Petra. Maar de beste winratio haal je met Snoek. We gaan ervan uit dat jullie dat nooit tegen elkaar zeggen.",
      recordTitle:"Een avondje goede aanwijzingen.",record:(session)=>"Op "+session.date+" gaf je "+fmt(session.assists)+" assists. Een gedeeld persoonlijk avondrecord. De tactiek werkte dus.",
      painTitle:"Ook jij mag een keer schieten.",pain:"Als de voorhoede niet luistert, moet je kennelijk zelf maar op doel proberen."
    },
    wheatley:{
      role:"The Engine",heroTitle:"Rustig. Sterk. Onvermoeibaar.",
      hero:(c)=>fmt(c.matches)+" potjes. En daarna nog even een rondje hardlopen.",
      gamesTitle:"Een warming-up voor de marathon.",games:"Waar anderen na afloop naar de kleedkamer gaan, zet jij pas echt de afstandsteller aan.",
      goalsTitle:"Verkeerde kant van het veld.",goals:(t)=>"Sinds oktober scoorde je gemiddeld iedere "+fmt(t.gameMinutes/t.goals)+" virtuele minuten. Niet zo gek als je meestal doelpunten voorkomt.",
      assistsTitle:"Geen poespas.",assistsLabel:"assists in je clubcarrière",assists:"Je doet liever het werk vóór de assist. Daar heeft EA helaas geen groot feest voor.",
      tacklesTitle:"De stille kracht.",tackles:"Terwijl Mo en Snoek discussiëren, pak jij de bal gewoon af. Heerlijk.",
      momTitle:"Ook de stille kracht valt op.",mom:"Een paar keer heeft EA daadwerkelijk naar de verdedigende middenvelder gekeken. Terecht.",
      impactTitle:"Onmisbaar zonder de cijfers.",impact:"Je houdt de boel achterin bij elkaar. Dat levert geen goals op, maar wel een hoop opgeluchte ploeggenoten.",
      duo:"Met Bennie speelde je het vaakst. Zijn tactische besprekingen zijn kennelijk goede ontspanning tijdens het hardlopen.",
      recordTitle:"Eén assist is ook een record.",record:(session)=>"Op "+session.date+" gaf je een assist. Net als op vijf andere gevolgde avonden. Rustig aan met die uitschieters.",
      painTitle:"Liever een rondje extra.",pain:"Je schiet het minst van de zes. De uitgang ligt ook niet altijd achter het vijandelijke doel."
    }
  };
  function playerSlides(data,id) {
    const b=data[id], c=b.career, t=b.tracked, m=b.bestAssistMatch, session=b.bestAssistSession;
    const profile=data.players.find(p=>p.id===id), n=narratives[id];
    const tracked="Wedstrijddata · 13 okt – 23 dec";
    const mixed="Carrièrecijfer + wedstrijddata sinds 13 okt";
    const most=[...b.duos].sort((a,x)=>x.matches-a.matches||x.wins-a.wins||a.name.localeCompare(x.name))[0];
    const best=b.duos.reduce((a,x)=>x.wins/x.matches>a.wins/a.matches?x:a);
    const mate=data.players.find(p=>p.name===most.name);
    return [
      {kind:"hero",theme:"dark",kicker:"Frambroos / Wrapped 2026",name:profile.name,title:n.heroTitle,copy:n.hero(c),portrait:profile.photo},
      {theme:"gold",kicker:"Speeltijd",title:n.gamesTitle,number:fmt(c.matches),label:"wedstrijden voor Frambroos",copy:n.games,stats:[[fmt(Math.round(t.gameMinutes)),"Virtuele speelminuten sinds 13 okt"],[pct(t.matches,data.clubMatches),"Aanwezigheid sinds 13 okt"]],source:"Wedstrijden: carrière · minuten: virtuele wedstrijdklok"},
      {theme:"silver",kicker:"Afmaken",title:n.goalsTitle,number:fmt(c.goals),label:"doelpunten in je clubcarrière",copy:n.goals(t),stats:[[fmt(c.goals/c.matches,2),"Goals per carrièrewedstrijd"],[pct(t.goals,t.shots),"Conversie sinds 13 okt"]],source:mixed},
      {theme:"purple",kicker:"De aangever",title:n.assistsTitle,number:fmt(c.assists),label:n.assistsLabel,copy:n.assists,stats:[[fmt(c.assists/c.matches,2),"Assists per carrièrewedstrijd"],[fmt(t.passes),"Geslaagde passes sinds 13 okt"],[fmt(t.throughBalls),"Steekpasses sinds 13 okt*"],[fmt(t.secondAssists),"Voorassists sinds 13 okt*"]],source:mixed+" · *eventdata: "+t.eventMatches+" potjes"},
      {theme:"dark",kicker:"Het vuile werk",title:n.tacklesTitle,number:fmt(t.tackles),label:"gewonnen tackles",copy:n.tackles,stats:[[fmt(t.interceptions),"Onderscheppingen*"],[pct(t.tackles,t.tackleAttempts),"Tackles geslaagd"]],source:tracked+" · *eventdata: "+t.eventMatches+" potjes"},
      {theme:"gold",kicker:"Man of the Match",title:n.momTitle,number:fmt(c.mom)+"×",label:"man of the match",copy:n.mom,stats:[[fmt(c.rating,1),"Gemiddelde carrièrerating"],[fmt(t.perfectRatings),"Perfecte tienen sinds 13 okt"]],source:mixed},
      {theme:"purple",kicker:"Clubimpact",title:n.impactTitle,number:pct(t.goals+t.assists,t.teamGoals,1),label:"betrokken bij de doelpunten van jouw team",copy:n.impact,meter:[{value:t.goals+t.assists,max:t.teamGoals}],stats:[[fmt(t.goals+t.assists),"Goals + assists"],[fmt(t.teamGoals),"Clubgoals met jou"],[pct(t.wins,t.matches,1),"Gewonnen met jou"],[fmt(t.wins),"Overwinningen met jou"]],source:tracked},
      {kind:"duo",theme:"purple",kicker:"Je favoriete teamgenoot",title:most.name.toUpperCase()+".",number:fmt(most.matches),label:"wedstrijden samen",copy:n.duo,portraits:[profile.photo,mate?.photo],duoNames:[profile.name,most.name],stats:[[pct(most.wins,most.matches,1),"Samen gewonnen"],[pct(best.wins,best.matches,1),"Hoogste winratio: "+best.name]],source:tracked+" · gedeelde wedstrijden"},
      {theme:"silver",kicker:"Jouw topavond",title:n.recordTitle,number:fmt(session.assists),label:"assists op één avond",copy:n.record(session),match:{score:m.score,detail:"Tegen "+m.opponent+" op "+m.date},stats:[[fmt(session.matches),"Wedstrijden op die avond"],[fmt(m.assists),"Persoonlijk record assists in één pot"]],source:tracked+(session.date===m.date?" · dezelfde avond":" · twee verschillende records")+(m.ties>1?" · wedstrijdrecord gedeeld":"")},
      {theme:"dark",kicker:"De pijnlijke statistiek",title:n.painTitle,number:fmt(t.shots),label:"schoten gelost sinds 13 oktober",copy:n.pain,meter:[{value:t.goals,max:t.shots},{value:t.savedShots,max:t.shots}],stats:[[fmt(t.goals),"Schoten die erin gingen"],[fmt(t.savedShots),"Gered door de keeper*"]],source:tracked+" · *eventdata: "+t.eventMatches+" potjes"},
      {kind:"badges",theme:"gold",kicker:"Frambroos Awards 2026",title:"Jouw erelijst.",awards:b.awards,source:"Records binnen de zes vaste spelers · carrière of sinds 13 okt"},
      {kind:"poster",theme:"dark",kicker:"FRAMBROOS WRAPPED / 2026",name:profile.name,role:n.role,portrait:profile.photo+"-vorm",stats:[[fmt(c.matches),"Wedstrijden"],[fmt(c.goals),"Goals"],[fmt(c.assists),"Assists"],[fmt(c.rating,1),"Rating"],[fmt(c.mom),"MOTM"],[fmt(c.goals+c.assists),"G+A"]],source:"Carrièretotalen · 23 december 2026"}
    ];
  }
  function statMarkup(stats) {return stats?.length?'<dl class="slide-stats">'+stats.map(([value,label])=>'<div class="slide-stat"><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join("")+'</dl>':"";}
  function meterMarkup(meter) {
    return meter?.length?'<div class="meter '+(meter.length>1?"dual":"")+'" aria-hidden="true">'+meter.map(x=>'<span style="width:'+Math.min(100,x.value/x.max*100)+'%"></span>').join("")+'</div>':"";
  }
  function matchMarkup(match) {return match?'<div class="match-strip"><strong>'+esc(match.score)+'</strong><span>'+esc(match.detail)+'</span></div>':"";}
  function badgeMarkup(awards) {
    
    return '<div class="badge-list">'+awards.map(a=>'<div class="award-row"><div class="award-medal '+esc(a.kind)+'" aria-hidden="true"><span class="award-symbol">'+""+'</span></div><div class="award-text"><h2>'+esc(a.title)+'</h2><p>'+esc(a.achievement)+' · '+esc(typeof a.value==="number"?fmt(a.value):a.value)+'</p><small>'+esc(a.scope)+'</small></div></div>').join("")+'</div>';
  }
  function renderSlide(slide) {
    const heading='<p class="slide-kicker">'+esc(slide.kicker)+'</p>';
    const source=slide.source?'<p class="source">'+esc(slide.source)+'</p>':"";
    if(slide.kind==="hero") return photo(slide.portrait,"portrait",slide.name+" in Frambroos-tenue")+'<div class="slide-content">'+heading+'<h1 class="hero-name">'+esc(slide.name)+'<em>2026.</em></h1><div class="hero-bottom"><h2 class="slide-title">'+esc(slide.title)+'</h2><p class="slide-copy">'+esc(slide.copy)+'</p></div></div>';
    if(slide.kind==="poster") return photo(slide.portrait,"portrait",slide.name+" in actie")+'<div class="slide-content">'+heading+'<img class="poster-logo" src="crest.png" alt="Frambroos"><h1 class="hero-name">'+esc(slide.name)+'</h1><p class="poster-role">'+esc(slide.role)+'</p><div class="slide-main">'+statMarkup(slide.stats)+source+'</div></div>';
    if(slide.kind==="badges") return '<div class="slide-content">'+heading+'<h1 class="slide-title">'+esc(slide.title)+'</h1>'+badgeMarkup(slide.awards)+source+'</div>';
    const duo=slide.kind==="duo"?'<div class="duo-photos">'+slide.portraits.map((p,i)=>photo(p,"",slide.duoNames[i])).join("")+'</div>':"";
    return '<div class="slide-content">'+heading+'<h1 class="slide-title">'+esc(slide.title)+'</h1>'+duo+'<div class="slide-main"><p class="big-number '+(String(slide.number).length>4?"wide":"")+'">'+esc(slide.number)+'</p><p class="big-label">'+esc(slide.label)+'</p>'+meterMarkup(slide.meter)+'<p class="slide-copy">'+esc(slide.copy)+'</p>'+matchMarkup(slide.match)+statMarkup(slide.stats)+source+'</div></div>';
  }
  async function downloadPoster(data,id) {
    const profile=data.players.find(p=>p.id===id), n=narratives[id];
    const loadImage=src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});
    const [portrait,crest]=await Promise.all([loadImage("players/"+profile.photo+"-vorm.webp"),loadImage("crest.png")]);
    const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1350;const ctx=canvas.getContext("2d");
    const gradient=ctx.createRadialGradient(790,480,40,690,500,850);gradient.addColorStop(0,"#503375");gradient.addColorStop(.55,"#16121d");gradient.addColorStop(1,"#09090b");ctx.fillStyle=gradient;ctx.fillRect(0,0,1080,1350);
    ctx.strokeStyle="#ffffff0e";ctx.lineWidth=2;for(let i=-900;i<1600;i+=135){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i-950,1350);ctx.stroke();}
    ctx.fillStyle="#e8c85b";ctx.font="bold 26px Arial";ctx.fillText("FRAMBROOS WRAPPED / 2026",66,80);
    ctx.drawImage(crest,930,50,82,82);ctx.fillStyle="#f7f5ef";ctx.font="900 142px Impact, Arial Narrow, Arial";ctx.fillText(profile.name.toUpperCase(),60,219,915);
    ctx.fillStyle="#e8c85b";ctx.font="bold 32px Arial";ctx.fillText(n.role.toUpperCase(),66,273);
    const scale=Math.min(835/portrait.width,840/portrait.height),w=portrait.width*scale,h=portrait.height*scale;ctx.drawImage(portrait,1080-w+40,970-h,w,h);
    const fade=ctx.createLinearGradient(0,695,0,1060);fade.addColorStop(0,"#09090b00");fade.addColorStop(1,"#09090b");ctx.fillStyle=fade;ctx.fillRect(0,695,1080,655);
    ctx.fillStyle="#09090b";ctx.fillRect(0,1058,1080,292);ctx.strokeStyle="#e8c85b";ctx.beginPath();ctx.moveTo(66,950);ctx.lineTo(1014,950);ctx.stroke();
    const c=data[id].career,stats=[[fmt(c.matches),"WEDSTRIJDEN"],[fmt(c.goals),"GOALS"],[fmt(c.assists),"ASSISTS"],[fmt(c.rating,1),"RATING"],[fmt(c.mom),"MOTM"],[fmt(c.goals+c.assists),"G+A"]];
    stats.forEach(([n,l],i)=>{const x=66+(i%3)*325,y=1035+Math.floor(i/3)*130;ctx.fillStyle="#f7f5ef";ctx.font="900 64px Arial";ctx.fillText(n,x,y);ctx.fillStyle="#aaa6b0";ctx.font="bold 21px Arial";ctx.fillText(l,x,y+34);});
    ctx.fillStyle="#a5a1ad";ctx.font="20px Arial";ctx.fillText("Carrièretotalen · 23 december 2026",66,1310);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));if(!blob)throw new Error("Poster kon niet worden gemaakt");
    const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="frambroos-wrapped-"+id+"-2026.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function showStory(data) {
    const player=document.body.dataset.player;
    if(!data[player]||!narratives[player]) throw new Error("Onbekende speler");
    const slides=playerSlides(data,player), total=slides.length;
    const stepFromHash=()=>Math.min(total-1,Math.max(0,Math.floor(Number(location.hash.replace("#",""))||1)-1));
    let index=stepFromHash();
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
      $("next").innerHTML=index===total-1?"Klaar":'<i class="ui-arrow" aria-hidden="true"></i>';
      $("next").classList.toggle("finish",index===total-1);
      $("next").setAttribute("aria-label",index===total-1?"Terug naar alle spelers":"Volgende slide");
      $("feedback").textContent="";
      $("download").hidden=s.kind!=="poster";
      $("control-hint").hidden=s.kind==="poster";
      if(updateUrl)history.replaceState(null,"","#"+(index+1));
    }
    function go(i){index=Math.min(total-1,Math.max(0,i));paint();}
    progress.forEach((p,i)=>p.addEventListener("click",()=>go(i)));
    $("prev").addEventListener("click",()=>go(index-1));
    $("next").addEventListener("click",()=>{if(index===total-1)location.href="index.html";else go(index+1);});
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
    $("download").addEventListener("click",async()=>{try{await downloadPoster(data,player);$("feedback").textContent="Poster gedownload.";}catch{$("feedback").textContent="Download mislukt. Probeer opnieuw.";}});
    paint();
  }
  fetch("stats.json?v=5").then(r=>{if(!r.ok)throw new Error("Data niet gevonden");return r.json();}).then(data=>{
    if(document.body.dataset.page==="index")showRoster(data);else showStory(data);
  }).catch(()=>{
    const target=$("roster")||$("slide");target.textContent="Wrapped kon niet worden geladen. Vernieuw de pagina om het opnieuw te proberen.";
  });
})();

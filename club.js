"use strict";
(()=>{
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const f=(n,d=0)=>new Intl.NumberFormat("nl-NL",{minimumFractionDigits:d,maximumFractionDigits:d}).format(n);
const pct=(a,b,d=1)=>f(a/b*100,d)+"%";
const sign=n=>(n>0?"+":"")+f(n);
const sum=(list,fn)=>list.reduce((s,x)=>s+fn(x),0);
const sorted=(list,fn,asc=false)=>[...list].sort((a,b)=>(asc?1:-1)*(fn(a)-fn(b))||a.name?.localeCompare(b.name||"")||0);
const career="EA-carrièretotalen · 23 december 2026";
const period="204 gevolgde wedstrijden · 13 okt – 23 dec";
const events="Sinds 13 okt · eventdata, niet bij elke wedstrijd beschikbaar";
function build(d){
 const p=d.players,c=d.career,t=d.tracked;
 const C=k=>x=>x.career[k],T=k=>x=>x.tracked[k],E=k=>x=>x[k];
 const conv=x=>x.tracked.goals/x.tracked.shots;
 const pass=x=>x.tracked.passes/x.tracked.passAttempts;
 const defense=x=>(x.tracked.tackles+x.tracked.interceptions+x.won)/x.tracked.matches;
 const wall=x=>x.tracked.tackles+x.tracked.interceptions;
 const aerialTotal=x=>x.aerial+x.defair;
 const dribbleRate=x=>x.dribbles/x.events;
 const impact=x=>(x.tracked.goals+x.tracked.assists+x.tracked.tackles+x.tracked.interceptions)/x.tracked.matches;
 const offTotal=x=>x.offsides+x.offpasses;
 const duracell=x=>x.tracked.gameMinutes/x.tracked.matches;
 const w=x=>x.tracked.wins/x.tracked.matches,wo=x=>x.tracked.withoutWins/x.tracked.withoutMatches;
 const by=(fn,asc=false)=>sorted(p,fn,asc);
 const rank=(fn,format=x=>f(x),sub=()=>"",asc=false)=>by(fn,asc).map(x=>({name:x.name,photo:x.photo,value:format(fn(x)),detail:sub(x),bar:fn(x),max:Math.max(...p.map(fn))}));
 const matrix=(fn,format=x=>f(x))=>p.map(x=>({name:x.name,photo:x.photo,values:fn(x).map(format)}));
 const pair=[...d.pairs].sort((a,b)=>b.wins/b.n-a.wins/a.n), best=pair[0],poor=pair.at(-1),ga=[...d.pairs].sort((a,b)=>b.ga-a.ga)[0];
 const pairCard=(x,label)=>({label,value:pct(x.wins,x.n),name:x.a+" & "+x.b,photos:[p.find(y=>y.name===x.a).photo,p.find(y=>y.name===x.b).photo],detail:f(x.wins)+" winst in "+f(x.n)+" potjes"});
 const resultCard=(x,label)=>({label,value:x.score,name:x.opponent,detail:x.date+(x.dnf?" · opgave":""),});
 const sessionCard=(x,label)=>({label,value:f(x.w)+"–"+f(x.d)+"–"+f(x.l),name:x.date,detail:x.gf+" voor · "+x.ga+" tegen · "+x.n+" potjes"});
 const top=(fn,asc=false)=>by(fn,asc)[0];
 const sf=(x,k)=>x.tracked[k];
 const medals=[
 ["Gouden schoen",top(C("goals")),f(top(C("goals")).career.goals)+" goals · carrière"],
 ["Gouden dienblaadje",top(C("assists")),f(top(C("assists")).career.assists)+" assists · carrière"],
 ["Gouden goal",top(conv),pct(top(conv).tracked.goals,top(conv).tracked.shots)+" conversie"],
 ["Gouden muur",top(wall),f(wall(top(wall)))+" tackles + intercepties*"],
 ["Gouden reclamebord",top(conv,true),pct(top(conv,true).tracked.goals,top(conv,true).tracked.shots)+" conversie"],
 ["Gouden vlag",top(offTotal),f(offTotal(top(offTotal)))+" buitenspelbetrokkenheid*"],
 ["Gouden slager",top(E("fouls")),f(top(E("fouls")).fouls)+" overtredingen*"],
 ["Gouden Duracell",top(duracell),f(duracell(top(duracell)),2)+" virt. min/pot"],
 ["Gouden huwelijksakte",{name:best.a+" & "+best.b},pct(best.wins,best.n)+" winst samen"],
 ["Gouden godverdomme",p.find(x=>x.name===d.worstRating.name),f(d.worstRating.rating,1)+" laagste rating¹"],
 ["Gouden Boeing",top(aerialTotal),f(aerialTotal(top(aerialTotal)))+" luchtduels gewonnen*"],
 ["Gouden Stofzuiger",top(defense),f(defense(top(defense)),2)+" verd. acties/pot*"]
 ].map(([label,x,detail])=>({label,name:x.name,photo:x.photo,detail}));
 return [
 {theme:"gold",k:"Speeltijd",title:"Een uit de hand gelopen hobby.",number:f(c.games_played),label:"officiële clubwedstrijden",copy:"We hadden ook allemaal een diploma kunnen halen. Maar dan hadden we geen Frambroos gehad.",stats:[[f(t.sessions),"Gevolgde speelsessies"],[f(Math.round(t.seconds/60)),"Virtuele clubminuten"],[f(t.matches),"Wedstrijden met detaildata"]],source:"Carrière: EA · sessies en wedstrijdklok: sinds 13 okt (gat > 3 uur)"},
 {theme:"purple",k:"Resultaten",title:"Winnen kunnen we ook.",number:pct(c.wins,c.games_played),label:"gewonnen van alle "+f(c.games_played)+" clubwedstrijden",copy:"Bijna de helft. Dat is precies genoeg om iedere volgende avond weer te denken dat we goed zijn.",segments:[{label:"Winst",n:c.wins},{label:"Gelijk",n:c.ties},{label:"Verlies",n:c.losses}],stats:[[f(c.wins),"Gewonnen"],[f(c.ties),"Gelijk"],[f(c.losses),"Verloren"]],source:career+" · alle "+f(c.games_played)+" wedstrijden, niet alleen de 204 gemeten potjes"},
 {theme:"dark",k:"Doelsaldo",title:"Voorin een machine. Achterin een open dag.",cards:[{label:"Goals voor",value:f(c.goals),detail:f(c.goals/c.games_played,2)+" per wedstrijd"},{label:"Goals tegen",value:f(c.goals_against),detail:f(c.goals_against/c.games_played,2)+" per wedstrijd"}],number:sign(c.goals-c.goals_against),label:"doelsaldo",copy:"De verdediging was niet altijd beschikbaar voor commentaar.",source:career},
 {theme:"silver",k:"Hoogte- en dieptepunten",title:"Van wereldklasse naar wereldramp.",cards:[resultCard(d.bestMatch,"Grootste zege"),resultCard(d.worstMatch,"Grootste nederlaag")],copy:"Dezelfde club. Dezelfde sport. Twee totaal verschillende manieren om de avond te verpesten voor de tegenstander óf jezelf.",source:period+" · grootste zege gedeeld ("+d.bestMatch.ties+"×)"},
 {theme:"purple",k:"Avond van je leven",title:"Galavoorstelling of grafavond?",cards:[sessionCard(d.bestSession,"Beste reeks · W–G–V"),sessionCard(d.worstSession,"Slechtste reeks · W–G–V")],copy:"De ene avond op weg naar de Champions League. De andere avond op zoek naar een nieuwe opstelling.",source:period+" · min. 4 potjes per sessie; winratio, dan doelsaldo/pot"},
 {theme:"gold",k:"Doelpunten",title:"Wie maakt de dienst uit?",rows:rank(C("goals"),f,x=>f(x.career.goals/x.career.matches,2)+" per pot"),copy:"Petra: machine. De rest: collega's van de machine.",source:career},
 {theme:"purple",k:"Assists",title:"Wie krijgt de bedankjes?",rows:rank(C("assists"),f,x=>f(x.career.assists/x.career.matches,2)+" per pot"),copy:"Bennie wil nog even benadrukken dat zonder assist ook die hele goal niet bestaat.",source:career},
 {theme:"silver",k:"Schoten",title:"De reclameborden hebben geleden.",number:f(sum(p,T("shots"))),label:"schoten van de zes spelers",copy:"De keepers hebben geen rustige avond gehad. De mensen achter het doel trouwens ook niet.",cards:[{label:"Beste conversie",value:pct(top(conv).tracked.goals,top(conv).tracked.shots),name:top(conv).name,photos:[top(conv).photo]},{label:"Laagste conversie",value:pct(top(conv,true).tracked.goals,top(conv,true).tracked.shots),name:top(conv,true).name,photos:[top(conv,true).photo]}],source:period+" · goals / schoten"},
 {theme:"dark",k:"Efficiëntie",title:"Schieten is niet hetzelfde als scoren.",rows:rank(conv,x=>f(x*100,1)+"%",x=>f(x.tracked.goals)+" goals uit "+f(x.tracked.shots)+" schoten"),copy:"Hoeveel procent van je schoten gaat erin? De reclameborden stellen deze vraag ook.",source:period+" · goals / schoten × 100"},
 {theme:"gold",k:"Verdedigende acties per pot",title:"De onbetaalde krachten.",rows:rank(defense,x=>f(x,2),x=>f(x.tracked.tackles)+" tack. · "+f(x.tracked.interceptions)+" int.* · "+f(x.won)+" balw.*"),copy:"Wheatley bovenaan. Ook wel eens leuk als dat niet bij de uitgang van het stadion is.",source:period+" · (tackles + intercepties* + balwinst*) / pot; *eventdata, overlap mogelijk"},
 {theme:"purple",k:"Luchtduels",title:"De luchtmacht.",rows:rank(x=>x.aerial+x.defair,f,x=>f(x.aerial)+" aanv. · "+f(x.defair)+" verd."),copy:"Snoek heeft officieel meer gemeen met een Boeing dan met de gemiddelde spits. Wheatley bewaakt het eigen luchtruim.",source:events+" · aanval + verdediging"},
 {theme:"silver",k:"Passing",title:"Pass die bal nou eens!",columns:["Passes %","Balverlies %*"],table:by(pass).map(x=>({name:x.name,photo:x.photo,values:[pct(x.tracked.passes,x.tracked.passAttempts),pct(x.lost,x.ballActions)]})),copy:"De bal is rond. De discussie over wie hem had moeten krijgen ook.",source:period+" · *balverlies / geschatte balacties uit beschikbare eventdata"},
 {theme:"dark",k:"Geslaagde dribbels · per pot",title:"Catch me if you can.",rows:rank(dribbleRate,x=>f(x,1),x=>f(x.dribbles)+" totaal · "+f(x.events)+" potjes"),copy:"Er is altijd nog ruimte voor één schaar. En daarna nog eentje. En dan is de bal weg.",source:events+" · gem. geslaagde dribbels per pot met eventdata (code 174)"},
 {theme:"purple",k:"Duo's",title:"Een statistisch ongemakkelijk huwelijk.",cards:[pairCard(best,"Hoogste winratio"),pairCard(poor,"Laagste winratio")],copy:"Mo en Snoek. Blijkbaar werkt al dat gezeik toch ergens voor. Dat vertellen we ze natuurlijk niet.",source:period+" · alle 15 duo's, minstens 30 gezamenlijke potjes"},
 {theme:"gold",k:"EA spreekt",title:"Wie is volgens EA de beste?",rows:rank(C("rating"),x=>f(x,1),x=>f(x.career.matches)+" carrièrewedstrijden"),copy:"Terry staat bovenaan. Hij verstaat de helft niet, loopt overal en is dus volgens EA de beste.",source:career+" · gemiddelde rating, afgerond door EA"},
 {theme:"purple",k:"Man of the Match",title:"Man of the match. Man of het ego.",rows:rank(x=>x.career.mom/x.career.matches,x=>f(x*100,1)+"%",x=>f(x.career.mom)+"× MOTM in "+f(x.career.matches)+" potjes"),copy:"Terry krijgt de meeste complimenten per pot. Bennie wil nog even reageren.",source:career+" · MOTM / eigen carrièrewedstrijden"},
 {theme:"silver",k:"Aanwezigheid",title:"De vaste lasten van Frambroos.",rows:rank(T("matches"),f,x=>pct(x.tracked.matches,t.matches,0)+" aanwezig"),copy:"Snoek komt helaas niet elke avond. Daar staat tegenover dat de was altijd keurig opgevouwen is.",source:period+" · alleen spelers met speelminuten"},
 {theme:"gold",k:"Perfectie",title:"10 halen is niet voor iedereen.",rows:rank(x=>x.tracked.perfectRatings/x.tracked.matches,x=>f(x*100,1)+"%",x=>f(x.tracked.perfectRatings)+"× een 10 in "+f(x.tracked.matches)+" potjes"),copy:"Een 10. En zelfs toen heeft Mo waarschijnlijk nog gezegd dat iemand had moeten doorlopen.",source:period+" · rating exact 10 / gespeelde wedstrijden"},
 {theme:"purple",k:"Productiviteit",title:"De meest dodelijke combinatie.",cards:[{label:"Meeste gezamenlijke G+A",value:f(ga.ga),name:ga.a+" & "+ga.b,photos:[p.find(x=>x.name===ga.a).photo,p.find(x=>x.name===ga.b).photo],detail:f(ga.n)+" gezamenlijke wedstrijden"}],stats:[[f(ga.goals),"Goals van het duo"],[f(ga.assists),"Assists van het duo"],[f(ga.ga/ga.n,2),"G+A per gezamenlijke pot"]],copy:"Twee spelers. Eén aanval. En twee heel verschillende meningen over wie de echte sterkhouders zijn.",source:period+" · allebei op het veld; geen bewijs van onderlinge assists"},
 {theme:"dark",k:"Bijdragen per pot",title:"Wie zijn de echte sterkhouders?",rows:rank(impact,x=>f(x,2),x=>f(x.tracked.goals)+" G · "+f(x.tracked.assists)+" A · "+f(x.tracked.tackles)+" tack. · "+f(x.tracked.interceptions)+" int.*"),copy:"Terry bovenaan. Niemand weet waar hij loopt. Blijkbaar overal waar het nodig is.",source:period+" · som goals, assists, tackles en intercepties* per pot; *eventdata"},
 {theme:"silver",k:"Discipline",title:"De schande van Frambroos.",columns:["Geel*","Rood","Overtr.*"],table:by(T("redCards")).map(x=>({name:x.name,photo:x.photo,values:[f(x.yellow),f(x.tracked.redCards),f(x.fouls)]})),copy:"Bennie heeft een alternatieve interpretatie van het begrip 'aan de bal spelen'.",source:period+" · *direct/geel na voordeel en overtredingen uit eventdata"},
 {theme:"purple",k:"De grensrechter",title:"De buitenspelcommissie.",columns:["Gelopen*","Gegeven*","Totaal*"],table:by(offTotal).map(x=>({name:x.name,photo:x.photo,values:[f(x.offsides),f(x.offpasses),f(offTotal(x))]})),copy:"Snoek vertrekt alvast. Terry stuurt de bal wel. De grensrechter heeft inmiddels een tennisarm.",source:events+" · buitenspel gelopen + passes die buitenspel opleveren"},
 {theme:"dark",k:"Defensieve chaos",title:"De wedstrijd zonder handrem.",cards:[resultCard(d.chaos,"Meeste goals samen")],copy:"Elf doelpunten. De verdedigers aan beide kanten hebben de wedstrijd vermoedelijk ook gezien.",source:period+" · hoogste totaal goals voor + tegen"},
 {theme:"gold",k:"Hall of Fame",title:"Dit pakken ze ons niet meer af.",cards:[{label:"Petra",value:"219",name:"Goals",photos:[p.find(x=>x.name==="Petra").photo]},{label:"Bennie",value:f(p.find(x=>x.name==="Bennie").career.assists),name:"Assists",photos:[p.find(x=>x.name==="Bennie").photo]},{label:"Snoek & Terry",value:"100+",name:"Clubgoals allebei",photos:[p.find(x=>x.name==="Snoek").photo,p.find(x=>x.name==="Terry").photo]},{label:"Club",value:f(c.promotions),name:"Promoties volgens EA"}],copy:"Frambroos schrijft historie. En tussendoor maken ze ruzie over wie er moest meelopen.",source:career},
 {theme:"dark",k:"Hall of Shame",title:"Dit vergeten we liever.",cards:[{label:"Laagste rating",value:f(d.worstRating.rating,1),name:d.worstRating.name,photos:[p.find(x=>x.name===d.worstRating.name).photo],detail:d.worstRating.date+" · "+d.worstRating.score},{label:"Langste verliesreeks",value:f(d.worstLossStreak),name:"Op rij verloren"},{label:"Grootste afgang",value:d.worstMatch.score,name:d.worstMatch.opponent},{label:"Meeste rood",value:f(top(T("redCards")).tracked.redCards),name:top(T("redCards")).name,photos:[top(T("redCards")).photo]}],copy:"Hahaha. Wat kut.",source:period+" · laagste rating bij min. 60 virtuele minuten"},
 {theme:"gold",k:"Frambroos Awards",title:"De prijzen zijn verdeeld.",awards:medals,copy:"Paars en goud. En af en toe rood.",source:"Carrière waar vermeld; anders sinds 13 okt · *eventdata · Stofzuiger: tackles + intercepties + balwinst per pot · ¹ min. 60 virt. min."}
 ];
}
function portraits(list=[]){return list.length?'<div class="club-portraits">'+list.map(x=>'<img alt="" src="players/'+esc(x)+'.webp">').join("")+'</div>':""}
function cards(a){return '<div class="club-cards'+(a.length===1?" one":"")+(a.length>2?" compact":"")+'">'+a.map(x=>'<div class="club-card">'+portraits(x.photos)+'<p class="club-card-label">'+esc(x.label)+'</p><strong>'+esc(x.value)+'</strong>'+(x.name?'<b>'+esc(x.name)+'</b>':"")+(x.detail?'<small>'+esc(x.detail)+'</small>':"")+'</div>').join("")+'</div>'}
function render(s){
 const rank=s.rows?'<div class="club-rank">'+s.rows.map((r,i)=>'<div class="club-rank-row"><span class="rank-n">'+(i+1)+'</span>'+portraits([r.photo])+'<div class="rank-info"><b>'+esc(r.name)+'</b>'+(r.detail?'<small>'+esc(r.detail)+'</small>':"")+'<div class="rank-meter"><span style="width:'+Math.max(0,Math.min(100,r.bar/r.max*100))+'%"></span></div></div><strong>'+esc(r.value)+'</strong></div>').join("")+'</div>':"";
 const table=s.table?'<div class="club-table" style="--cols:'+s.columns.length+'"><div class="club-table-head"><span>Speler</span>'+s.columns.map(x=>'<span>'+esc(x)+'</span>').join("")+'</div>'+s.table.map(r=>'<div class="club-table-row"><span>'+portraits([r.photo])+'<b>'+esc(r.name)+'</b></span>'+r.values.map(x=>'<strong>'+esc(x)+'</strong>').join("")+'</div>').join("")+'</div>':"";
 const seg=s.segments?'<div class="club-segments">'+s.segments.map((x,i)=>'<div style="width:'+(x.n/sum(s.segments,x=>x.n)*100)+'%" class="seg-'+i+'"></div>').join("")+'</div>':"";
 const stats=s.stats?'<dl class="club-stat-grid">'+s.stats.map(([n,l])=>'<div><dt>'+esc(l)+'</dt><dd>'+esc(n)+'</dd></div>').join("")+'</dl>':"";
 const awards=s.awards?'<div class="club-awards">'+s.awards.map((x,i)=>'<div class="club-award" style="--order:'+i+'">'+(x.photo?portraits([x.photo]):'<div class="club-award-mark">◆</div>')+'<div><small>'+esc(x.label)+'</small><b>'+esc(x.name)+'</b><span>'+esc(x.detail)+'</span></div></div>').join("")+'</div>':"";
 return '<div class="slide-content club-content"><p class="slide-kicker">'+esc(s.k)+'</p><h1 class="club-title">'+esc(s.title)+'</h1><div class="club-main">'+(s.cards?cards(s.cards):"")+(s.number?'<div class="club-number"><strong>'+esc(s.number)+'</strong><span>'+esc(s.label)+'</span></div>':"")+seg+rank+table+awards+stats+'</div><p class="club-copy">'+esc(s.copy)+'</p><p class="source">'+esc(s.source)+'</p></div>';
}
async function start(){
 const data=await fetch("club-data.json?v=2").then(r=>{if(!r.ok)throw Error();return r.json()});
 const slides=build(data),total=slides.length;let n=Math.max(0,Math.min(total-1,Math.floor(Number(location.hash.slice(1))||1)-1));
 $("progress").innerHTML=slides.map((_,i)=>'<button type="button" aria-label="Ga naar slide '+(i+1)+'" data-step="'+i+'"></button>').join("");
 const buttons=[...$("progress").querySelectorAll("button")];
 function paint(){
  const s=slides[n],el=$("slide");el.className="slide club-slide "+s.theme+" animate"+(s.awards?" club-awards-slide":"");el.innerHTML=render(s);
  $("counter").textContent=String(n+1).padStart(2,"0")+" / "+total;
  buttons.forEach((b,i)=>{b.classList.toggle("current",i===n);b.classList.toggle("done",i<n);if(i===n)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current")});
  $("prev").disabled=n===0;$("next").innerHTML=n===total-1?"Klaar":'<i class="ui-arrow" aria-hidden="true"></i>';$("next").classList.toggle("finish",n===total-1);$("next").setAttribute("aria-label",n===total-1?"Terug naar alle spelers":"Volgende slide");history.replaceState(null,"","#"+(n+1));
 }
 function go(i){n=Math.min(total-1,Math.max(0,i));paint()}
 buttons.forEach((b,i)=>b.onclick=()=>go(i));$("prev").onclick=()=>go(n-1);$("next").onclick=()=>{if(n===total-1)location.href="index.html";else go(n+1)};
 document.addEventListener("keydown",e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;if(e.key==="ArrowLeft")go(n-1);if(e.key==="ArrowRight")go(n+1);if(e.key==="Home")go(0);if(e.key==="End")go(total-1)});
 window.addEventListener("hashchange",()=>go(Math.floor(Number(location.hash.slice(1))||1)-1));
 let xy;$("slide").addEventListener("touchstart",e=>{if(e.touches.length===1)xy=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});$("slide").addEventListener("touchend",e=>{if(xy){const x=e.changedTouches[0].clientX-xy[0],y=e.changedTouches[0].clientY-xy[1];if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.3)go(n+(x<0?1:-1));xy=null}},{passive:true});paint()
}
start().catch(()=>{$("slide").textContent="De clubcijfers konden niet worden geladen. Vernieuw de pagina."});
})();

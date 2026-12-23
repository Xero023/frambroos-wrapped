import sqlite3,json,itertools,collections,datetime,statistics
from pathlib import Path
from zoneinfo import ZoneInfo
p=Path(__file__).parent
d=json.loads((p/'stats.json').read_text())
c=sqlite3.connect('file:.wrapped-readonly/current.sqlite?mode=ro',uri=True);c.row_factory=sqlite3.Row
club='837250'
names={'Xero 023':'Bennie','Konijnenlover22':'Petra','KFH Guip 023':'Snoek','Neegek':'Terry','Highnis 023':'Mo','GoodTimes 023':'Wheatley'}
players={x['name']:{**x,'career':d[x['id']]['career'],'tracked':d[x['id']]['tracked']} for x in d['players']}
matches=[dict(x) for x in c.execute('select m.match_id,m.ts,m.match_type,mc.goals,mc.goals_against,mc.result,mc.winner_by_dnf,co.name opponent from matches m join match_clubs mc on m.match_id=mc.match_id left join clubs co on co.club_id=mc.opponent_id where mc.club_id=? order by m.ts,m.match_id',(club,))]
assert len(matches)==d['clubMatches']==204
mr={x['match_id']:x for x in matches}
rows=[dict(x) for x in c.execute('select * from player_match_stats where club_id=? and seconds_played>0',(club,))]
for r in rows:
 r['name']=names[r['player_name']]
 r['match']=mr[r['match_id']]
 r['ev']={int(k):int(v) for k,v in (s.split(':') for s in (r['event_aggregate'] or '').split(',') if ':' in s)}
for m in matches:
 m['rows']=[r for r in rows if r['match_id']==m['match_id']]
 m['margin']=m['goals']-m['goals_against']
 m['seconds']=max((r['seconds_played'] for r in m['rows']),default=0)
assert all(m['rows'] for m in matches)
for name,a in players.items():
 rr=[r for r in rows if r['name']==name]; tt=a['tracked']
 assert len(rr)==tt['matches']
 for db,stat in [('goals','goals'),('assists','assists'),('shots','shots'),('passes_made','passes'),('tackles_made','tackles'),('red_cards','redCards')]:
  assert sum(r[db] for r in rr)==tt[stat],(name,db)
 er=[r for r in rr if r['ev']]
 assert len(er)==tt['eventMatches']
 e=lambda *codes:sum(r['ev'].get(k,0) for r in er for k in codes)
 a.update(aerial=e(265),defair=e(266),lost=e(105,106,107),won=e(108,109,110),yellow=e(95,213),fouls=e(2,3),offsides=e(104),offpasses=e(153),events=len(er),lostdef=e(105),wondef=e(108),dribbles=e(174),ballActions=e(215,216,153,217,218,174,108,109,110))
 assert e(6)==tt['interceptions'],(name,e(6),tt['interceptions'])
snap=dict(c.execute('select * from club_snapshots where club_id=? order by taken_at desc limit 1',(club,)).fetchone())
assert sum(snap[k] for k in ['wins','ties','losses'])==snap['games_played']
months='januari februari maart april mei juni juli augustus september oktober november december'.split()
def date(ts):
 t=datetime.datetime.fromtimestamp(ts,ZoneInfo('Europe/Amsterdam'));return f'{t.day} {months[t.month-1]}'
def pct(a,b):return round(100*a/b,1)
def match(m):return {'score':f"{m['goals']}–{m['goals_against']}",'opponent':m['opponent'],'date':date(m['ts']),'dnf':bool(m['winner_by_dnf']),'result':m['result']}
sessions=[]
for m in matches:
 if not sessions or m['ts']-sessions[-1][-1]['ts']>10800:sessions.append([])
 sessions[-1].append(m)
def session(ms):
 w=sum(m['result']=='W' for m in ms); dr=sum(m['result']=='D' for m in ms); l=sum(m['result']=='L' for m in ms)
 gf=sum(m['goals'] for m in ms);ga=sum(m['goals_against'] for m in ms)
 return dict(date=date(ms[0]['ts']),n=len(ms),w=w,d=dr,l=l,gf=gf,ga=ga,win=pct(w,len(ms)),margin=gf-ga)
ss=[session(s) for s in sessions]
# Win percentage with a minimum 4 games, goal difference/game as tiebreaker.
eligible=[s for s in ss if s['n']>=4]
best=max(eligible,key=lambda s:(s['w']/s['n'],s['margin']/s['n'],s['n']))
worst=min(eligible,key=lambda s:(s['w']/s['n'],s['margin']/s['n'],-s['n']))
pairs=[]
for a,b in itertools.combinations(players,2):
 ms=[m for m in matches if {a,b}<=set(r['name'] for r in m['rows'])]
 w=sum(m['result']=='W' for m in ms);g=sum(r['goals'] for m in ms for r in m['rows'] if r['name'] in (a,b));ass=sum(r['assists'] for m in ms for r in m['rows'] if r['name'] in (a,b))
 pairs.append(dict(a=a,b=b,n=len(ms),wins=w,win=pct(w,len(ms)),goals=g,assists=ass,ga=g+ass))
assert min(x['n'] for x in pairs)>=30
lowest=min((r for r in rows if r['rating']>0),key=lambda r:r['rating'])
# Rating from visibly played substantial minutes; excludes brief appearances.
worstfull=min((r for r in rows if r['seconds_played']>=3600 and r['rating']>0),key=lambda r:r['rating'])
data=dict(career={k:snap[k] for k in ['games_played','wins','losses','ties','goals','goals_against','promotions','relegations']},tracked=dict(matches=len(matches),wins=sum(m['result']=='W' for m in matches),draws=sum(m['result']=='D' for m in matches),losses=sum(m['result']=='L' for m in matches),goals=sum(m['goals'] for m in matches),against=sum(m['goals_against'] for m in matches),seconds=sum(m['seconds'] for m in matches),sessions=len(sessions)),players=list(players.values()),bestMatch=match(max(matches,key=lambda m:(m['margin'],m['goals'],not m['winner_by_dnf'],m['ts']))),worstMatch=match(min(matches,key=lambda m:(m['margin'],-m['goals_against']))),chaos=match(max(matches,key=lambda m:(m['goals']+m['goals_against'],-abs(m['margin'])))),bestSession=best,worstSession=worst,pairs=pairs,worstRating=dict(name=worstfull['name'],rating=worstfull['rating'],**match(worstfull['match'])),bestWinStreak=0,worstLossStreak=0)
for k,result in [('bestWinStreak','W'),('worstLossStreak','L')]:
 data[k]=max((len(list(g)) for v,g in itertools.groupby(matches,key=lambda m:m['result']) if v==result),default=0)
data['bestMatch']['ties']=sum(m['margin']==max(x['margin'] for x in matches) for m in matches)
(p/'club-data.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
print({k:v for k,v in data.items() if k not in ['players','pairs']})
for a in players.values():print(a['name'],{k:a[k] for k in ['aerial','defair','lost','won','yellow','fouls','offsides','offpasses','events']})
print('Pairs', sorted(pairs,key=lambda x:x['win'])[0],max(pairs,key=lambda x:x['win']),max(pairs,key=lambda x:x['ga']))

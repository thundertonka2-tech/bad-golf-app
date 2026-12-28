# qa_v2443_events_trip_permissions.py -- who may read or change what on a trip: creator, co-admin, silent commissioner, a player staying in the house, a hotel guest, a player who left,
# an outsider, signed out, and the guest link. Needs the LOCAL copy with the live access rules (qa/local_pg/README.md, db "rls"). One rolled-back transaction per check. Made-up people.
#   python3 qa/qa_v2443_events_trip_permissions.py      (no local copy = exit 2: skipped, not passed)
import json,subprocess,sys
import os
DBARGS=['psql']+os.environ.get('RLSPG','-h /tmp/evpg_ev -p 5546 -U postgres rls').split(' ')+['-At','-v','ON_ERROR_STOP=0','-q']
if any(x in ' '.join(DBARGS) for x in ('supabase','pooler','amazonaws')): sys.exit('local database only')
if subprocess.run(DBARGS+['-c','select 1 from pg_policies limit 1'],capture_output=True,text=True).stdout.strip()!='1': print('no local copy with access rules (see qa/local_pg/README.md) -- skipped, not passed'); sys.exit(2)
U=lambda n:'00000000-0000-4000-a777-%012d'%n
A,B,C,D,E,O,S=[U(i) for i in range(1,8)]; T=U(100); H1=U(200); HT=U(201); OWN=U(202)
M={k:U(300+i) for i,k in enumerate('ABCDOSG')}
SEED=f"""
set session_replication_role=replica;
insert into auth.users(id) values {','.join("('%s')"%u for u in [A,B,C,D,E,O,S])};
insert into profiles(id,display_name,my_player) values {','.join("('%s','P%d','P%d')"%(u,i,i) for i,u in enumerate([A,B,C,D,E,O,S]))};
insert into trips(id,name,created_by,admins,money_flow,start_date,end_date,deleted) values('{T}','QA Trip','{A}','{{{B},{S}}}','commissioner','2027-03-04','2027-03-07',false);
insert into trip_silent_admins(trip_id,user_id) values('{T}','{S}');
insert into trip_members(id,trip_id,user_id,display_name,status) values('{M['A']}','{T}','{A}','Al A','in'),('{M['B']}','{T}','{B}','Bo B','in'),('{M['C']}','{T}','{C}','Cy C','in'),('{M['D']}','{T}','{D}','Di D','in'),('{M['O']}','{T}','{O}','Ox O','out'),('{M['G']}','{T}',null,'Guest G','in');
insert into trip_stays(id,trip_id,name,kind,everyone_every_night,who_stayed,rooms_list) values('{H1}','{T}','House','house',false,'{{"2027-03-04":["{M['C']}","{M['O']}","{M['A']}"]}}','[]'),('{HT}','{T}','Hotel','hotel',false,'{{}}','[{{"name":"101","members":["{M['D']}"]}}]'),('{OWN}','{T}','Own','own',false,'{{}}','[]');
insert into trip_stay_codes(stay_id,trip_id,door_code,gate_code) values('{H1}','{T}','1111','2222'),('{HT}','{T}','3333',null);
insert into trip_expenses(id,trip_id,kind,amount_cents,title,category,paid_by,split_type,split,created_by) values('{U(400)}','{T}','expense',40000,'House','Housing','{M['A']}','equal','{{"members":["{M['A']}","{M['B']}","{M['C']}","{M['D']}"]}}','{A}');
insert into trip_payments(id,trip_id,member_id,amount_cents,method,status,logged_by) values('{U(500)}','{T}','{M['C']}',5000,'cash','confirmed','{A}');
insert into trip_plan_items(id,trip_id,day,kind,title,created_by) values('{U(600)}','{T}','1','car','Van','{A}');
insert into trip_guest_links(member_id,trip_id,token) values('{M['G']}','{T}','{'g'*64}');
set session_replication_role=origin;
"""
def run(uid, stmts, role='authenticated'):
    body="begin;\n"+SEED+(f"set local role {role}; select set_config('request.jwt.claims','{json.dumps({'sub':uid,'role':role})}',true);\n" if uid else f"set local role {role};\n")
    for i,s in enumerate(stmts): body+=f"savepoint s{i};\n\\echo @@{i}\n{s};\nrollback to savepoint s{i};\n" if False else f"\\echo @@{i}\n{s};\n"
    body+="rollback;\n"
    r=subprocess.run(DBARGS,input=body,capture_output=True,text=True); out={}; cur=None
    for l in (r.stdout+'\n').split('\n'):
        if l.startswith('@@'): cur=int(l[2:]); out[cur]=[]
        elif cur is not None and l!='': out[cur].append(l)
    return out, r.stderr
n=0; bad=[]
def ok(c,m,x=''):
    global n; n+=1
    if not c: bad.append(m+'  '+str(x)[:260])
def one(uid, sql, role='authenticated'):
    # each statement alone so an error cannot hide the next one
    o,e=run(uid,[sql],role); return o.get(0,[]), e
names={A:'creator',B:'co-admin',C:'stayer',D:'hotel guest',E:'outsider',O:'left the trip',S:'silent admin'}
for u in [A,B,C,D,E,O,S]:
    w=names[u]
    r,e=one(u,f"select count(*) from trips where id='{T}'"); see=r==['1']
    ok(see==(u!=E), f'{w}: sees the trip = {u!=E}', (r,e[:80]))
    r,e=one(u,f"select coalesce(string_agg(door_code,',' order by door_code),'') from trip_stay_codes where trip_id='{T}'")
    want={A:'1111,3333',B:'1111,3333',S:'1111,3333',C:'1111',D:'3333',E:'',O:''}[u]
    ok(r==[want] or (want=='' and r in ([],[''])), f'{w}: lodging codes he may read = "{want}"', (r,e[:80]))
    r,e=one(u,f"select count(*) from trip_silent_admins"); ok('permission denied' in e, f'{w}: cannot read the silent-commissioner list', (r,e[:80]))
    r,e=one(u,f"select count(*) from trip_guest_links"); ok('permission denied' in e, f'{w}: cannot read guest link tokens', (r,e[:80]))
    r,e=one(u,f"select count(*) from trip_members where trip_id='{T}'"); ok((r==['6'])==(u!=E), f'{w}: sees the roster = {u!=E}', (r,e[:80]))
    r,e=one(u,f"select count(*) from trip_expenses where trip_id='{T}'"); ok((r==['1'])==(u!=E), f'{w}: sees expenses = {u!=E}', r)
    adm=u in (A,B,S)
    # writes
    r,e=one(u,f"with x as (update trips set name='Hacked' where id='{T}' returning 1) select count(*) from x"); ok((r==['1'])==adm, f'{w}: can rename the trip = {adm}', (r,e[:80]))
    r,e=one(u,f"with x as (insert into trip_members(trip_id,display_name,status) values('{T}','New','in') returning 1) select count(*) from x"); ok((r==['1'])==adm, f'{w}: can add a player = {adm}', (r,e[:100]))
    r,e=one(u,f"with x as (delete from trip_members where id='{M['D']}' returning 1) select count(*) from x"); ok((r==['1'])==adm, f'{w}: can remove a player = {adm}', (r,e[:80]))
    r,e=one(u,f"with x as (update trip_stay_codes set door_code='9' where stay_id='{H1}' returning 1) select count(*) from x"); ok((r==['1'])==adm, f'{w}: can change a door code = {adm}', (r,e[:80]))
    r,e=one(u,f"with x as (insert into trip_stays(trip_id,name,kind) values('{T}','X','house') returning 1) select count(*) from x"); ok((r==['1'])==adm, f'{w}: can add lodging = {adm}', (r,e[:80]))
    r,e=one(u,f"with x as (delete from trip_expenses where id='{U(400)}' returning 1) select count(*) from x"); ok((r==['1'])==adm, f'{w}: can delete the commissioner\'s expense = {adm}', (r,e[:80]))
    r,e=one(u,f"with x as (update trip_expenses set amount_cents=1 where id='{U(400)}' returning 1) select count(*) from x"); ok((r==['1'])==adm, f'{w}: can change the commissioner\'s expense = {adm}', (r,e[:80]))
    mem=u in (A,B,C,D,S,O)
    r,e=one(u,f"with x as (insert into trip_expenses(trip_id,kind,amount_cents,title,category,split_type,split,created_by) values('{T}','expense',1000,'Beer','Drinks','equal','{{}}','{u}') returning 1) select count(*) from x"); ok((r==['1'])==(u!=E), f'{w}: can add his own expense = {u!=E}', (r,e[:100]))
    r,e=one(u,f"with x as (insert into trip_expenses(trip_id,kind,amount_cents,title,category,split_type,split,created_by) values('{T}','adjust',1000,'Adj','Adjustment','custom','{{}}','{u}') returning 1) select count(*) from x"); ok((r==['1'])==adm, f'{w}: can add an adjustment = {adm}', (r,e[:100]))
    r,e=one(u,f"with x as (insert into trip_expenses(trip_id,kind,amount_cents,title,category,split_type,split,created_by) values('{T}','expense',-500,'Neg','Drinks','equal','{{}}','{u}') returning 1) select count(*) from x"); ok((r==['1'])==adm, f'{w}: a player cannot add a negative expense (admin {adm})', (r,e[:100]))
    r,e=one(u,f"with x as (insert into trip_expenses(trip_id,kind,amount_cents,title,category,split_type,split,created_by) values('{T}','expense',500,'Other','Drinks','equal','{{}}','{A if u!=A else B}') returning 1) select count(*) from x"); ok(r!=['1'], f'{w}: cannot add an expense in somebody else\'s name', (r,e[:100]))
    r,e=one(u,f"with x as (insert into trip_payments(trip_id,member_id,amount_cents,method,status,logged_by) values('{T}','{M['D']}',99999,'cash','confirmed','{u}') returning 1) select count(*) from x"); ok((r==['1'])==adm, f'{w}: can mark another player paid = {adm}', (r,e[:100]))
    r,e=one(u,f"with x as (delete from trip_payments where id='{U(500)}' returning 1) select count(*) from x"); ok((r==['1'])==adm, f'{w}: can delete a confirmed payment = {adm}', (r,e[:80]))
    r,e=one(u,f"with x as (delete from trips where id='{T}' returning 1) select count(*) from x"); ok((r==['1'])==(u==A), f'{w}: can delete the trip = {u==A}', (r,e[:80]))
    r,e=one(u,f"with x as (insert into trip_plan_items(trip_id,day,kind,title,created_by) values('{T}','1','car','Mine','{u}') returning 1) select count(*) from x"); ok((r==['1'])==adm, f'{w}: can add a ride = {adm}', (r,e[:80]))
    r,e=one(u,f"with x as (insert into trip_plan_items(trip_id,day,kind,title,created_by) values('{T}','1','flight','My flight','{u}') returning 1) select count(*) from x"); ok((r==['1'])==(u!=E), f'{w}: can add his own flight = {u!=E}', (r,e[:80]))
    r,e=one(u,f"select trip_guest_link('{M['G']}')"); ok((len(r)==1 and len(r[0])>=24)==adm, f'{w}: can make a guest link = {adm}', (r,e[:80]))
# own waiting payment by a player; signed-out people
r,e=one(C,f"with x as (insert into trip_payments(trip_id,member_id,amount_cents,method,status,logged_by) values('{T}','{M['C']}',2500,'cash','waiting','{C}') returning 1) select count(*) from x"); ok(r==['1'],'a player can say "I paid" for himself (waiting)',(r,e[:100]))
r,e=one(C,f"with x as (insert into trip_payments(trip_id,member_id,amount_cents,method,status,logged_by) values('{T}','{M['C']}',2500,'cash','confirmed','{C}') returning 1) select count(*) from x"); ok(r!=['1'],'a player cannot confirm his own payment to the commissioner',(r,e[:100]))
for tb in ['trips','trip_members','trip_expenses','trip_payments','trip_stays','trip_stay_codes','trip_plan_items','trip_guest_links','trip_silent_admins']:
    r,e=one(None,f"select count(*) from {tb}",'anon'); ok('permission denied' in e or r==['0'], f'signed out: nothing from {tb}', (r,e[:60]))
r,e=one(None,f"select (bg_trip_guest_page('{'g'*64}')->'me'->>'name')",'anon'); ok(r==['Guest G'],'guest link: the guest sees his own page signed out',(r,e[:120]))
r,e=one(None,f"select bg_trip_guest_page('{'g'*64}')::text",'anon'); t=(r or [''])[0]
ok(all(x not in t for x in ['1111','2222','3333','Cy C','Di D',M['C'],A]) , 'guest page: no door codes, no other players, no ids', t[:200])
for k in ["'%s'"%('g'*63),"'%s'"%('h'*64),"null","''"]:
    r,e=one(None,f"select coalesce(bg_trip_guest_page({k})::text,'NULL')",'anon'); ok(r==['NULL'],f'guest page: wrong link {k[:12]} shows nothing',(r,e[:80]))
print(('FAIL ' if bad else 'PASS ')+f'{n-len(bad)}/{n}'); print('\n'.join(bad)); sys.exit(1 if bad else 0)

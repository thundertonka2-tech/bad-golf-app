# A local copy of the server (structure only) for tests that need the real SQL

Some checks can only be honest against the server's own functions: league seasons, trip money, the public event page, the group stats page, who may read or change what.
They never run against the live database. They run against a throwaway Postgres 16 on this machine holding the live STRUCTURE (tables, functions, triggers, access rules) and no real data.

    # 1. a private Postgres (not root; any free port)
    initdb -D /tmp/evpg_data -U postgres -A trust && pg_ctl -D /tmp/evpg_data -o "-p 5546 -k /tmp/evpg_ev -c listen_addresses=''" start
    # 2. read the structure (and, for permission tests, the rules) from the live project, read only: dump_structure.sql / dump_rules.sql -> structure.json / rules.json (never commit them)
    # 3. build the databases the suites expect
    python3 qa/local_pg/build.py structure.json --db lg                       # league flow:   LGPG="-h /tmp/evpg_ev -p 5546 -U postgres lg"
    python3 qa/local_pg/build.py structure.json --db bgqa --nofk               # league server: LGPG_HOST=/tmp/evpg_ev LGPG_PORT=5546 qa/v2002_matrix/league_server/run_all.sh
    python3 qa/local_pg/build.py structure.json --db tr --nofk                 # trip money:    TRIPPG="-h /tmp/evpg_ev -p 5546 -U postgres tr" node qa/qa_v2427_trip_money_app_vs_server.js 300 golf-app.html
    python3 qa/local_pg/build.py structure.json --db ev --nofk                 # event page:    node qa/qa_v2443_events_event_page_hidden_player.js
    python3 qa/local_pg/build.py structure.json --db rls --nofk --rules rules.json   # permission tests as anon / a signed-in user (set local role + request.jwt.claims)

Notes learned the hard way (12/27/2026): the database must be UTF8 (league names are normalised); generated columns must be kept (league_members.display_name_norm);
load twice (tables and functions name each other); identity columns must be kept (audit_log.id); pushes are stubbed into a `pushes` table; the server's own guards (a finished round stays finished) run locally too.

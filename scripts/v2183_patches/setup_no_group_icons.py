import sys,re
root=sys.argv[1]
for f in ['golf-app.html','www/index.html']:
    p=root+'/'+f; s=open(p,encoding='utf-8').read()
    for t in ['Single games','Team games','Junk','Extras']:
        rx=re.compile(r'(<summary class="bg-btn bg-btn--full full t2-collapsed-row gg-crow">)<span class="t2-crow-img gg-crow-ico">[^<]*</span>(<span class="t2-crow-txt"><span class="t2-crow-ttl">'+t+'</span>)')
        s,n=rx.subn(r'\1\2',s); assert n==1,(f,t,n)
    open(p,'w',encoding='utf-8').write(s)
print('ok')

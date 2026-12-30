# Lista de archivos (ruta, huella, tamaño) para publicar sitio/ en Cloudflare
import os,hashlib,json,sys
et={}
for l in open('cloudflare/etags.txt'):
    p=l.split()
    if len(p)==3: et[p[0]]=p[2].strip('"')
et['reloj.txt']='26ffbb29a3ad6e042050f7307ec7d25f';et['404.html']='26c79816c4fe83f10d657194f8cd565e'
man={};f=[];o=[];nuevos=[]
for r,_,fs in os.walk('sitio'):
    for n in fs:
        p=os.path.join(r,n);k=p[6:];b=open(p,'rb').read();s,e=os.path.splitext(n)
        same=k in et and os.path.exists('original/'+k) and open('original/'+k,'rb').read()==b
        h=et[k] if same else (s+'0'*16 if k.startswith('fotos/') else hashlib.sha256(b).hexdigest()[:32])
        man['/'+k]={'hash':h,'size':len(b)}
        if not same:nuevos.append(k)
        if k.startswith('fotos/') and h==s+'0'*16: f.append(f"{s}{'j' if e=='.jpg' else 'w' if e=='.webp' else e}{len(b)}")
        else: o.append(f"{k} {h} {len(b)}")
json.dump(man,open(sys.argv[1],'w'),sort_keys=True)
print(len(man),'nuevos',len(nuevos),hashlib.sha256(json.dumps(man,sort_keys=True,separators=(',',':')).encode()).hexdigest())
print(' '.join(sorted(f)));print('\n'.join(sorted(o)))

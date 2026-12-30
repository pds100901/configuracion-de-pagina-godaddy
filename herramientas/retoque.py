# Retoca fotos de producto tomadas a mano: silueta limpia, derechas y con buena luz. No cambia el producto ni su etiqueta.
# Uso: python3 herramientas/retoque.py <carpeta_salida>
import sys, os, numpy as np, cv2
from PIL import Image, ImageFilter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); K=2  # aumento
# por foto: contorno (en px de una vista que cabe en 500x840), esquinas a enderezar y su tamaño, zona blanca/gris de referencia, brillo
P={
'40cbbe41e4708be2':dict(c=[(215,43),(290,50),(348,74),(382,108),(387,150),(379,320),(368,480),(355,640),(345,745),(334,766),(270,774),(200,773),(125,764),(62,750),(43,734),(44,690),(60,430),(74,220),(84,112),(105,76),(155,50)],q=[(82,100),(389,108),(345,768),(41,745)],w=307,h=655,n=(100,215,160,250),b=238),
'b8927f85bf96e4ad':dict(c=[(240,43),(330,50),(390,80),(422,140),(437,235),(435,272),(429,290),(429,400),(429,560),(424,735),(412,768),(338,780),(320,794),(260,798),(200,795),(180,788),(112,793),(82,780),(69,750),(62,600),(62,400),(54,290),(43,270),(44,210),(62,122),(97,72),(160,50)],n=(200,90,330,200),b=172),
'dce2f3a2fb558605':dict(c=[(215,38),(290,44),(333,68),(351,97),(370,170),(377,205),(374,230),(369,250),(372,400),(373,600),(371,676),(358,693),(286,701),(272,706),(215,709),(152,705),(136,701),(62,695),(46,678),(44,600),(46,400),(44,300),(45,238),(39,226),(44,150),(62,87),(87,62),(150,42)],n=None,g=1.28),
'8f0821de17cc891a':dict(c=[(245,44),(330,50),(383,80),(408,130),(426,232),(424,262),(411,275),(412,400),(412,560),(406,720),(398,752),(330,766),(305,769),(230,771),(160,766),(140,762),(62,746),(44,733),(44,650),(52,450),(62,290),(62,247),(66,200),(87,112),(117,72),(170,52)],n=(80,640,150,700),b=165),
'491869b6b8da7f93':dict(c=[(220,43),(300,55),(348,78),(380,112),(386,140),(391,285),(403,500),(406,720),(403,753),(383,773),(338,780),(320,788),(240,795),(170,793),(110,793),(77,778),(57,753),(54,700),(50,500),(46,290),(44,132),(57,102),(100,67),(160,49)],n=None,g=1.62,sat=1.12),
'feebed9275ce5747':dict(c=[(240,43),(330,58),(390,92),(412,130),(414,290),(410,600),(406,740),(402,772),(378,784),(310,789),(230,792),(150,788),(77,785),(53,768),(49,740),(58,500),(68,290),(80,170),(84,108),(112,77),(170,50)],q=[(77,110),(416,122),(405,775),(47,770)],w=350,h=655,n=None,g=1.22),
'0f3da06b4c851962':dict(c=[(235,47),(300,57),(360,85),(400,118),(412,145),(411,310),(400,500),(390,640),(381,762),(368,778),(300,785),(286,792),(200,790),(128,781),(62,774),(44,760),(41,735),(48,600),(64,290),(72,122),(95,90),(160,55)],q=[(70,130),(414,140),(381,770),(40,760)],w=346,h=640,n=None,g=1.2),
'd2cebf9ae48d3a86':dict(c=[(130,40),(250,44),(360,65),(422,92),(442,128),(441,190),(426,335),(406,480),(384,600),(366,680),(352,694),(308,700),(294,699),(230,714),(170,710),(124,690),(70,683),(52,663),(45,620),(42,320),(46,105),(62,66)],q=[(44,90),(446,112),(366,694),(47,668)],w=372,h=600,n=(65,590,75,660),b=235),
'1fd2f3ad1871b2df':dict(c=[(110,41),(220,40),(320,42),(348,52),(355,80),(350,140),(343,190),(332,330),(328,500),(329,620),(336,745),(334,782),(318,796),(260,797),(180,792),(92,773),(48,750),(44,738),(64,620),(74,450),(79,300),(77,180),(75,90),(77,56)],q=None,n=None,g=1.15),
'24d1ea7e63e27ef0':dict(c=[(90,46),(220,43),(345,48),(370,62),(393,120),(406,190),(406,230),(397,248),(397,400),(399,600),(408,670),(409,760),(400,792),(330,800),(220,802),(120,801),(62,795),(46,770),(48,680),(61,600),(64,400),(58,246),(46,230),(47,180),(67,78),(74,54)],n=None,g=1.0),
}
def curva(p,n=14):
    p=np.array(p,float); m=len(p); o=[]
    for i in range(m):
        a,b,c,d=p[i-1],p[i],p[(i+1)%m],p[(i+2)%m]; t0=0; e=lambda u,v:max(np.hypot(*(v-u)),1e-6)**.5
        t1=t0+e(a,b); t2=t1+e(b,c); t3=t2+e(c,d)
        for t in np.linspace(t1,t2,n,endpoint=False):
            A=(t1-t)/(t1-t0)*a+(t-t0)/(t1-t0)*b; B=(t2-t)/(t2-t1)*b+(t-t1)/(t2-t1)*c; C=(t3-t)/(t3-t2)*c+(t-t2)/(t3-t2)*d
            D=(t2-t)/(t2-t0)*A+(t-t0)/(t2-t0)*B; E=(t3-t)/(t3-t1)*B+(t-t1)/(t3-t1)*C; o.append((t2-t)/(t2-t1)*D+(t-t1)/(t2-t1)*E)
    return np.array(o)
def hacer(k,src):
    s=P[k]; im=Image.open(src).convert('RGBA'); f=min(500/im.width,840/im.height); a=np.asarray(im).astype(np.float32); rgb=a[...,:3].copy(); al=a[...,3]
    # rellena bajo el borde viejo con el color vecino del producto, para que no queden dientes
    fuera=(cv2.erode((al>200).astype(np.uint8),np.ones((5,5)))==0).astype(np.uint8); rgb=cv2.inpaint(rgb.astype(np.uint8),fuera,3,cv2.INPAINT_TELEA).astype(np.float32)
    if s.get('n'):
        x0,y0,x1,y1=[int(v/f) for v in s['n']]; r=np.median(rgb[y0:y1,x0:x1].reshape(-1,3),0); rgb*=s['b']/r
    else: rgb=255*(rgb/255)**(1/s['g'])
    if s.get('sat'): g=rgb.mean(2,keepdims=True); rgb=g+(rgb-g)*s['sat']
    rgb=np.where(rgb>215,215+40*np.tanh((rgb-215)/40),rgb).clip(0,255)
    c=curva(s['c']); W,H=im.width*f,im.height*f; m=30
    if s.get('q'):
        x0,y0=s['q'][0]; D=np.float32([(x0,y0),(x0+s['w'],y0),(x0+s['w'],y0+s['h']),(x0,y0+s['h'])]); M=cv2.getPerspectiveTransform(np.float32(s['q']),D)
    else: M=np.eye(3)
    z=K/f; T=np.array([[z,0,m],[0,z,m],[0,0,1]]); S1=np.array([[f,0,0],[0,f,0],[0,0,1.]]); F=T@M@S1
    ow,oh=int(W*z*1.15)+2*m,int(H*z*1.1)+2*m
    o=cv2.warpPerspective(rgb,F,(ow,oh),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
    pc=cv2.perspectiveTransform(c[None].astype(np.float64),T@M)[0]; mk=np.zeros((oh*4,ow*4),np.uint8); cv2.fillPoly(mk,[np.round(pc*4).astype(np.int32)],255,cv2.LINE_AA); mk=cv2.GaussianBlur(cv2.resize(mk,(ow,oh),interpolation=cv2.INTER_AREA),(0,0),.9)
    q=Image.fromarray(np.dstack([o.clip(0,255),mk]).astype(np.uint8),'RGBA'); b=q.getchannel('A').getbbox(); p=16; q=q.crop((b[0]-p,b[1]-p,b[2]+p,b[3]+p))
    A=q.getchannel('A'); q=q.convert('RGB').filter(ImageFilter.UnsharpMask(1.6,60,2)); q.putalpha(A); return q
if __name__=='__main__':
    os.makedirs(sys.argv[1],exist_ok=True)
    for k in P: hacer(k,f'{R}/original/fotos/{k}.webp').save(f'{sys.argv[1]}/{k}.webp',quality=90,alpha_quality=100,method=6)

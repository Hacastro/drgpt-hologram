import numpy as np, cv2
z=np.load('bake_in.npz'); s=z['scan'].clip(0,255).astype(np.uint8); cov=z['cov']; pos=z['pos']; S=2048
hsv=cv2.cvtColor(s,cv2.COLOR_BGR2HSV); lum=cv2.cvtColor(s,cv2.COLOR_BGR2GRAY).astype(np.float32); sat=hsv[...,1]/255.
yy,xx=np.mgrid[0:S,0:S]/S; 
hair=((lum<112)|((sat<.36)&(lum<165)))&(yy<.52)&~((abs(xx-.5)<.145)&(yy>.24))&~((((xx-.187)/.062)**2+((yy-.40)/.105)**2<1)|(((xx-.808)/.062)**2+((yy-.40)/.105)**2<1))&~((yy>.36)&(xx>.24)&(xx<.76))&(cov>0)
hair=cv2.morphologyEx(hair.astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9))); hair=cv2.morphologyEx(hair,cv2.MORPH_CLOSE,np.ones((31,31)))
top=(yy<.165)&(cov>0); hair[top]=1; n,l,st,_=cv2.connectedComponentsWithStats(hair); keep=st[1:,4]>40000; hair=np.isin(l,1+np.where(keep)[0]).astype(np.uint8)
# clothing and stray shirt colour on the neck
cloth=((yy>.5)&((lum<70)|((sat<.24)&(lum>140))|((sat<.2))))&(cov>0); cloth=cv2.morphologyEx(cloth.astype(np.uint8),cv2.MORPH_OPEN,np.ones((13,13))); cloth=cv2.dilate(cloth,np.ones((25,25)))
skin=(cov>0)&(hair==0)&(cloth==0)
def fill(img,ok,sig):
    k=(0,0); w=cv2.GaussianBlur(ok.astype(np.float32),k,sig); return cv2.GaussianBlur(img*ok[...,None].astype(np.float32),k,sig)/np.maximum(w,1e-4)[...,None],w
f=s.astype(np.float32); med=cv2.medianBlur(s,31).astype(np.float32)
prot=np.zeros((S,S),np.uint8)
for c,a in (((.427,.36),(.05,.05)),((.573,.36),(.05,.05)),((.5,.525),(.055,.022)),((.48,.475),(.017,.014)),((.52,.475),(.017,.014)),((.185,.40),(.062,.11)),((.81,.40),(.065,.11)),((.42,.334),(.055,.02)),((.58,.334),(.055,.02))): cv2.ellipse(prot,(int(c[0]*S),int(c[1]*S)),(int(a[0]*S),int(a[1]*S)),0,0,360,1,-1)
dk=np.abs(lum-cv2.cvtColor(med.astype(np.uint8),cv2.COLOR_BGR2GRAY))>9; bad=dk&skin&(prot==0); bad|=(lum<95)&skin&(prot==0); bad=cv2.dilate(bad.astype(np.uint8),np.ones((9,9)))>0
ear=(prot>0)&((xx<.26)|(xx>.74))
g1,w1=fill(f,skin&~bad,9); g2,w2=fill(f,skin&~bad,60); g3,_=fill(f,skin&~bad,220)
fillc=np.where((w1>.05)[...,None],g1,np.where((w2>.02)[...,None],g2,g3))
o=np.where((bad&skin)[...,None],fillc,f); b=cv2.bilateralFilter(o.clip(0,255).astype(np.uint8),11,22,9).astype(np.float32); o=np.where((skin)[...,None],b,o)
low=np.where((w2>.05)[...,None],g2,g3); o=np.where((cloth>0)[...,None]|(cov==0)[...,None],low,o)
a=cv2.GaussianBlur((skin|(cloth>0)|(cov==0)).astype(np.float32),(0,0),2)
# natural light olive: calm the pink, lean slightly to yellow-green (B,G,R)
sk=o.copy(); m=low; sk=m+(sk-m)*.97; sk*=np.array([.985,1.02,.965],np.float32)*1.07
gr=sk.mean(2,keepdims=True); 
# darker brows
br=np.zeros((S,S),np.float32)
for cc,ang in (((.418,.335),-4),((.582,.335),4)): cv2.ellipse(br,(int(cc[0]*S),int(cc[1]*S)),(int(.056*S),int(.019*S)),ang,0,360,1,-1)
br=cv2.GaussianBlur(br,(0,0),9); p=cv2.imread('bk_photo_full.png').astype(np.float32).mean(2)+1; r=p/cv2.GaussianBlur(p,(0,0),45); r=np.clip(r,.45,1); r=np.clip((r-.06)/.9,.35,1)
sk=sk*(1-br[...,None]*(1-r[...,None]**1.35)*np.array([1.,.97,.93],np.float32))
ha=f.copy(); hl=ha.mean(2,keepdims=True); hm=cv2.GaussianBlur(hl[...,0],(0,0),25)[...,None]; hh=(24+(hl-hm)*.55).clip(4,90)*np.array([1.0,.97,1.0],np.float32)
hd=cv2.dilate(hair,np.ones((81,81))); hair2=np.where(cov==0,hd,hair).astype(np.uint8); hh=np.where((cov==0)[...,None],30.,hh); hair=hair2
ham=cv2.GaussianBlur(hair.astype(np.float32),(0,0),7)[...,None]; out=sk*(1-ham)+hh*ham
out=out.clip(0,255).astype(np.uint8); cv2.imwrite('skin.png',out); cv2.imwrite('hairmask.png',hair*255)

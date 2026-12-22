"""v6: move the features to where Harvey's own selfies put them, then lay the selfie skin over the face."""
import numpy as np, json, cv2
from scipy.ndimage import map_coordinates
from scipy.interpolate import RBFInterpolator
W_,H_=2432,1824; KM=np.array([[1650,0,W_/2],[0,1650,H_/2],[0,0,1.]])
FO=(10,109,338,67,297,103,332,54,284,21,251); NOST=(10,152,148,377,176,400,149,378,150,379)
EYL=(33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246); EYR=(263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466)
MO=(61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185,78,95,88,178,87,14,317,402,318,324,308,415,310,311,312,13,82,81,80,191)
OUT=(234,454,127,356,162,389,93,323,132,361,58,288,172,397,136,365,150,379,149,378,176,400,148,377,152,215,435,138,367,177,401,147,376,213,433,192,416,214,434,135,364,169,394,170,395,140,369,171,396,175,208,428,32,262,211,431,210,430,212,432)
def cam(V,vi,lm,L):
    st=np.array([i for i,l in enumerate(lm) if l not in NOST]); A,B=V[vi][st].astype(float).copy(),L[lm][st].astype(float).copy()
    ok,r,t=cv2.solvePnP(A,B,KM,None,flags=cv2.SOLVEPNP_SQPNP); ok,r,t=cv2.solvePnP(A,B,KM,None,r,t,True); return r,t
def proj(V,r,t): return cv2.projectPoints(np.asarray(V,float).copy(),r,t,KM,None)[0][:,0]
def field(V,cx):
    z=np.load('fit.npz'); vi,lm=z['vi'],z['lm']; D=0
    for n,w in (('l1',.5),('l3',.5)):
        L=np.array(json.load(open(n+'.json')))[:,:2]; r,t=cam(V,vi,lm,L); R=cv2.Rodrigues(r)[0]; Z=(V[vi]@R.T+t.T)[:,2]
        d=(L[lm]-proj(V[vi],r,t))*(Z/1650)[:,None]; D=D+w*(np.c_[d,np.zeros(len(d))]@R)
    D[:,2]=0; g=np.tile([.85,.85],(len(lm),1))
    for i,l in enumerate(lm):
        if l in MO: g[i]=(.55,.12)
        elif l in OUT: g[i]=(.34,.15)
        elif l in FO: g[i]=(.3,.3)
    D[:,:2]*=g
    for ring in (EYL,EYR):
        m=np.isin(lm,ring); D[m]=D[m].mean(0)*.75
    P=V[vi][:,:2]; Q=P.copy(); Q[:,0]=2*cx-Q[:,0]; DM=D[:,:2]*[-1,1]
    a=np.r_[P,Q]; b=np.r_[D[:,:2]*.6,DM*.6]           # blend with the mirrored side, so camera angle does not tilt the face
    f1=RBFInterpolator(P,D[:,:2],smoothing=3e-3,neighbors=60,kernel='linear'); f2=RBFInterpolator(Q,DM,smoothing=3e-3,neighbors=60,kernel='linear')
    lo,hi=P.min(0),P.max(0)
    def F(X):
        x=np.asarray(X)[:,:2]; c=np.clip(x,np.minimum(lo,Q.min(0)),np.maximum(hi,Q.max(0))); v=.62*f1(c)+.38*f2(c); return np.c_[v,np.zeros(len(v))]
    return F
def bake(V,ext,T,TUV,nrm,skin,S=2048):
    z=np.load('fit.npz'); vi,lm=z['vi'],z['lm']; pos=np.zeros((S,S,3),np.float32); nor=pos.copy(); cov=np.zeros((S,S),np.uint8)
    for t,u in zip(T[ext[T].all(1)],TUV[ext[T].all(1)]):
        p=np.stack([u[:,0]*S,(1-u[:,1])*S],1); x0,y0=np.floor(p.min(0)).astype(int)-1; x1,y1=np.ceil(p.max(0)).astype(int)+1
        if x1-x0>200: continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); d=(p[1,1]-p[2,1])*(p[0,0]-p[2,0])+(p[2,0]-p[1,0])*(p[0,1]-p[2,1])
        if abs(d)<1e-9: continue
        a=((p[1,1]-p[2,1])*(X+.5-p[2,0])+(p[2,0]-p[1,0])*(Y+.5-p[2,1]))/d; b=((p[2,1]-p[0,1])*(X+.5-p[2,0])+(p[0,0]-p[2,0])*(Y+.5-p[2,1]))/d; c=1-a-b
        m=(a>-.05)&(b>-.05)&(c>-.05)&(X>=0)&(Y>=0)&(X<S)&(Y<S); w=np.stack([a[m],b[m],c[m]],1).astype(np.float32); pos[Y[m],X[m]]=w@V[t]; nor[Y[m],X[m]]=w@nrm[t]; cov[Y[m],X[m]]=1
    ys,xs=np.where(cov); P=pos[ys,xs]; N=nor[ys,xs]; out={}
    for n in ('l1','l3'):
        im=cv2.imread(n+'_full.png'); L=np.array(json.load(open(n+'.json')))[:,:2]
        em=np.zeros(im.shape[:2],np.uint8)
        for ring in (EYL,EYR): 
            q=L[list(ring)]; q=q.mean(0)+(q-q.mean(0))*np.array([.99,.93]); cv2.fillPoly(em,[np.round(q*8).astype(np.int32)],255,cv2.LINE_8,3)
        big=cv2.dilate(em,np.ones((5,5))); ring_=(cv2.dilate(big,np.ones((23,23)))>0)&(big==0); sm=ring_.astype(np.float32); f_=im.astype(np.float32); fl=cv2.GaussianBlur(f_*sm[...,None],(0,0),9)/np.maximum(cv2.GaussianBlur(sm,(0,0),9),1e-3)[...,None]*1.08
        am=cv2.GaussianBlur(big.astype(np.float32)/255,(0,0),1.2)[...,None]; f_=f_*(1-am)+fl*am
        bm=np.zeros(im.shape[:2],np.uint8)   # brows: keep them dark to the outer end
        for ring in ((46,53,52,65,55,107,66,105,63,70),(276,283,282,295,285,336,296,334,293,300)): cv2.fillPoly(bm,[np.round(L[list(ring)]).astype(np.int32)],255)
        bm=cv2.GaussianBlur(bm.astype(np.float32)/255,(0,0),6)[...,None]; loc=cv2.GaussianBlur(f_,(0,0),14); dk=np.minimum(f_,loc*.98)*.80; im=(f_*(1-bm)+dk*bm).clip(0,255).astype(np.uint8)
        gy=cv2.cvtColor(cv2.GaussianBlur(im,(0,0),2),cv2.COLOR_BGR2GRAY); hs=cv2.cvtColor(cv2.GaussianBlur(im,(0,0),3),cv2.COLOR_BGR2HSV)
        brow=L[[105,334,107,336,66,296]][:,1].min(); fh=L[152][1]-L[10][1]; yy,xx=np.mgrid[0:im.shape[0],0:im.shape[1]]
        bad=((gy<104)&(yy<brow-fh*.035))|((hs[...,0]>25)&(hs[...,0]<165)&(hs[...,1]>60))|(yy<L[10][1]-fh*.26)
        bad|=(gy<96)&((xx<L[127][0]+fh*.005)|(xx>L[356][0]-fh*.005))
        bad=cv2.dilate(bad.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19)))
        r,t=cam(V,vi,lm,L); R=cv2.Rodrigues(r)[0]; pl=proj(V[vi],r,t); rf=RBFInterpolator(pl,L[lm]-pl,smoothing=.5,neighbors=40,kernel='thin_plate_spline')
        uv=proj(P,r,t); lo,hi=pl.min(0),pl.max(0); G=170; gx,gy_=np.meshgrid(np.linspace(lo[0]-120,hi[0]+120,G),np.linspace(lo[1]-260,hi[1]+120,G)); gg=np.stack([gx.ravel(),gy_.ravel()],1); gc=np.clip(gg,lo,hi)
        fd=rf(gc).reshape(G,G,2).astype(np.float32); u=((uv-[lo[0]-120,lo[1]-260])/[(hi[0]-lo[0]+240)/(G-1),(hi[1]-lo[1]+380)/(G-1)]).astype(np.float32)
        def rm(a,m,interp=cv2.INTER_LINEAR): 
            q=np.zeros((S,S)+a.shape[2:],np.float32); k=len(m); wd=2048; pad=(-k)%wd; mm=np.r_[m,np.zeros((pad,2),np.float32)].reshape(-1,wd,2); v=cv2.remap(a,mm[...,0],mm[...,1],interp,borderMode=cv2.BORDER_REPLICATE); q[ys,xs]=v.reshape((-1,)+a.shape[2:])[:k]; return q
        uv2=(uv+np.stack([map_coordinates(fd[...,q],[u[:,1],u[:,0]],order=1,mode='nearest') for q in (0,1)],1)).astype(np.float32)
        col=rm(im.astype(np.float32),uv2,cv2.INTER_CUBIC); hb=rm(bad.astype(np.float32),uv2)
        C=(-R.T@t).ravel(); vd=C-P; vd/=np.linalg.norm(vd,axis=1,keepdims=True); fc=(N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)*vd).sum(1)
        w=np.zeros((S,S),np.float32); w[ys,xs]=np.clip((fc-.30)/.28,0,1); w*=(1-np.clip(hb*1.5,0,1)); out[n]=(col,w)
    return out,pos,cov
def lap(a,b,m,n=6):
    A,B,M=[a],[b],[m]
    for _ in range(n): A.append(cv2.pyrDown(A[-1])); B.append(cv2.pyrDown(B[-1])); M.append(cv2.pyrDown(M[-1]))
    o=A[-1]*M[-1][...,None]+B[-1]*(1-M[-1][...,None])
    for k in range(n-1,-1,-1):
        s=(A[k].shape[1],A[k].shape[0]); la=A[k]-cv2.pyrUp(A[k+1],dstsize=s); lb=B[k]-cv2.pyrUp(B[k+1],dstsize=s); o=cv2.pyrUp(o,dstsize=s)+la*M[k][...,None]+lb*(1-M[k][...,None])
    return o
def skin6(V,ext,T,TUV,nrm,mouth_uv=(.5,.53)):
    S=2048; base=cv2.imread('skin.png').astype(np.float32); out,pos,cov=bake(V,ext,T,TUV,nrm,base); (c1,w1),(c3,w3)=out['l1'],out['l3']
    yy,xx=np.mgrid[0:S,0:S]/S; sm=(w1>.8)&(w3>.8)&(yy>.40)&(yy<.50)&(abs(xx-.5)>.07)&(abs(xx-.5)<.16); g=lambda c:np.median(c[sm],0)
    c1=c1*(g(c3)/g(c1)); print('skin sample',g(c3),g(base),sm.sum())
    mm=np.clip(1.35-np.hypot((xx-mouth_uv[0])/.135,(yy-mouth_uv[1])/.055),0,.35)/.35; mm=cv2.GaussianBlur(mm.astype(np.float32),(0,0),12)
    cv=cov.astype(np.uint8)
    def fillnear(c):   # carry colour a little way into the eye and nostril openings
        c=c.copy(); m=cv.copy()
        for _ in range(9):
            d=cv2.dilate(m,np.ones((7,7))); w_=cv2.blur(m.astype(np.float32),(9,9)); q=cv2.blur(c*m[...,None],(9,9))/np.maximum(w_,1e-3)[...,None]; n_=(d>0)&(m==0)&(w_>0); c[n_]=q[n_]; m[n_]=1
        return c
    c1,c3=fillnear(c1),fillnear(c3); ph=lap(c1,c3,mm); w=np.where(mm>.5,w1,w3); hole=(cv==0)&(yy>.3)&(yy<.6)&(xx>.35)&(xx<.65); w=np.where(hole,1,w).astype(np.float32); w=np.where(yy>.585,0,w).astype(np.float32)
    w=cv2.erode(w,np.ones((9,9))); w=cv2.GaussianBlur(w,(0,0),13)
    gp,gb=g(ph),g(base); lum=np.array([.114,.587,.299]); k=(gb@lum)/(gp@lum); tgt=gp*k*.45+gb*.55; ph=tgt*np.power(np.maximum(ph,1)/gp,1.13)
    ph[...,0]=np.minimum(ph[...,0],ph[...,1]*.90)   # no purple cast in lips or brows
    def bl(a,m,s): return cv2.GaussianBlur(a*m[...,None],(0,0),s)/np.maximum(cv2.GaussianBlur(m,(0,0),s),1e-3)[...,None]
    lp=bl(ph,np.clip(w,0,1)+1e-4,110).mean(2,keepdims=True); ph=ph*(tgt.mean()/np.maximum(lp,8))**.4   # even out the room light
    hm=cv2.imread('hairmask.png',0)/255.; sk=((hm<.5)&(cov>0)).astype(np.float32); sk=cv2.erode(sk,np.ones((25,25))); bs=np.where(sk[...,None]>0,base,bl(base,sk,40)).astype(np.float32); far=cv2.GaussianBlur(sk,(0,0),40)<.02; bs=np.where(far[...,None],tgt,bs).astype(np.float32)
    o=lap(ph.astype(np.float32),bs,np.clip(w,0,1))
    eh=((cv==0)&(yy>.30)&(yy<.44)&(xx>.36)&(xx<.64)).astype(np.uint8); d1=cv2.dilate(eh,cv2.getStructuringElement(2,(61,61))); d2=cv2.dilate(eh,cv2.getStructuringElement(2,(105,105)))
    rg=((d2>0)&(d1==0)).astype(np.float32); lidc=bl(o.astype(np.float32),rg,22)*.97; rim=cv2.dilate(eh,cv2.getStructuringElement(2,(9,9)))-eh; al=cv2.GaussianBlur(cv2.dilate(eh,cv2.getStructuringElement(2,(41,41))).astype(np.float32),(0,0),7)[...,None]*.72; o=o*(1-al)+lidc*al   # clean lids for the blink
    o=np.where(cv2.GaussianBlur(rim.astype(np.float32),(0,0),1.5)[...,None]>.35,o*.62,o)
    # hairline: smooth its jagged edge and break it up with short strokes
    rs=np.random.default_rng(4); nz=cv2.GaussianBlur(rs.normal(0,1,(S,S)).astype(np.float32),(0,0),sigmaX=1.6,sigmaY=9); nz/=nz.std(); a_=cv2.GaussianBlur(hm.astype(np.float32),(0,0),24)+nz*.10; a_=np.clip((a_-.34)/.30,0,1); a_=cv2.GaussianBlur(a_,(0,0),1.2)[...,None]
    hd=np.where(hm[...,None]>.5,base,np.array([30.,29,30])); hd=cv2.GaussianBlur(hd.astype(np.float32),(0,0),2)*.9+nz[...,None]*4; ear=(yy>.30)&((xx<.262)|(xx>.738))&(hm<.5); a_=np.where(cv2.GaussianBlur(ear.astype(np.float32),(0,0),4)[...,None]>.5,0,a_)
    o=o*(1-a_)+hd*a_
    np.savez_compressed('bk6.npz',w=w); cv2.imwrite('bk6_ph.png',ph.clip(0,255)); o=o.clip(0,255).astype(np.uint8); cv2.imwrite('skin6.png',o); return o

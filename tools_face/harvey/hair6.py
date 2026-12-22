"""v6 hair: a smooth base that follows the head, then wavy locks swept back and to the side with a front curl, after Harvey's selfies."""
import numpy as np, cv2
ss=lambda t:(lambda u:u*u*(3-2*u))(np.clip(t,0,1))
def make(V,N,T,ext,UV,A,cx,eyeY,seed=11):
    from scipy.spatial import cKDTree
    rs=np.random.default_rng(seed); hm=cv2.GaussianBlur(cv2.imread('hairmask.png',0),(0,0),18)/255.; S=hm.shape[0]
    h=hm[np.clip(((1-UV[:,1])*S).astype(int),0,S-1),np.clip((UV[:,0]*S).astype(int),0,S-1)]*ext
    top=ss((V[:,1]-(eyeY+.052))/.045); front=ss((V[:,2]-.03)/.05)
    t=ss((h-.35)/.5)*(.0006+.0195*top+.0075*top*front)
    for _ in range(10): t=np.where(ext,.5*t+.5*(A@t),0)
    n=N.copy()
    for _ in range(12): n=np.where(ext[:,None],A@n,n)
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    nn=n+np.array([0,.25,.10])*(top*front)[:,None]; nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)
    SH=V+nn*t[:,None]; reg=(h>.45)&(V[:,1]>eyeY+.036)&ext; f=T[reg[T].all(1)]; used,iv=np.unique(f,return_inverse=True)
    sv=(SH-nn*.0022)[used]; sf=iv.reshape(-1,3); sn=nn[used]; sc=np.tile([.040,.039,.041],(len(sv),1))
    tr=cKDTree(SH[reg]); RN=nn[reg]; RP=SH[reg]
    def on(p):
        d,k=tr.query(p,k=6); w=1/(d+1e-4)**2; w/=w.sum(-1,keepdims=True); q=(RP[k]*w[...,None]).sum(-2); m=(RN[k]*w[...,None]).sum(-2); m/=np.linalg.norm(m,axis=-1,keepdims=True); return p-m*((p-q)*m).sum(-1,keepdims=True),m
    # even roots over the top, a little denser at the front
    cand=np.where(reg&(V[:,1]>eyeY+.050))[0]; fa=T[np.isin(T,cand).all(1)]; import trimesh
    m=trimesh.Trimesh(SH,fa,process=False); pts,fi=trimesh.sample.sample_surface(m,24000,seed=3)
    sel=[]; far=np.full(len(pts),9.); i=0
    for _ in range(400): sel.append(i); far=np.minimum(far,np.linalg.norm(pts-pts[i],axis=1)); i=int(far.argmax())
    R=pts[sel]; VV=[];FF=[];CC=[];NN=[]
    def lock(path,norm,width,ns,g,lift,taper=.75):
        K=len(path); tg=np.gradient(path,axis=0); tg/=np.linalg.norm(tg,axis=1,keepdims=True); bi=np.cross(tg,norm); bi/=np.linalg.norm(bi,axis=1,keepdims=True)
        for s in range(ns):
            th=rs.uniform(-1,1); lv=np.sqrt(max(0,1-th*th)); u=np.linspace(0,1,K); prof=(np.sin(np.pi*np.clip(u*.9+.14,0,1))**.55)*(1-taper*u**2.2)
            jt=rs.normal(0,.0005,(1,3))*np.linspace(.3,1.6,K)[:,None]; c=path+bi*(th*width*prof)[:,None]+norm*(lv*lift*prof*rs.uniform(.6,1.05))[:,None]+jt
            wd=rs.uniform(.00022,.00050)*(1-.8*u**2); nv=norm*(.35+lv)+bi[:]*th*.9; nv/=np.linalg.norm(nv,axis=1,keepdims=True)
            sh=g*rs.choice([.45,.75,1.,1.45],p=[.3,.3,.28,.12])*(.40+.75*np.exp(-((u-.36)/.22)**2)+.15*rs.random())*(.45+.6*lv)
            b=base[0]; e=np.empty((2*K,3)); e[0::2]=c-bi*wd[:,None]; e[1::2]=c+bi*wd[:,None]; VV.append(e); NN.append(np.repeat(nv,2,0)); CC.append(np.repeat(sh[:,None]*np.array([1,.965,.96]),2,0))
            k=b+2*np.arange(K-1); FF.append(np.concatenate([np.stack([k,k+1,k+2],1),np.stack([k+1,k+3,k+2],1)])); base[0]+=2*K
    base=[0]; K=7
    for r in R:
        x=r[0]-cx; fr=ss((r[2]-.035)/.04); side=np.tanh((x+.022)/.018)   # parting a little to one side
        L=rs.uniform(.044,.062)*(.75+.25*fr); ph=x*70+r[2]*45+rs.normal(0,.5); p=r.copy(); path=[]; norm=[]
        for j in range(K):
            u=j/(K-1); q,mm=on(p); hgt=.0004+.0040*ss((q[1]-(eyeY+.050))/.035)*np.sin(np.pi*min(1,u*1.05))*(.6+.6*fr)+.0016*np.sin(ph+u*6.5); path.append(q+mm*hgt); norm.append(mm)
            d=np.array([side*(.62-.12*u),.0,-1.0+.25*fr*(1-u)]); w=np.cos(ph+u*7.0)*.55; lat=np.cross(mm,d); lat/=np.linalg.norm(lat)+1e-9; d=d/np.linalg.norm(d)+lat*w; d-=mm*(d@mm); d/=np.linalg.norm(d); p=q+d*L/(K-1)
        lock(np.array(path),np.array(norm),rs.uniform(.0038,.0062),19,rs.uniform(.075,.13),.0026)
    # short strands feather the front edge
    # front curls: over the hairline and onto the forehead, on the same side as in his photos
    hl=reg&(V[:,2]>.03); 
    def edge(x0):
        c=np.where(hl&(np.abs(V[:,0]-cx-x0)<.004))[0]; return SH[c[V[c][:,1].argmin()]] if len(c) else None
    for x0,rad,sw,sz in ((-.034,.0105,205,.8),(-.029,.0125,225,1.),(-.024,.0110,245,1.1),(-.018,.0130,215,1.),(-.013,.0105,235,.9),(-.027,.0085,260,.7),(-.040,.0090,180,.7),(-.008,.0095,170,.6)):
        e0=edge(x0)
        if e0 is None: continue
        o=e0+np.array([.010,.016,-.012]); K2=13; a=np.radians(75+np.linspace(0,1,K2-3)*sw); c=e0+np.array([.004,-.001,.0075]); arc=c+np.stack([np.cos(a)*rad*(1-.25*np.linspace(0,1,K2-3)),np.sin(a)*rad*1.05,.004*np.sin(np.linspace(0,np.pi,K2-3))-.0045*np.linspace(0,1,K2-3)],1)
        st=np.stack([o+(arc[0]-o)*q+np.array([0,.004,.002])*np.sin(np.pi*q) for q in (0,.33,.67)]); path=np.r_[st,arc]
        for _ in range(2): path[1:-1]=.5*path[1:-1]+.25*(path[2:]+path[:-2])
        lock(path,np.tile(np.array([0,.25,.97]),(K2,1)),.0025*sz,int(20*sz)+5,.105,.0016,.85)
    SV=np.concatenate([sv]+VV).astype(np.float32); NM=np.concatenate([sn]+NN).astype(np.float32); C=np.clip(np.concatenate([sc]+CC),0,1); F=np.concatenate([sf]+[q+len(sv) for q in FF]).astype(np.uint32)
    print('hair verts',len(SV),'tris',len(F),'top',SV[:,1].max()); return SV,F,C,NM

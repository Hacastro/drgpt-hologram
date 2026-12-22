import numpy as np, json, trimesh, time
from gnm.shape import gnm_numpy, semantic_sampler
from scipy.spatial import cKDTree
g=gnm_numpy.GNM.from_remote(version=gnm_numpy.GNMMajorVersion.V4,variant=gnm_numpy.GNMVariant.HEAD)
print([a for a in dir(g) if 'basis' in a or 'group' in a])
V0=np.asarray(g(),np.float64); nI,nE=g.identity_dim,g.expression_dim
def basis(kind,n):
    B=np.zeros((n,)+V0.shape,np.float32)
    for i in range(n):
        e=np.zeros(n,np.float32); e[i]=1; B[i]=np.asarray(g(**{kind:e}))-V0
    return B
import os
if os.path.exists('basis.npz'): z=np.load('basis.npz'); BI,BE=z['I'],z['E']
else: BI,BE=basis('identity',nI),basis('expression',nE); np.savez('basis.npz',I=BI,E=BE)
names=list(g.expression_names); print('expr regions',sorted({n.rsplit('_',1)[0] for n in names}))
L=json.load(open('lm.json')); 
idx=lambda n:np.asarray(g.vertex_group_indices(n))
ext=np.zeros(len(V0),bool); ext[idx('skin_exterior')]=True
ok=[i for i in range(468) if L['har'][i] and L['gnm'][i]]
P=np.array([L['har'][i][:3] for i in ok]); Q=np.array([L['gnm'][i][:3] for i in ok])
ei=np.where(ext)[0]; t=cKDTree(V0[ei]); d,k=t.query(Q); vi=ei[k]; m=d<.006; P,vi=P[m],vi[m]; print('landmarks',len(vi))
def sim(A,B,w=None):   # A->B
    w=np.ones(len(A)) if w is None else w; w=w/w.sum(); a=(w[:,None]*A).sum(0); b=(w[:,None]*B).sum(0); X,Y=A-a,B-b
    U,S,Vt=np.linalg.svd((w[:,None]*Y).T@X); D=np.diag([1,1,np.sign(np.linalg.det(U@Vt))]); R=U@D@Vt; s=np.trace(np.diag(S)@D)/(w*(X**2).sum(1)).sum(); return s,R,b-s*R@a
low=np.array(['lower' in n for n in names]); eu=np.array(['eye' in n for n in names])
BEs=BE[low]; use=np.concatenate([BI,BEs]); n=len(use); reg=np.concatenate([np.full(nI,1.),np.full(low.sum(),2.5)])
sc=__import__('scanio').mesh(); SP=sc.triangles_center; SN=sc.face_normals
pts,fi=trimesh.sample.sample_surface(sc,120000,seed=1); pn=sc.face_normals[fi]
x=np.zeros(n); V=V0.copy(); s,R,T=sim(P,V[vi])
def solve(v,target,w,lam):
    A=(use[:,v,:]*np.sqrt(w)[None,:,None]).reshape(n,-1); b=((target-V0[v])*np.sqrt(w)[:,None]).reshape(-1)
    return np.linalg.solve(A@A.T+lam*np.diag(reg),A@b)
for it in range(12):
    x=solve(vi,(s*(R@P.T)).T+T,np.ones(len(vi)),5e-5); V=V0+np.tensordot(x,use,1); s,R,T=sim(P,V[vi])
print('lm err mm',1000*np.linalg.norm((s*(R@P.T)).T+T-V[vi],axis=1).mean(),'scale',s,'|x|max',abs(x).max())
# dense: exterior face vertices in front, below the hairline
tri=np.asarray(g.triangles)
def vn(V):
    N=np.zeros_like(V); f=np.cross(V[tri[:,1]]-V[tri[:,0]],V[tri[:,2]]-V[tri[:,0]]); [np.add.at(N,tri[:,k],f) for k in range(3)]; return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
ears=np.zeros(len(V0),bool)
for e in ('ears','left_ear','right_ear'):
    try: ears[idx(e)]=True
    except Exception: pass
print('ears',ears.sum())
lipy=P[:,1].min()
for it in range(14):
    pp=(s*(R@pts.T)).T+T; nn=(R@pn.T).T; tr=cKDTree(pp); N=vn(V)
    top=V[vi][:,1].max()+.004
    face=ext&~ears&(V[:,2]>.0)&(V[:,1]<top)&(V[:,1]>V[vi][:,1].min()-.05); f=np.where(face)[0]
    d,k=tr.query(V[f]); good=(d<(.02 if it<5 else .009))&((nn[k]*N[f]).sum(1)>.6); f,k=f[good],k[good]
    # point to plane-ish target
    tg=V[f]+((pp[k]-V[f])*nn[k]).sum(1,keepdims=True)*nn[k]*.8+(pp[k]-V[f])*.2
    v=np.concatenate([vi,f]); tt=np.concatenate([(s*(R@P.T)).T+T,tg]); w=np.concatenate([np.full(len(vi),1.5),np.full(len(f),.35)])
    x=solve(v,tt,w,1.5e-4 if it<7 else 8e-5); V=V0+np.tensordot(x,use,1)
print('n',len(f),'dense plane mm',1000*np.abs(((pp[k]-V[f])*nn[k]).sum(1)).mean(),'lm mm',1000*np.linalg.norm((s*(R@P.T)).T+T-V[vi],axis=1).mean(), 'x',abs(x[:nI]).max(),abs(x[nI:]).max())
np.savez('fit.npz',x=x,V=V,s=s,R=R,T=T,nI=nI,low=low,vi=vi,lm=np.array(ok)[m])

# smooth residual warp so the shape follows his scan more closely than the model alone
import scipy.sparse as sp, scipy.sparse.linalg as sl
N=vn(V); pp=(s*(R@pts.T)).T+T; nn=(R@pn.T).T; tr=cKDTree(pp)
nV=len(V); e=np.concatenate([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]]); A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(nV,nV)).tocsr(); A=((A+A.T)>0).astype(float); Lp=sp.diags(np.asarray(A.sum(1)).ravel())-A
f=np.where(face)[0]; d,k=tr.query(V[f]); good=(d<.008)&((nn[k]*N[f]).sum(1)>.6); f,k=f[good],k[good]
W=np.zeros(nV); W[f]=1; D=np.zeros((nV,3)); D[f]=((pp[k]-V[f])*nn[k]).sum(1,keepdims=True)*nn[k]
M=sp.diags(W)+30*(Lp.T@Lp)+sp.diags(np.where(face,1e-4,.02)); sol=sl.factorized(M.tocsc()); DV=np.stack([sol(W*D[:,c]) for c in range(3)],1)
print('warp max mm',1000*np.abs(DV).max(),'after mm',1000*np.abs(((pp[k]-V[f]-DV[f])*nn[k]).sum(1)).mean())
np.savez('fit.npz',x=x,V=V,DV=DV,s=s,R=R,T=T,nI=nI,low=low,vi=vi,lm=np.array(ok)[m])

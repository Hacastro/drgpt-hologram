import numpy as np, cv2, json, trimesh
from scipy.spatial import cKDTree
from scipy.interpolate import RBFInterpolator
from gnm.shape import gnm_numpy
import scanio
g=gnm_numpy.GNM.from_remote(version=gnm_numpy.GNMMajorVersion.V4,variant=gnm_numpy.GNMVariant.HEAD)
z=np.load('fit.npz'); B=np.load('basis.npz'); T=np.asarray(g.triangles); TUV=np.asarray(g.triangle_uvs).astype(float); V0=np.asarray(g()).astype(float)
nI=int(z['nI']); xi=z['x'][:nI]; xe=np.zeros(B['E'].shape[0]); xe[z['low']]=z['x'][nI:]
Vid=V0+np.tensordot(xi,B['I'],1)+z['DV']; Vfit=Vid+np.tensordot(xe,B['E'],1)
idx=lambda n:np.asarray(g.vertex_group_indices(n)); ext=np.zeros(len(V0),bool); ext[idx('skin_exterior')]=True
S=2048; pos=np.zeros((S,S,3),np.float32); cov=np.zeros((S,S),np.uint8)
UV=np.zeros((len(V0),2)); 
for t,u in zip(T,TUV): UV[t]=u
ET=ext[T].all(1)
for t,u in zip(T[ET],TUV[ET]):
    p=np.stack([u[:,0]*S,(1-u[:,1])*S],1); x0,y0=np.floor(p.min(0)).astype(int)-1; x1,y1=np.ceil(p.max(0)).astype(int)+1
    if x1-x0>200: continue
    X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); d=(p[1,1]-p[2,1])*(p[0,0]-p[2,0])+(p[2,0]-p[1,0])*(p[0,1]-p[2,1])
    if abs(d)<1e-9: continue
    a=((p[1,1]-p[2,1])*(X+.5-p[2,0])+(p[2,0]-p[1,0])*(Y+.5-p[2,1]))/d; b=((p[2,1]-p[0,1])*(X+.5-p[2,0])+(p[0,0]-p[2,0])*(Y+.5-p[2,1]))/d; c=1-a-b
    m=(a>-.03)&(b>-.03)&(c>-.03)&(X>=0)&(Y>=0)&(X<S)&(Y<S); q=a[m][:,None]*Vfit[t[0]]+b[m][:,None]*Vfit[t[1]]+c[m][:,None]*Vfit[t[2]]
    pos[Y[m],X[m]]=q; cov[Y[m],X[m]]=1
P,uv,F=scanio.load(); PA=(z['s']*(z['R']@P.T)).T+z['T']; tex=cv2.imread('scan_tex.jpg').astype(np.float32)
keepF=PA[F].mean(1)[:,1]>.03
F=F[keepF]; m=trimesh.Trimesh(PA,F,process=False); pt,fi=trimesh.sample.sample_surface(m,4500000,seed=3); bc=trimesh.triangles.points_to_barycentric(m.triangles[fi],pt); su=(uv[F[fi]]*bc[:,:,None]).sum(1)
H,W=tex.shape[:2]; col=tex[np.clip((su[:,1]%1*H).astype(int),0,H-1),np.clip((su[:,0]%1*W).astype(int),0,W-1)]
tr=cKDTree(pt); ys,xs=np.where(cov); d,k=tr.query(pos[ys,xs],k=2,workers=2); scan=np.zeros((S,S,3),np.float32); scan[ys,xs]=col[k].mean(1); dist=np.full((S,S),9.,np.float32); dist[ys,xs]=d[:,0]
np.savez('bake_in.npz',pos=pos,cov=cov,scan=scan.astype(np.float32),dist=dist); cv2.imwrite('bk_scan.png',scan)
# photo through matching facial points
ph=cv2.imread('ph.png').astype(np.float32); L=np.array(json.load(open('ph.json')))[:,:2]; lm=z['lm']; vi=z['vi']; src=UV[vi]; ok=ext[vi]
_,u1=np.unique(vi[ok],return_index=True); A=src[ok][u1]; Bp=L[lm[ok][u1]]
rb=RBFInterpolator(A,Bp,kernel='thin_plate_spline',smoothing=2e-5); G=128; gx,gy=np.meshgrid((np.arange(G)+.5)/G,1-(np.arange(G)+.5)/G); mp=rb(np.stack([gx.ravel(),gy.ravel()],1)).reshape(G,G,2).astype(np.float32); mp=cv2.resize(mp,(S,S),interpolation=cv2.INTER_CUBIC)
warp=cv2.remap(ph,mp[...,0],mp[...,1],cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
hull=cv2.convexHull((np.stack([A[:,0],1-A[:,1]],1)*S).astype(np.int32)); mk=np.zeros((S,S),np.uint8); cv2.fillConvexPoly(mk,hull,255); np.savez('warp.npz',mk=mk); cv2.imwrite('bk_photo.png',np.where(mk[...,None]>0,warp,0)); cv2.imwrite('bk_photo_full.png',warp)
np.savez('verts.npz',Vid=Vid,Vfit=Vfit,UV=UV,ext=ext,PA=PA)

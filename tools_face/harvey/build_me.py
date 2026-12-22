"""Build harvey_talking_v3.glb: Harvey Castro's own likeness from his 3D scan and photo, fitted to Google's GNM Head (Apache 2.0)."""
import json, struct, numpy as np, cv2, trimesh
from gnm.shape import gnm_numpy, semantic_sampler
from scipy.spatial import cKDTree
import scanio
g=gnm_numpy.GNM.from_remote(version=gnm_numpy.GNMMajorVersion.V4,variant=gnm_numpy.GNMVariant.HEAD)
E=semantic_sampler.Expression; es=semantic_sampler.ExpressionSampler(); rng=np.random.default_rng(7)
T=np.asarray(g.triangles); TUV=np.asarray(g.triangle_uvs).astype(np.float32); V0=np.asarray(g()).astype(np.float32)
z=np.load('verts.npz'); Vid=z['Vid']; PA=z['PA']; ext=z['ext']; DV=np.load('fit.npz')['DV']
idx=lambda n:np.asarray(g.vertex_group_indices(n)); isin=lambda *n:np.isin(np.arange(len(V0)),np.concatenate([idx(k) for k in n]))
targets={}
for n,l in (('happy',E.HAPPY),('smile_wide',E.SMILE_WIDE),('surprise',E.SURPRISE),('wink_left',E.WINK_LEFT),('wink_right',E.WINK_RIGHT),('sad',E.CORNERS_DOWN),('pucker',E.PUCKER),('squint',E.SQUINT)):
    targets[n]=np.asarray(g(expression=es.sample_expression(l,num_samples=96,rng=rng).mean(0)))-V0
low=np.array([0. if 'eye' in str(n) else 1. for n in g.expression_names],np.float32)
targets['blink']=sum(np.asarray(g(expression=es.sample_expression(l,num_samples=96,rng=rng).mean(0)*(1-low)))-V0 for l in (E.WINK_LEFT,E.WINK_RIGHT))
for n,l in (('open',E.STRETCH_FACE),('round',E.FUNNELER),('wide',E.SMILE_WIDE)): targets[n]=np.asarray(g(expression=es.sample_expression(l,num_samples=96,rng=rng).mean(0)*low))-V0
names=list(targets)
V=Vid.copy()
# keep the lips together at rest: move the whole mouth as one piece, and close what gap is left
ul,ll=idx('upper_lip'),idx('lower_lip'); mc=V0[np.r_[ul,ll]].mean(0); ld=DV[np.r_[ul,ll]].mean(0)
dist=np.linalg.norm((V0-mc)/np.array([.036,.020,.030]),axis=1); mw=np.clip(1.6-dist,0,1)[:,None]; mw=mw*mw*(3-2*mw); V=V-DV*mw+ld*mw
from scipy.spatial import cKDTree as KD
cu_,cl_=np.array(ul),np.array(ll); q,kk=KD(V0[cl_]).query(V0[cu_]); pr=np.where(q<.0022)[0]; a_,b_=cu_[pr],cl_[kk[pr]]; gap=(V[a_]-V0[a_])-(V[b_]-V0[b_]); print('lip gap mm',gap.mean(0)*1000,len(pr))
side=np.where(V0[:,1]>V0[np.r_[a_,b_]][:,1].mean(),-.5,.5)[:,None]; V=V+side*gap.mean(0)*mw
eL,eR,cor=isin('left_eye'),isin('right_eye'),isin('eye_exteriors'); teeth=isin('teeth','gums'); tong=isin('tongue')
lips=isin('upper_lip','lower_lip'); lipd=DV[lips].mean(0)
sockd=None
for e,r in ((eL,'left_orbital_region'),(eR,'right_orbital_region')): V[e|(cor&e)]+=DV[idx(r)].mean(0)*.8
V[teeth|tong]+=lipd*.8+np.array([0,0,-.0015])
def nrm(v,f):
    n=np.zeros_like(v); c=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); [np.add.at(n,f[:,k],c) for k in range(3)]; return (n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)).astype(np.float32)
# scan split: hair above, clothes below
P,suv,F=scanio.load(); P=PA; tex=cv2.imread('scan_tex.jpg'); H,W=tex.shape[:2]; c=P[F].mean(1); cu=suv[F].mean(1); hsv=cv2.cvtColor(cv2.blur(tex,(5,5)),cv2.COLOR_BGR2HSV)[np.clip((cu[:,1]%1*H).astype(int),0,H-1),np.clip((cu[:,0]%1*W).astype(int),0,W-1)]
val=hsv[:,2]; sat=hsv[:,1]/255.
eyeY=V[eL|eR][:,1].mean(); chinY=V[idx('chin_region')][:,1].min(); print('eyeY',eyeY,'chinY',chinY,'scan y',P[:,1].min(),P[:,1].max())
fn=nrm(V,T); face=ext; tr=cKDTree(V[face]); d,k=tr.query(c); vn=np.where(face)[0][k]; out=((c-V[vn])*fn[vn]).sum(1)
hairF=(c[:,1]>eyeY+.035)&(val<125)&((c[:,1]>eyeY+.062)|(c[:,2]<.02))&(out>-.004)
skinc=(sat>.3)&(val>120)&(hsv[:,0]<25)
r2=np.hypot(c[:,0]-V[:,0].mean(),c[:,2]-0.0)
bodyF=(c[:,1]<chinY+.045)&~skinc&~((c[:,1]>chinY-.005)&(c[:,2]>.02))
def comp(mask,minf):
    ii=np.where(mask)[0]; m=trimesh.Trimesh(P,F[ii],process=False); q=np.round(P,5); _,inv=np.unique(q,axis=0,return_inverse=True); f=inv.ravel()[F[ii]]
    lab=trimesh.graph.connected_component_labels(trimesh.graph.face_adjacency(f),node_count=len(f)); cnt=np.bincount(lab); return ii[cnt[lab]>=minf]
hairF,bodyF=comp(hairF,60),comp(bodyF,250); print('hair',len(hairF),'body',len(bodyF))
# keep the skull under the hair shell
hs=trimesh.Trimesh(P,F[hairF],process=False); hp,hf=trimesh.sample.sample_surface(hs,60000,seed=2); ht=cKDTree(hp)
sk=np.where(ext&(V[:,1]>eyeY+.05))[0]; d,k=ht.query(V[sk]); sd=((hp[k]-V[sk])*fn[sk]).sum(1); push=np.where(d<.03,np.minimum(0,sd-.003),0); PU=np.zeros(len(V)); PU[sk]=push
import scipy.sparse as sp
e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(V),)*2).tocsr(); A=((A+A.T)>0).astype(float); A=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
for _ in range(12): PU=np.minimum(A@PU,PU*.6+.4*(A@PU))
w=np.clip((V[:,1]-(eyeY+.045))/.03,0,1); V=V+fn*(PU*w)[:,None]; print('skull push mm',PU.min()*1000)
# hidden shoulders: tuck in and cut below the collar
cut=chinY-.075; tc=V[T].mean(1); nx=V[idx('chin_region')][:,0].mean(); rad=np.hypot(tc[:,0]-nx,(tc[:,2]-.0)*.9); keepT=(tc[:,1]>cut)&~((tc[:,1]<chinY+.004)&((np.abs(tc[:,0]-nx)>.064)|((tc[:,1]<chinY-.035)&(tc[:,2]<-.055)))); 
nw=np.clip((chinY-.012-V[:,1])/.02,0,1)*ext; ax=np.array([nx,0,-.02]); V[:,0]-=(V[:,0]-ax[0])*.075*nw; V[:,2]-=(V[:,2]-ax[2])*.06*nw
# v2, Harvey's own corrections: larger eyes, thinner face, ears closer to the head
ss=lambda t:(lambda u:u*u*(3-2*u))(np.clip(t,0,1)); cx=nx
jawY=chinY+.035
def slim(Q):
    y=Q[:,1]; on=ss((y-(chinY-.035))/.035); k=.055+.075*(1-ss((y-jawY)/(eyeY-jawY)))
    Q=Q.copy(); Q[:,0]=cx+(Q[:,0]-cx)*(1-k*on); return Q
eyes_all=eL|eR; keep=V.copy(); V=slim(V); 
# v3, at Harvey's request: leaner cheeks, under-chin, neck, shoulders and jacket
def lean(Q):   # below the jaw: neck, collar and jacket share one smooth narrowing, so nothing separates
    Q=Q.copy(); y=Q[:,1]; on=ss((chinY+.012-y)/.04); k=(.075+.145*ss((chinY-.03-y)/.13))*on
    Q[:,0]=cx+(Q[:,0]-cx)*(1-k); zc=-.01; Q[:,2]=zc+(Q[:,2]-zc)*(1-k*.75); return Q
N1=nrm(V,T); chk=np.zeros(len(V))
for r_,a_ in (('left_cheek_region',1),('right_cheek_region',1),('left_parotid_region',1),('right_parotid_region',1),('left_infraorbital_region',.25),('right_infraorbital_region',.25)): chk[idx(r_)]=np.maximum(chk[idx(r_)],a_)
under=ext&(V[:,1]<chinY+.012)&(V[:,1]>chinY-.05)&(V[:,2]>-.01); chk[under]=np.maximum(chk[under],1.1); chk[isin('ears')]=0; chk[lips]=0
chk=chk*(1-.75*ss((V[:,1]-(eyeY-.05))/.03))
for _ in range(45): chk=A@chk
V=V-N1*(chk*.0042*ext)[:,None]; V=lean(V)
P=PA=np.where((PA[:,1]>eyeY)[:,None],slim(PA),lean(PA))
for e in (eL,eR):
    c0=keep[e&~cor].mean(0); c1=slim(c0[None])[0]; V[e]=c1+(keep[e]-c0)          # eyeballs keep their round shape
    d=np.linalg.norm((V-c1)*np.array([1,1.15,.8]),axis=1); q=(1-ss((d-.019)/.021))*(~eyes_all); q[isin('teeth','gums','tongue')]=0
    k=.125*q; V[:,0]+=(V[:,0]-c1[0])*k; V[:,1]+=(V[:,1]-c1[1])*k*np.where(V[:,1]<c1[1],-.55,1.1); V[:,2]+=(V[:,2]-c1[2])*k*.5; V[e]=c1+(V[e]-c1)*1.09
mc=V[lips].mean(0); d=np.linalg.norm((V-mc)*np.array([1,1.3,.6]),axis=1); q=1-ss((d-.026)/.02); V[:,0]+=(V[:,0]-mc[0])*.06*q
er=isin('ears')&ext
for sg in (-1,1):
    s_=er&((V[:,0]-cx)*sg>0); X=(V[:,0]-cx)*sg; root=np.percentile(X[s_],12); W_=np.zeros(len(V)); W_[s_]=1
    for _ in range(6): W_=np.maximum(W_*s_,A@W_)
    ex=np.maximum(0,X-root); V[:,0]-=sg*ex*.50*W_; V[:,2]-=ex*.18*W_; print('ear reach mm',sg,round(1000*ex[s_].max(),1),'->',round(500*ex[s_].max(),1))
NVfix=True
blob=bytearray(); views=[]; accs=[]
def view(b,t=None):
    while len(blob)%4: blob.append(0)
    o=len(blob); blob.extend(b); v={'buffer':0,'byteOffset':o,'byteLength':len(b)}; 
    if t: v['target']=t
    views.append(v); return len(views)-1
def acc(a,typ,ct,t=None,mm=False,norm=False):
    a=np.ascontiguousarray(a); x={'bufferView':view(a.tobytes(),t),'componentType':ct,'count':len(a),'type':typ}
    if mm: x['min']=a.min(0).tolist(); x['max']=a.max(0).tolist()
    accs.append(x); return len(accs)-1
def sparse(d):
    d=d.astype(np.float32); mv=np.where(np.abs(d).max(1)>1e-5)[0].astype(np.uint32); x={'componentType':5126,'count':len(d),'type':'VEC3','min':d.min(0).tolist(),'max':d.max(0).tolist()}
    if len(mv): iv=view(mv.tobytes()); vv=view(d[mv].tobytes()); x['sparse']={'count':len(mv),'indices':{'bufferView':iv,'componentType':5125},'values':{'bufferView':vv}}
    accs.append(x); return len(accs)-1
def img(a,q): return view(cv2.imencode('.jpg',a,[cv2.IMWRITE_JPEG_QUALITY,q])[1].tobytes())
skinpng=cv2.resize(cv2.imread('skin.png'),(1536,1536),interpolation=cv2.INTER_AREA); 
def um(ii): 
    m_=np.zeros((H,W),np.uint8)
    for q_ in suv[F[ii]]: cv2.fillPoly(m_,[np.round(q_%1.0000001*[W,H]).astype(np.int32)],1)
    return cv2.dilate(m_,np.ones((3,3)))
hm,bm=um(hairF),um(bodyF)*(1-um(hairF)); tl=tex.astype(np.float32); lu=tl.mean(2); lo_=cv2.GaussianBlur(lu,(0,0),14)
hh=np.clip(27+(lu-lo_)*.7,8,95); ds=np.clip((150-lu)/40,0,1)*bm; jk=np.clip(40+(lu-lo_)*.45,14,90)
tl=tl*(1-hm[...,None])+hh[...,None]*np.array([1.,.97,1.])*hm[...,None]; tl=tl*(1-ds[...,None])+(jk[...,None]*np.array([1.05,1.,1.]))*ds[...,None]; tex=tl.clip(0,255).astype(np.uint8)
stex=cv2.resize(tex,(1536,1536),interpolation=cv2.INTER_AREA)
images=[{'mimeType':'image/jpeg','bufferView':img(skinpng,90)},{'mimeType':'image/jpeg','bufferView':img(stex,84)}]
mats=[{'name':'skin','pbrMetallicRoughness':{'metallicFactor':0,'baseColorTexture':{'index':0}}},{'name':'scan','pbrMetallicRoughness':{'metallicFactor':0,'baseColorTexture':{'index':1}}},{'name':'plain','pbrMetallicRoughness':{'metallicFactor':0}}]
meshes=[]; nodes=[]; NV=nrm(V,T)
part=np.where(teeth,'teeth',np.where(tong,'tongue',np.where(cor,'cornea',np.where(eL,'eye_l',np.where(eR,'eye_r',np.where(ext,'skin','inner'))))))
tp=part[T[:,0]]; tp[(tp=='skin')&~ext[T].all(1)]='inner'
iris,pup=isin('irises'),isin('pupils'); scl=isin('scleras'); piv={}; gaze={}
for nme,m_ in (('eye_l',eL),('eye_r',eR)):
    q=V[m_&scl&~cor]; A_=np.c_[2*q,np.ones(len(q))]; sol,*_=np.linalg.lstsq(A_,(q**2).sum(1),rcond=None); piv[nme]=sol[:3]   # true eyeball centre
    dv=V[m_&pup&~cor].mean(0)-sol[:3]; gaze[nme]=[float(np.arctan2(dv[0],dv[2])),float(-np.arctan2(dv[1],np.hypot(dv[0],dv[2])))]; print(nme,sol[:3],'radius mm',1000*np.sqrt(sol[3]+(sol[:3]**2).sum()),'rest gaze deg',np.degrees(gaze[nme]))
sock=isin('mouth_sock')
for p in ('skin','inner','teeth','tongue','eye_l','eye_r'):
    ii=np.where((tp==p)&keepT)[0]
    if p=='skin':
        key=np.concatenate([T[ii].reshape(-1,1).astype(np.float64),np.round(TUV[ii].reshape(-1,2),5)],1); uq,inv=np.unique(key,axis=0,return_inverse=True); used=uq[:,0].astype(int); f=inv.reshape(-1,3); uvv=np.stack([uq[:,1],1-uq[:,2]],1).astype(np.float32)
    else: used,inv=np.unique(T[ii],return_inverse=True); f=inv.reshape(-1,3)
    pv=piv.get(p,np.zeros(3)); at={'POSITION':acc((V[used]-pv).astype(np.float32),'VEC3',5126,34962,True),'NORMAL':acc(NV[used],'VEC3',5126,34962)}
    if p=='skin': at['TEXCOORD_0']=acc(uvv,'VEC2',5126,34962)
    if p in('eye_l','eye_r','inner'):
        col=np.tile(np.array([.60,.56,.53],np.float32),(len(used),1))
        if p=='inner': col[:]=(.46,.24,.16); col[np.linalg.norm(V0[used]-V0[idx('nose_region')].mean(0),axis=1)<.032]=(.10,.035,.025); col[sock[used]]=(.10,.025,.025)
        else: col[iris[used]]=(.065,.026,.011); col[pup[used]]=(.004,.003,.003)
        at['COLOR_0']=acc(col,'VEC3',5126,34962)
    prim={'attributes':at,'indices':acc(f.astype(np.uint32).reshape(-1),'SCALAR',5125,34963),'material':0 if p=='skin' else 2,'targets':[{'POSITION':sparse(targets[n][used])} for n in names]}
    meshes.append({'name':p,'primitives':[prim],'weights':[0.]*len(names),'extras':{'targetNames':names}}); nodes.append({'name':p,'mesh':len(meshes)-1,'translation':np.asarray(pv,float).tolist(),**({'extras':{'rest':gaze[p]}} if p in gaze else {})})
for p,ii in (('hair',hairF),('body',bodyF)):
    q=np.round(P,5); _,inv=np.unique(q,axis=0,return_inverse=True); inv=inv.ravel(); fw=inv[F[ii]]; vv=np.zeros((inv.max()+1,3)); vv[inv]=P; nn=nrm(vv,fw); used,iv=np.unique(F[ii],return_inverse=True)
    pos=P[used].astype(np.float32); at={'POSITION':acc(pos,'VEC3',5126,34962,True),'NORMAL':acc(nn[inv[used]],'VEC3',5126,34962),'TEXCOORD_0':acc(suv[used].astype(np.float32),'VEC2',5126,34962)}
    meshes.append({'name':p,'primitives':[{'attributes':at,'indices':acc(iv.astype(np.uint32).reshape(-1),'SCALAR',5125,34963),'material':1}]}); nodes.append({'name':p,'mesh':len(meshes)-1})
nodes.append({'name':'harvey_talking','children':list(range(len(nodes)))})
while len(blob)%4: blob.append(0)
G={'asset':{'version':'2.0','generator':'DR GPT Hologram','copyright':'Likeness: Harvey Castro, MD. Fitted to GNM Head by Google, Apache License 2.0'},'scene':0,'scenes':[{'nodes':[len(nodes)-1]}],'nodes':nodes,'meshes':meshes,'materials':mats,'textures':[{'source':0},{'source':1}],'images':images,'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':len(blob)}]}
js=json.dumps(G,separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
open('harvey_talking_v3.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(blob))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(blob),0x004E4942)+bytes(blob)); print('bytes',28+len(js)+len(blob))

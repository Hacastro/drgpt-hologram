import json,struct,numpy as np,trimesh
def load(f='harvey_scan_bust.glb'):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); o=20+n+8
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; dt={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}[a['componentType']]; c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]
        st=v.get('byteStride') or c*np.dtype(dt).itemsize; s=o+v.get('byteOffset',0)+a.get('byteOffset',0)
        raw=np.frombuffer(b,np.uint8)[s:]; idx=np.arange(a['count'])[:,None]*st+np.arange(c*np.dtype(dt).itemsize)[None]
        x=raw[idx].copy().view(dt).reshape(-1,c); return (np.maximum(x/np.iinfo(dt).max,-1.) if a.get('normalized') else x)
    p=j['meshes'][0]['primitives'][0]; nd=j['nodes'][0]
    P=acc(p['attributes']['POSITION'])*nd['scale'][0]+np.array(nd['translation']); return P.astype(float),acc(p['attributes']['TEXCOORD_0']).astype(float),acc(p['indices']).reshape(-1,3).astype(int)
def mesh():
    P,uv,F=load(); return trimesh.Trimesh(P,F,process=False)
if __name__=='__main__': m=mesh(); print(m.bounds)

"""Run from repository root with numpy and matplotlib. STL units are arbitrary."""
import json, struct
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.collections import PolyCollection

cells = {c['id']:c for c in map(json.loads,open('evidence/births.ndjson'))}
runs = json.load(open('evidence/origin.json'))[1::2]
ink, mint, hot = '#09131b','#9beedd','#ff9061'

def shell(i):
    d = cells[i]['dna']
    n,m = 48,28
    v,u = np.meshgrid(np.arange(n)*2*np.pi/n,np.arange(1,m)*np.pi/m)
    r = np.sin(u)**.82*(.64+d['size'])*(
        1+.17*np.cos(8*v+u*5*d['sense'])+.06*np.cos(24*u))
    x = (1+d['speed'])*np.cos(u)
    y = r*np.cos(v)
    z = r*np.sin(v)+d['diet']*np.cos(u)**2
    pts = np.vstack(([[1+d['speed'],0,d['diet']]],np.c_[x.ravel(),y.ravel(),z.ravel()],
                     [[-1-d['speed'],0,d['diet']]]))
    faces = []
    for j in range(n):
        a,b = j+1,(j+1)%n+1
        faces.append([0,a,b])
        for k in range(m-2):
            faces.extend([[a,a+n,b],[b,a+n,b+n]])
            a,b = a+n,b+n
        faces.append([len(pts)-1,b,a])
    return pts[np.array(faces)]

def normals(t):
    n = np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
    assert np.all(np.linalg.norm(n,axis=1)>0)
    return n/np.linalg.norm(n,axis=1)[:,None]

fig = plt.figure(figsize=(14,6),facecolor=ink)
def label(x,y,s,size,color='white',font='Inter'):
    fig.text(x,y,s,fontsize=size,color=color,fontfamily=font)
label(.045,.89,'PROJECT GENESIS    /    DIGITAL MORPHOLOGY                                      WORLD   735',15,mint)
for k,i in enumerate([153,176]):
    t = shell(i)
    with open(f'plates/cell-{i}.stl','wb') as f:
        f.write(struct.pack('<80sI',b'GENESIS',len(t)))
        for normal,face in zip(normals(t),t):
            f.write(struct.pack('<12fH',*normal,*face.flatten(),0))
    ax = fig.add_axes([.5*k,.22,.5,.61],xlim=(-2,2),ylim=(-1.05,1.05),aspect='equal')
    ax.axis('off')
    t = t @ np.array([[.96,.28,0],[-.28,.96,0],[0,0,1]])
    t = t[t[:,:,2].mean(1).argsort()]
    n = normals(t)
    light = np.maximum(0,n@[-.45,.76,.46])
    rgb = np.outer(.09+.79*light+.32*(1-abs(n[:,2]))**3,
                   [1,.44,.21] if k else [.39,.94,.87])
    rgb += np.outer(np.maximum(0,n@[-.26,.43,.864])**21,[1,.93,.8])
    rgb = rgb.clip(0,1)
    ax.add_collection(PolyCollection(t[:,:,:2],facecolors=rgb,edgecolors=rgb,linewidths=.5))
    label(.05+.5*k,.17,['Parent   /   153','Offspring   /   176'][k],22,'white','Inter Display')
    label(.05+.5*k,.085,'DIET   %.4f     '%cells[i]['dna']['diet']+['GRAZER','HUNTER'][k],14,[mint,hot][k])
plt.close(fig)  # the pair portrait is now plates/mutation.png (ada/portraits.py)
fig,ax = plt.subplots(figsize=(14,4),facecolor=ink)
ax.set_facecolor(ink)
for j,r in enumerate(runs):
    ax.bar(j,r['kills'],color=hot if r['hunters'] else mint,width=.62)
    ax.text(j,r['kills']+5,str(r['kills']),ha='center',color='white',fontsize=12)
ax.set_xticks(range(16),[r['seed'] for r in runs],color=mint)
ax.set(xlim=(-.6,15.6),ylim=(0,164),yticks=[])
for spine in ax.spines.values(): spine.set_visible(False)
ax.tick_params(length=0)
ax.set_title('Successful hunts by world     /     Orange marks worlds with hunters at tick 10,000',loc='left',color='white',fontsize=16,pad=14)
fig.savefig('plates/hunts.png',dpi=120,bbox_inches='tight',pad_inches=.35)

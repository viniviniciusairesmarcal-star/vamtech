# foco exato: lente plano-convexa apoiada pelo lado curvo num anel de 11 mm; vidro da tela incluído
import numpy as np
def blur(path,f=35.,t=2.7,pup=3.,acom=0.,campo=(0,2.8,5.6),wl=(460,470,490),eye=24.):
    """path = face plana -> frente do vidro da tela (mm). acom = acomodação do olho em dioptrias. devolve borrão em pixels (0,175 mm) por campo"""
    n0=1.5168; R=(n0-1)*f; out=[]
    for h in campo:
        P=[]
        th=h/(f-1.0)
        for w in wl:
            n=1.5046+.0042/(w/1000)**2
            for a in np.linspace(-pup/2,pup/2,13):
                # raio sai da pupila (x=-eye) em direção ao ponto a 1/acom metros
                sl=np.tan(th)-a*acom/1000; y=a+0*th; d=np.array([1,sl]); d/=np.linalg.norm(d); p=np.array([-eye,a])
                xc=R; oc=p-np.array([xc,0]); b=oc@d; s=np.sqrt(b*b-(oc@oc-R*R)); p1=p+(-b-s)*d; N=(p1-np.array([xc,0]))/R
                def refr(d,N,r): c=-(d@N); return r*d+(r*c-np.sqrt(1-r*r*(1-c*c)))*N
                d1=refr(d,N,1/n); p2=p1+(t-p1[0])/d1[0]*d1; d2=refr(d1,np.array([-1.,0]),n); p3=p2+path/d2[0]*d2; g=refr(d2,np.array([-1.,0]),1/1.52); p4=p3+.7/g[0]*g; P.append(p4[1])
        out.append(np.std(P)*2/.175)
    return np.array(out)
def melhor(path,f=35.,pup=3.,amax=6.):         # o olho foca sozinho (0 a amax dioptrias) em cada ponto que olha
    r=[]
    for c in (0,2.8,5.6):
        A=np.linspace(0,amax,25); b=[blur(path,f,pup=pup,acom=a,campo=(c,))[0] for a in A]; k=int(np.argmin(b)); r.append((round(b[k],2),round(A[k],2)))
    return r
if __name__=="__main__":
    sag=lambda R,r:R-np.sqrt(R*R-r*r); R=.5168*35; z_plana=-1.4-sag(R,5.5)+2.7; print("face plana fica em zl%+.2f"%z_plana)
    atual=8.4-z_plana+(1500*35/1535-8.4)-1.6; print("projeto atual: face plana -> vidro %.2f mm"%atual, "borrao px/acomodacao centro, meio, borda",melhor(atual))
    print("jovem (6 D) e olho sem foco proprio (0 D), borrao em pixels:")
    for p in np.arange(28.5,34,.5): print(f"  {p:.1f}: jovem",[x[0] for x in melhor(p)],"foca a",[f"{1/x[1]:.1f} m" if x[1] else "inf" for x in melhor(p)]," sem acomodar",blur(p).round(2))
    print("lente fora do especificado (foco real) -> melhor distancia"); 
    for f in (33.25,34,35,36,36.75): ps=np.arange(27,36,.25); e=[max(b for b,_ in melhor(p,f)) +.02*abs(melhor(p,f)[2][1]-.5) for p in ps]; print(f"  f={f}: {ps[int(np.argmin(e))]:.2f} mm")

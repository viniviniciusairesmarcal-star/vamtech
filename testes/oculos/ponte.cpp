// roda o programa real do óculos em tempo real e troca mensagens com o app pelo teclado/tela (stdin/stdout)
#define PONTE
#include "sim.cpp"
#include <poll.h>
#include <unistd.h>
#include <chrono>
int main(){setvbuf(stdout,0,_IONBF,0);poseIMU();bool dorm=false;auto liga=[&]{reset(0);dorm=false;};liga();auto t0=std::chrono::steady_clock::now();uint64_t base=T_us;double vira=0;std::string acena;uint64_t tA=0;std::string buf,ult;
 auto zera=[&]{t0=std::chrono::steady_clock::now();base=T_us;};
 for(;;){pollfd p{0,POLLIN,0};if(poll(&p,1,2)>0){char c[4096];int n=read(0,c,4096);if(n<=0)return 0;buf.append(c,n);size_t k;while((k=buf.find('\n'))!=std::string::npos){std::string l=buf.substr(0,k);buf.erase(0,k+1);char o=l[0];std::string a=l.size()>2?l.substr(2):"";
   if(o=='W'&&!dorm){std::string m;for(size_t i=0;i+1<a.size();i+=2)m+=(char)std::stoi(a.substr(i,2),0,16);manda(m);}if(o=='C'&&!dorm)srv->onConnect(nullptr);if(o=='D'&&!dorm)srv->onDisconnect(nullptr);
   if(o=='B'){int q=a[0]-'0';if(dorm){liga();zera();puts("ACORDOU");}else{for(int b=0;b<7;b++){pinV[q]=b%2;loop();}pinV[q]=0;roda(.12);pinV[q]=1;}}
   if((o=='P'||o=='p')&&!dorm)pinV[a[0]-'0']=o=='p';if(o=='Y')vira=atof(a.c_str());if(o=='F')forca=atof(a.c_str());if(o=='I')pitch=atof(a.c_str());if(o=='K')acena=a;if(o=='T'&&!dorm){try{roda(atof(a.c_str()));}catch(Dorme){dorm=true;puts("DORMIU");}zera();}}}
  uint64_t alvo=base+std::chrono::duration_cast<std::chrono::microseconds>(std::chrono::steady_clock::now()-t0).count();
  try{while(!dorm&&T_us<alvo){uint64_t a=T_us;if(!acena.empty()){if(!tA)tA=T_us;double f=(T_us-tA)/1e6;if(f>1.8){acena.clear();tA=0;wP=pitch=0;}else{double v=110*sin(2*M_PI*f/.6);(acena=="S"?wP:wY)=v;}}if(acena!="N")wY=vira;loop();double d=(T_us-a)/1e6;yaw+=wY*d;pitch+=wP*d*M_PI/180;}}catch(Dorme){dorm=true;puts("DORMIU");}
  for(auto&s:saida)printf("N %s\n",s.c_str());saida.clear();
  std::string f=tela_.on?"1":"0";for(int y=0;y<32;y++)for(int x=0;x<64;x+=4){int v=0;for(int i=0;i<4;i++)v=v*2+tela_.px(x+i,y);f+="0123456789abcdef"[v];}if(f!=ult){ult=f;printf("F %s\n",f.c_str());}printf("");}}

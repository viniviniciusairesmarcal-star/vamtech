#include <random>
#include <cassert>
#include <functional>
#ifndef INO
#define INO "../../firmware/vamtech/vamtech.ino"
#endif
#include INO
uint64_t T_us=0; int64_t rtc_us=0,despertador=0; int sim_get(timeval*v,void*){int64_t u=rtc_us+(int64_t)T_us;v->tv_sec=u/1000000;v->tv_usec=u%1000000;return 0;} int sim_set(const timeval*v,void*){rtc_us=v->tv_sec*1000000ll-(int64_t)T_us;return 0;} int pinV[64]; TwoWire Wire; std::vector<std::string> saida; BLECharacteristic chRX,chTX; BLEServerCallbacks*srv; std::mt19937 rng(7);
// eventos do Bluetooth chegam em qualquer instante, no meio do que o programa estiver fazendo
std::function<void()> ev; uint64_t evT=0; void tique(uint64_t us){T_us+=us;if(ev&&T_us>=evT){auto f=ev;ev=nullptr;f();}}
double N(double s){return std::normal_distribution<double>(0,s)(rng);} double Un(double a,double b){return std::uniform_real_distribution<double>(a,b)(rng);}
// ---- tela SSD1306 emulada (bytes I2C reais)
struct Tela{uint8_t ram[8][128]={};int page=0,col=0;bool on=false;uint64_t bytes=0;int skip=0;void cmd(uint8_t c){if(skip){skip--;return;}if(c>=0xB0&&c<=0xB7)page=c&7;else if(c<0x10)col=(col&0xF0)|c;else if(c<0x20)col=(col&15)|((c&15)<<4);else if(c==0xAE)on=false;else if(c==0xAF)on=true;else if(c==0x81||c==0x20||c==0xD5||c==0xA8||c==0xD3||c==0x8D||c==0xDA||c==0xD9||c==0xDB)skip=1;}
 void tx(const std::vector<uint8_t>&b){bytes+=b.size();if(b.empty())return;if(b[0]==0x40)for(size_t i=1;i<b.size();i++){ram[page][col&127]=b[i];col++;}else for(size_t i=1;i<b.size();i++)cmd(b[i]);}
 bool px(int x,int y){return ram[y/8][x+32]>>(y%8)&1;} int acesos(){int n=0;for(int y=0;y<32;y++)for(int x=0;x<64;x++)n+=px(x,y);return n;}
 void mostra(const char*t){printf("  [%s]\n",t);for(int y=0;y<32;y+=2){printf("   ");for(int x=0;x<64;x++){bool a=px(x,y),b=px(x,y+1);printf("%s",a&&b?"█":a?"▀":b?"▄":" ");}puts("");}}} tela_;
// ---- BMI160 emulado: ruído, erro fixo e deriva; plaquinha inclinada dentro da haste
// mundo: wY gira em volta da vertical, wP em volta do eixo das orelhas (sim com a cabeça), forca = peso sentido em g (0 = queda livre)
bool temBMI=true; double yaw=0,wY=0,wP=0,pitch=0,forca=1,tremor=.004,lsb=16384,off[3],rw[3]; double R[3][3];
void poseIMU(){double a=Un(-.6,.6),b=Un(-.6,.6),c=Un(-3,3);double ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cc=cos(c),sc=sin(c);double M[3][3]={{cc*cb,cc*sb*sa-sc*ca,cc*sb*ca+sc*sa},{sc*cb,sc*sb*sa+cc*ca,sc*sb*ca-cc*sa},{-sb,cb*sa,cb*ca}};memcpy(R,M,sizeof R);for(int i=0;i<3;i++){off[i]=Un(-3,3);rw[i]=0;}}
int TwoWire::endTransmission(bool){tique((tx.size()+1)*9*1000000ull/hz+30);if(a==0x3C){tela_.tx(tx);return 0;}if(a==0x69&&temBMI){if(tx.size()==2&&tx[0]==0x41)lsb=tx[1]==3?16384:tx[1]==5?8192:tx[1]==8?4096:2048;return 0;}return 2;}
int TwoWire::requestFrom(int ad,int n){rx.clear();p=0;if(ad!=0x69||!temBMI)return 0;tique((n+1)*9*1000000ull/hz+30);uint8_t r=tx.empty()?0:tx[0];if(r==0){rx.push_back(0xD1);return n;}
 int16_t v[6];for(int i=0;i<3;i++){rw[i]+=N(.0004);double gz=cos(pitch)*R[2][i]+sin(pitch)*R[1][i];v[i]=lround(std::clamp((gz*wY+R[0][i]*wP+off[i]+rw[i]+N(.07))*16.4,-32767.,32767.));v[3+i]=lround(std::clamp((gz*forca+N(tremor))*lsb,-32767.,32767.));}
 for(int i=0;i<n;i++)rx.push_back(i<12?((uint8_t*)v)[i]:0);return n;}
double vbat=3.9; int digitalRead(int p){return pinV[p];} uint32_t analogReadMilliVolts(int){return lround(vbat*500+N(6));}
void reset(uint64_t t0){rtc_us+=(int64_t)T_us-(int64_t)t0;T_us=t0;lsb=16384;wP=pitch=0;forca=1;tremor=.004;cxIni=cxFim=0;perg=false;for(int&v:pinV)v=1;tela_=Tela();saida.clear();wY=0;ligado=false;seta=nav=falta=false;cab=cel=az=0;acesa=true;temIMU=false;nLinhas=0;tMsg=tQuadro=tBat=tVivo=tIMU=0;bias=grau=0;setup();}
void roda(double s){uint64_t f=T_us+(uint64_t)(s*1e6);while(T_us<f){uint64_t a=T_us;loop();double d=(T_us-a)/1e6;yaw+=wY*d;pitch+=wP*d*M_PI/180;}}
void manda(const std::string&m){chRX.v=String(m);chRX.cb->onWrite(&chRX);}
int ok=0,ko=0;void T(const char*n,bool c,const std::string&x=""){c?ok++:ko++;printf("%s %s%s%s\n",c?"OK   ":"FALHA",n,x.empty()?"":"  -> ",x.c_str());}
double dif(double a,double b){return remainder(a-b,360);}
#ifndef PONTE
int main(){setvbuf(stdout,0,_IONBF,0);poseIMU();reset(0);roda(.2);T("liga, acha o sensor e pede o app",temIMU&&tela_.on&&tela_.acesos()>60);tela_.mostra("ao ligar");
 srv->onConnect(nullptr);manda("T|VAMTECH|PRONTO");roda(.1);T("avisa a bateria depois da primeira mensagem",saida.size()&&saida[0][0]=='V',saida.empty()?"":saida[0]);
 manda("T|CONTA|=12");roda(.1);tela_.mostra("15% de 80");manda("A|315|495M|NO");roda(.1);tela_.mostra("GPS, seta para a esquerda");T("desenha a seta",tela_.acesos()>120);
 uint64_t b0=tela_.bytes,t0=T_us;uint32_t q=0;{uint32_t ult=tQuadro;uint64_t f=T_us+5000000;while(T_us<f){loop();if(tQuadro!=ult){q++;ult=tQuadro;}}}T("velocidade da tela",q/5.>12,std::to_string(q/5)+" quadros/s, barramento "+std::to_string((int)(100.*(tela_.bytes-b0)*9/4e5/((T_us-t0)/1e6)))+"% ocupado");
 // giro da cabeça
 manda("A|0|50M|N");roda(.05);wY=90;roda(1);wY=0;roda(.3);T("vira 90 graus p/ esquerda: seta vai p/ direita",fabs(dif(grau,90))<4,std::to_string(grau));tela_.mostra("depois de virar a cabeça");
 std::vector<double>e10,e60;for(int k=0;k<150;k++){poseIMU();reset(0);srv->onConnect(nullptr);manda("A|0|X|N");roda(.05);double g0=grau;yaw=0;for(int j=0;j<60;j++){double pico=j%3?Un(-190,190):0,dur=Un(.7,1.3);uint64_t i0=T_us;while(T_us<i0+dur*1e6){uint64_t z=T_us;wY=pico*sin(M_PI*std::min(1.,(T_us-i0)/(dur*1e6)));loop();yaw+=wY*(T_us-z)/1e6;}wY=0;double e=fabs(dif(grau,g0+yaw));if(j==9)e10.push_back(e);if(j==59)e60.push_back(e);}}
 auto P=[](std::vector<double>v,double p){std::sort(v.begin(),v.end());return v[(size_t)(p*(v.size()-1))];};char bf[200];snprintf(bf,200,"10 s: tipico %.1f, pior 5%% %.1f graus | 60 s: tipico %.1f, pior 5%% %.1f graus",P(e10,.5),P(e10,.95),P(e60,.5),P(e60,.95));T("seta presa no espaco, 150 oculos sorteados",P(e10,.95)<8,bf);
 // navegação: cabeça vira, bússola do celular treme e não acompanha
 {std::vector<double>ev_,ef;for(int k=0;k<25;k++){poseIMU();reset(0);srv->onConnect(nullptr);double corpo=Un(0,360),A=Un(0,360),lento=0;yaw=0;double cabeca=0;for(int j=0;j<60;j++){double pico=j%3==1?Un(-150,150):0;bool volta_=j%3==2;static double ang;if(j%3==1)ang=0;uint64_t i0=T_us;double y0=yaw;
   while(T_us<i0+1000000){uint64_t z=T_us;double f=(T_us-i0)/1e6;double w=0;if(j%3==1&&f<.5)w=pico*sin(M_PI*f/.5);if(volta_&&f<.5)w=-ang*M_PI*sin(M_PI*f/.5);wY=w;loop();yaw+=wY*(T_us-z)/1e6;static uint64_t u=0;if(T_us-u>300000||T_us<u){u=T_us;lento+=N(.6);manda("N|"+std::to_string((int)A)+"|"+std::to_string((int)remainder(corpo+lento+N(5),360))+"|300M|SIGA");}
    if(j>5){double e=fabs(dif(grau,A-(corpo-yaw)));ev_.push_back(e);if(fabs(yaw)>20)ef.push_back(e);}}if(j%3==1)ang=yaw-y0;}}
  char b3[160];snprintf(b3,160,"tipico %.1f, pior 5%% %.1f graus; de lado, tipico %.1f",P(ev_,.5),P(ev_,.95),P(ef,.5));T("seta do GPS segue a cabeca com bussola ruim",P(ef,.5)<15&&P(ev_,.95)<30,b3);}
 #include "novas.h"
 // botões com repique
 poseIMU();reset(0);srv->onConnect(nullptr);roda(.2);saida.clear();for(int k=0;k<300;k++){int p=k%2;for(int b=0;b<6;b++){pinV[p]=b%2;loop();}pinV[p]=0;roda(Un(.06,.3));for(int b=0;b<6;b++){pinV[p]=(b+1)%2;loop();}pinV[p]=1;roda(Un(.08,.3));}int L=0,D=0;for(auto&s:saida){L+=s=="B|L";D+=s=="B|R";}T("300 apertos com mau contato",L==150&&D==150,std::to_string(L)+" + "+std::to_string(D));
 manda("T|UMA RESPOSTA BEM COMPRIDA DA IA QUE NAO CABE NA TELA");roda(.4);int a1=tela_.acesos();uint8_t r1[128];memcpy(r1,tela_.ram[1],128);roda(1);T("texto longo rola",a1>0&&memcmp(r1,tela_.ram[1],128));
 roda(13);T("tela apaga sozinha",!tela_.on);manda("T|OI");roda(.1);T("e acende com mensagem",tela_.on);manda("C");roda(.1);T("comando de apagar",!tela_.on);
 {auto daqui=[](double seg,std::function<void()>f){evT=T_us+(uint64_t)(seg*1e6);ev=f;};int some=0,cai=0,N_=1500;poseIMU();reset(0);srv->onConnect(nullptr);roda(.1);
 for(int k=0;k<N_;k++){bool escuro=k%2;if(escuro){manda("C");roda(.05);}daqui(Un(.001,.06),[]{manda("T|OI|TUDO BEM");});roda(.2);some+=!tela_.on||tela_.acesos()<20;}
 for(int k=0;k<N_/2;k++){reset(0);srv->onConnect(nullptr);manda("T|OI");roda(.06);daqui(Un(.001,.12),[]{srv->onDisconnect(nullptr);});try{roda(1);}catch(Dorme){cai++;}}
 char b2[120];snprintf(b2,120,"%d de %d sumiram",some,N_);T("mensagem chega em instante qualquer e fica na tela",!some,b2);snprintf(b2,120,"%d de %d dormiram na hora",cai,N_/2);T("Bluetooth cai e o oculos continua acordado",!cai,b2);
 ev=nullptr;reset(0);srv->onConnect(nullptr);manda("T|ANTES");roda(.1);int a0=tela_.acesos();manda("lixo sem sentido");roda(.2);T("mensagem invalida nao apaga o que estava na tela",tela_.on&&tela_.acesos()==a0);}
 for(int k=0;k<20000;k++){std::string m;int n=rng()%260;for(int i=0;i<n;i++)m+="TAC|0-9.\xC2\xB0Zz\xFF "[rng()%14];if(k%3==0)m=std::string(k%2?"A|":"T|")+m;manda(m);loop();}T("20 mil mensagens estragadas sem travar",true);
 for(double v:{4.2,3.9,3.7,3.5,3.3}){vbat=v;printf("       bateria %.1f V -> %d%%\n",v,bateria());}
 vbat=3.9;srv->onDisconnect(nullptr);bool d=false;double t1=T_us/1e6;try{roda(400);}catch(Dorme){d=true;}snprintf(bf,200,"apos %.0f s",T_us/1e6-t1);T("dorme sem conexao",d&&!tela_.on,bf);
 temBMI=false;reset(0);roda(.1);T("funciona sem o sensor",!temIMU&&tela_.on);temBMI=true;reset(4294967295000ull-20000000ull);srv->onConnect(nullptr);bool c=true;try{for(int k=0;k<60;k++){manda("T|HORA");roda(1);c&=tela_.on;}}catch(Dorme){c=false;}T("contador de 49 dias vira sem defeito",c);
 printf("\n%d ok, %d falhas\n",ok,ko);}

#endif

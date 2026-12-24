 // ---------- funções do firmware 1.1: queda, sim e não com a cabeça, SOS no botão, relógio e lembretes sem o celular ----------
 {auto tem=[](const char*x){return std::count(saida.begin(),saida.end(),std::string(x));};
 auto novo_=[&](bool con=true){poseIMU();reset(0);if(con){srv->onConnect(nullptr);manda("T|OI");}roda(.3);saida.clear();};
 auto balanca=[&](char q,int meias,double pico,double dur,double suj=6){for(int i=0;i<meias;i++){uint64_t i0=T_us;while(T_us<i0+dur*1e6){double v=(i%2?-1:1)*pico*sin(M_PI*std::min(1.,(T_us-i0)/(dur*1e6)));wP=(q=='S'?v:v*.15)+N(suj);wY=(q=='N'?v:v*.15)+N(suj);uint64_t a=T_us;loop();pitch+=wP*(T_us-a)/1e6*M_PI/180;}}wP=wY=0;pitch=0;};
 auto cai=[&](double livre,double g){forca=.08;tremor=.03;roda(livre);forca=g;roda(.03);forca=1.6;roda(.05);forca=1;tremor=.02;wP=60;roda(.3);wP=-40;roda(.2);wP=0;pitch=(rng()%2?1:-1)*Un(.95,2.2);};
 int q=0;for(int k=0;k<100;k++){novo_();roda(5);cai(Un(.25,.55),Un(3.2,8));roda(5);q+=tem("Q|1")==1;}T("queda de verdade: pergunta se a pessoa está bem",q==100,std::to_string(q)+" de 100");tela_.mostra("depois da queda");
 roda(20);T("a pergunta espera 30 s",perg&&!tem("G|0"));roda(12);T("sem resposta, avisa o app",tem("G|0")==1);
 novo_();roda(5);cai(.4,5);roda(5);pinV[0]=0;roda(.1);pinV[0]=1;T("botão responde que está bem",tem("G|S")==1&&!tem("B|L"));
 int fa=0;for(int k=0;k<100;k++){novo_();roda(5);for(int j=0;j<12;j++){double t=Un(0,3);if(t<1){forca=.1;tremor=.05;roda(Un(.12,.35));forca=Un(2.5,5);roda(.04);forca=1;for(int i=0;i<6;i++){wP=Un(-90,90);wY=Un(-90,90);forca=Un(.6,1.7);roda(.3);}wP=wY=0;forca=1;pitch=Un(-.4,.4);}else if(t<2){forca=Un(2.8,6);roda(.02);forca=1;roda(5);}else{for(int i=0;i<20;i++){forca=1+.5*sin(i*1.3)+N(.1);wP=Un(-40,40);roda(.1);}wP=0;forca=1;pitch=Un(-.4,.4);}}fa+=tem("Q|1");}
 T("pulo, pancada na mesa e corrida não viram queda",fa<=3,std::to_string(fa)+" enganos em 1200 movimentos");
 for(char c:{'S','N'}){int ac=0,tr=0,n=300;for(int k=0;k<n;k++){novo_();manda("P|LIGO O SOS?");roda(Un(.3,1));balanca(c,4,Un(75,170),Un(.18,.34));roda(.3);ac+=tem(c=='S'?"G|S":"G|N");tr+=tem(c=='S'?"G|N":"G|S");}
  char b[90];snprintf(b,90,"%d de %d certos, %d trocados",ac,n,tr);T(c=='S'?"dois acenos = sim":"dois balanços = não",ac>=.95*n&&tr==0,b);}
 {int e=0,n=400;for(int k=0;k<n;k++){novo_();manda("P|LIGO O SOS?");double f=Un(1.6,2.3),A=Un(10,32),B=Un(8,28);uint64_t i0=T_us;while(T_us<i0+6500000ull){double z=(T_us-i0)/1e6;wP=A*sin(2*M_PI*f*z)+N(5);wY=B*sin(M_PI*f*z)+N(5);forca=1+.25*sin(2*M_PI*f*z);loop();}wP=wY=0;e+=tem("G|S")+tem("G|N");}
  char b[90];snprintf(b,90,"%d enganos em %d perguntas andando (%.0f min)",e,n,n*6.5/60);T("andar não responde por engano",e<=2,b);}
 {int e=0;for(int k=0;k<200;k++){novo_();manda("P|LIGO?");roda(.4);balanca(k%2?'S':'N',2,Un(75,150),Un(.25,.4));roda(1);e+=tem("G|S")+tem("G|N");}T("uma olhada só para baixo ou para o lado não responde",e==0,std::to_string(e)+" de 200");}
 novo_();balanca('S',6,120,.25);T("sem pergunta aberta, a cabeça não manda nada",saida.empty());
 novo_();manda("P|LIGO?");roda(8);T("pergunta fecha sozinha em 7 s",tem("G|0")==1);manda("P|LIGO?");roda(.2);manda("T|OUTRA COISA");roda(.1);balanca('S',4,120,.25);T("mensagem nova cancela a pergunta",!tem("G|S"));
 novo_();pinV[1]=0;roda(2);T("segurar pouco não chama o SOS",!tem("S|1"));roda(.8);T("segurar o direito 2,5 s chama o SOS",tem("S|1")==1);roda(3);pinV[1]=1;roda(.1);T("e chama uma vez só",tem("S|1")==1);
 novo_();const char*M[]={"H|1798070340","L|0","L|1798070460|REMEDIO","L|1798074000|REUNIAO","T|CINCO|SEGUIDAS"};for(auto m:M)manda(m);roda(.1);T("cinco mensagens de uma vez: nenhuma se perde",certo&&nLemb==2&&tela_.on&&linhas[0].c_str()==std::string("CINCO"));
 srv->onDisconnect(nullptr);roda(13);pinV[0]=0;roda(.1);pinV[0]=1;T("sem o celular, o botão mostra a hora",std::string(linhas[0].c_str())=="23:59"&&std::string(linhas[1].c_str())=="QUA 23/12",std::string(linhas[0].c_str())+" "+linhas[1].c_str());tela_.mostra("sozinho");
 roda(115);T("e toca o lembrete na hora",tela_.on&&std::string(linhas[1].c_str())=="REMEDIO",std::string(linhas[0].c_str())+" "+linhas[1].c_str());
 {bool d=false;despertador=0;try{roda(500);}catch(Dorme){d=true;}int64_t f=despertador/1000000;T("dorme com despertador para o próximo lembrete",d&&f>2500&&f<3600,std::to_string(f)+" s");rtc_us+=despertador;reset(T_us);roda(1);T("acorda e mostra o lembrete",std::string(linhas[1].c_str())=="REUNIAO"&&tela_.on,std::string(linhas[0].c_str())+" "+linhas[1].c_str());}
 nLemb=0;certo=false;despertador=0;}

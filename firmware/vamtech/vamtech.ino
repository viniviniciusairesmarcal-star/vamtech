// VAMTECH v1.2 - firmware do óculos. Placa: Seeed XIAO ESP32-C6 (Arduino-ESP32 3.x). Biblioteca: U8g2.
// O celular manda o que mostrar; o óculos avisa os botões. Protocolo: docs/protocolo.md
#include <Wire.h>
#include <U8g2lib.h>
#include <esp_sleep.h>
#include <sys/time.h>
#include <driver/rtc_io.h>
// #define SIMULADOR                // no Wokwi não há Bluetooth: as mensagens entram e saem pelo Monitor Serial
#ifndef SIMULADOR
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#endif

struct Botao { int pino; bool cru, est; uint32_t t; };       // botão: só vale depois de 20 ms sem tremer (mau contato)

// ---------- ligações (docs/ligacoes.md) ----------
// Não use a XIAO ESP32-C3 com bateria de 200 mAh: ela carrega a 380 mA. A C6 carrega a 100 mA.
const int PIN_L = D0, PIN_R = D1;  // GPIO0 e GPIO1: botões para GND (acordam do sono profundo)
const int PIN_BAT = D2;            // GPIO2: divisor 220k + 220k da bateria, com 100 nF para o GND
const uint8_t IMU = 0x69;          // BMI160 (0x68 se SA0 estiver em GND)

// Se a imagem sair de ponta-cabeça no teste de bancada, troque U8G2_R0 por U8G2_R2.
U8G2_SSD1306_64X32_1F_F_HW_I2C tela(U8G2_R0, U8X8_PIN_NONE, SCL, SDA);

#define SVC "7a6d0001-5641-4d54-8543-480000000001"
#define RX  "7a6d0002-5641-4d54-8543-480000000001"
#define TX  "7a6d0003-5641-4d54-8543-480000000001"
#ifndef SIMULADOR
BLECharacteristic *tx;
#endif
volatile bool ligado = false;
portMUX_TYPE trava = portMUX_INITIALIZER_UNLOCKED;
char caixa[6][260];                // mensagens recebidas, em fila: o app pode mandar várias seguidas
volatile uint8_t cxIni = 0, cxFim = 0;

String linhas[4]; int nLinhas = 0;
bool seta = false, acesa = true, temIMU = false;
float grau = 0, bias = 0;          // direção da seta em relação à cabeça; erro do giroscópio parado
bool nav = false, falta = false;   // nav: a seta aponta para um lugar do mundo; falta: ainda não avisei a bateria nesta conexão
float az = 0, cab = 0, cel = 0;    // rumo do destino, da cabeça e do celular (graus a partir do norte)
float volta(float a) { return a - 360 * roundf(a / 360); }
uint32_t tMsg = 0, tQuadro = 0, tBat = 0, tVivo = 0, tIMU = 0;
const int32_t APAGA = 12000, DORME = 180000;
// Já passou esse tempo? Com sinal: o Bluetooth pode mexer no relógio "de" no meio da conta, e aí a diferença fica negativa, não gigante.
bool passou(uint32_t de, int32_t ms) { return (int32_t)(millis() - de) > ms; }

void guarda(const char *v, size_t n) {                            // fila cheia: a mais nova toma o lugar da última
  portENTER_CRITICAL(&trava);
  uint8_t prox = (cxFim + 1) % 6; if (prox == cxIni) { prox = cxFim; cxFim = (cxFim + 5) % 6; }
  n = min(n, sizeof(caixa[0]) - 1); memcpy(caixa[cxFim], v, n); caixa[cxFim][n] = 0; cxFim = prox;
  portEXIT_CRITICAL(&trava);
}
#ifndef SIMULADOR
class Recebe : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) override {
    String v = c->getValue();
    guarda(v.c_str(), v.length());
  }
};
class Conexao : public BLEServerCallbacks {
  void onConnect(BLEServer *) override { ligado = true; tBat = millis(); falta = true; }
  void onDisconnect(BLEServer *) override { ligado = false; tVivo = millis(); BLEDevice::startAdvertising(); }
};
void avisa(const String &s) { if (ligado) { tx->setValue(s); tx->notify(); } }
#else
void avisa(const String &s) { Serial.println(s); }
#endif

// ---------- IMU: mantém a seta "presa no espaço" entre um aviso e outro do celular ----------
void imuW(uint8_t r, uint8_t v) { Wire.beginTransmission(IMU); Wire.write(r); Wire.write(v); Wire.endTransmission(); }
bool imuR(uint8_t r, uint8_t *b, int n) {
  Wire.beginTransmission(IMU); Wire.write(r);
  if (Wire.endTransmission(false) || Wire.requestFrom((int)IMU, n) != n) return false;
  for (int i = 0; i < n; i++) b[i] = Wire.read();
  return true;
}
float gir[3], ace[3], peso_ = 1;                                  // giro (graus/s), aceleração (em g) e o tamanho dela
bool leIMU() {
  uint8_t b[12]; if (!imuR(0x0C, b, 12)) return false;
  float g = 0;
  for (int i = 0; i < 6; i++) { float v = (int16_t)(b[2 * i] | b[2 * i + 1] << 8); if (i < 3) gir[i] = v / 16.4f; else { ace[i - 3] = v / 4096; g += ace[i - 3] * ace[i - 3]; } }
  peso_ = sqrtf(g); return true;                                  // escalas: ±2000 graus/s e ±8 g
}
// giro em torno da vertical (graus/s, + = virar para a esquerda). Usa a gravidade, então a posição da plaquinha não importa.
bool giroVertical(float &w) {
  if (!leIMU() || peso_ < .25f) return false;
  w = (gir[0] * ace[0] + gir[1] * ace[1] + gir[2] * ace[2]) / peso_; return true;
}
void iniciaIMU() {
  uint8_t id = 0; if (!imuR(0x00, &id, 1) || id != 0xD1) return;
  imuW(0x7E, 0x11); delay(5); imuW(0x7E, 0x15); delay(90); imuW(0x41, 0x08); delay(2);   // 0x08: até 8 g, para enxergar o tranco de uma queda
  float s = 0, w; int n = 0;
  for (int i = 0; i < 60; i++) { if (giroVertical(w)) { s += w; n++; } delay(5); }
  if (n > 40) { bias = s / n; temIMU = fabsf(bias) < 6; }         // deixe o óculos parado ao ligar
}

// ---------- tela ----------
void acende(bool on) { if (on != acesa) { acesa = on; tela.setPowerSave(!on); } }
void desenhaSeta(float a) {
  static const int8_t P[7][2] = {{0,-13},{9,-2},{3,-2},{3,12},{-3,12},{-3,-2},{-9,-2}};
  float s = sinf(a * DEG_TO_RAD), c = cosf(a * DEG_TO_RAD); int x[7], y[7];
  for (int i = 0; i < 7; i++) { x[i] = 13 + lroundf(P[i][0] * c - P[i][1] * s); y[i] = 16 + lroundf(P[i][0] * s + P[i][1] * c); }
  tela.drawTriangle(x[0], y[0], x[1], y[1], x[6], y[6]);
  tela.drawTriangle(x[2], y[2], x[3], y[3], x[4], y[4]);
  tela.drawTriangle(x[2], y[2], x[4], y[4], x[5], y[5]);
}
bool perg = false;                                                 // há uma pergunta aberta na tela
// ---------- holograma: objeto 3D de linhas que o celular manda uma vez; aqui ele gira e fica parado no ar quando a cabeça vira ----------
int8_t hv[93][3]; uint8_t hl[200][2]; int nHv = 0, nHl = 0, nHc = 0; bool holo = false, foto = false, balanca = false; float zoom_ = 47.25f;
uint8_t img[256]; float vira = 0; uint32_t tHolo = 0; const int32_t HOLO = 60000;       // vira: quanto a imagem anda para o lado, em pontos
int valor(char c) { return c < '|' ? c - 33 : c - 34; }                                   // mesmos 93 sinais de app/vamia/holograma.js
void risco(float ax, float ay, float bx, float by) {
  int32_t x = ax * 65536, y = ay * 65536, dx = bx * 65536 - x, dy = by * 65536 - y, n = max(abs(dx), abs(dy)) / 65536 + 1; dx /= n; dy /= n; x += 32768; y += 32768;
  for (int i = 0; i <= n; i++, x += dx, y += dy) { int u = x >> 16, v = y >> 16; if (u >= 0 && u < 64 && v >= 0 && v < 32) tela.drawPixel(u, v); }
}
void desenhaHolo() {
  static float px[93], py[93]; float t = (millis() - tHolo) / 1000.f, a = balanca ? sinf(t * 1.4f) * .55f : t * .8f, c = cosf(a), s = sinf(a);
  int nv = min(nHv, nHc / 3);
  for (int i = 0; i < nv; i++) {
    float X = hv[i][0] * c + hv[i][2] * s, Z = -hv[i][0] * s + hv[i][2] * c, Y = hv[i][1] * .956f - Z * .292f, W = Z * .956f + hv[i][1] * .292f, k = zoom_ / (150 - W);
    px[i] = 32 + vira + X * k; py[i] = 15.5f - Y * k;
  }
  for (int i = 0; i < nHl; i++) if (hl[i][0] < nv && hl[i][1] < nv) risco(px[hl[i][0]], py[hl[i][0]], px[hl[i][1]], py[hl[i][1]]);
}
void poePontos(const char *p) { for (; *p && *p != '|' && nHc < 279; p++, nHc++) hv[nHc / 3][nHc % 3] = constrain(valor(*p) - 46, -46, 46); nHv = nHc / 3; }
void recebeHolo(const char *m) {                                  // M|modo|nome|pontos|   depois   m|pontos|linhas
  const char *a = strchr(m + 2, '|'); if (!a) return;
  if (m[0] == 'M') {
    const char *b = strchr(a + 1, '|'); if (!b) return;
    nHc = nHv = nHl = 0; seta = nav = perg = foto = false; holo = true; balanca = m[2] == 'B' || m[2] == 'b'; zoom_ = m[2] >= 'a' ? 94.5f : 47.25f; vira = 0; tHolo = tMsg = millis();
    nLinhas = 1; linhas[0] = String(a + 1).substring(0, b - a - 1); poePontos(b + 1); acende(true); return;
  }
  if (!holo || foto) return;
  poePontos(m + 2);
  for (a++; a[0] && a[1] && nHl < 200; a += 2, nHl++) { hl[nHl][0] = valor(a[0]); hl[nHl][1] = valor(a[1]); }
}
void recebeFoto(const char *m) {                                  // I|0|base64  e  I|1|base64: metade de cima e metade de baixo
  int o = m[2] == '1' ? 128 : 0, n = 0, bits = 0; uint32_t v = 0; if (m[3] != '|') return;
  if (!o) { memset(img, 0, sizeof img); seta = nav = perg = false; holo = foto = true; nLinhas = 0; vira = 0; tHolo = tMsg = millis(); } else if (!foto) return;
  for (const char *p = m + 4; *p && n < 128; p++) {
    char c = *p; int d = c >= 'A' && c <= 'Z' ? c - 'A' : c >= 'a' && c <= 'z' ? c - 71 : c >= '0' && c <= '9' ? c + 4 : c == '+' ? 62 : c == '/' ? 63 : -1; if (d < 0) break;
    v = v << 6 | d; bits += 6; if (bits >= 8) { bits -= 8; img[o + n++] = v >> bits; }
  }
  acende(true);
}
void desenha() {
  if (holo && (foto || nHl)) {
    tela.clearBuffer(); if (!foto) desenhaHolo(); else { int d = lroundf(vira); for (int y = 0; y < 32; y++) for (int x = 0; x < 64; x++) if (img[y * 8 + x / 8] >> (x & 7) & 1 && x + d >= 0 && x + d < 64) tela.drawPixel(x + d, y); }
    tela.sendBuffer(); return;
  }
  tela.clearBuffer(); tela.setFont(u8g2_font_5x7_tf); tela.setFontPosTop();
  int x0 = seta ? 28 : 0, w = 64 - x0, top = (32 - nLinhas * 8) / 2;
  tela.setClipWindow(x0, 0, 63, 31);
  for (int i = 0; i < nLinhas; i++) {
    int tw = tela.getUTF8Width(linhas[i].c_str()), y = top + i * 8;
    if (tw <= w) tela.drawUTF8(x0 + (w - tw) / 2, y, linhas[i].c_str());
    else { int p = ((millis() - tMsg) / 45) % (tw + 14); tela.drawUTF8(x0 + 2 - p, y, linhas[i].c_str()); tela.drawUTF8(x0 + 2 - p + tw + 14, y, linhas[i].c_str()); }
  }
  tela.setMaxClipWindow();
  if (seta) desenhaSeta(grau);
  tela.sendBuffer();
}
// Rumo da cabeça: o sensor do óculos segue a cabeça na hora; a bússola do celular só puxa devagar (20 s), porque treme e não sabe para onde você olha.
void rumo(float celular) { cel = celular; if (!nav || !temIMU) cab = cel; nav = true; grau = az - cab; }
// ---------- sozinho, sem o celular: relógio e lembretes ----------
struct Lembrete { int64_t q; char t[40]; };
RTC_DATA_ATTR Lembrete lemb[8]; RTC_DATA_ATTR int nLemb = 0; RTC_DATA_ATTR bool certo = false;    // sobrevivem ao sono profundo
int64_t agora() { timeval v; gettimeofday(&v, nullptr); return v.tv_sec; }                         // hora local, acertada pelo app
String relogio() {
  static const char *D[] = {"QUI", "SEX", "SAB", "DOM", "SEG", "TER", "QUA"}; time_t s = agora(); struct tm x; gmtime_r(&s, &x); char b[24];
  snprintf(b, sizeof b, "%02d:%02d|%s %02d/%02d", x.tm_hour, x.tm_min, D[(s / 86400) % 7], x.tm_mday, x.tm_mon + 1); return b;
}
// ---------- pergunta na tela: responde com a cabeça (2 acenos = sim, 2 balanços = não) ou com os botões ----------
uint32_t tPerg = 0; const int32_t RESPONDE = 7000;
void responde(char r) { if (!perg) return; perg = false; avisa(String("G|") + r); }
void acerta(const char *p) { timeval v = {(time_t)atoll(p), 0}; if (v.tv_sec > 1600000000) { settimeofday(&v, nullptr); certo = true; } }
void lembra(const char *p) {                                      // L|0 limpa a lista;  L|instante|texto acrescenta
  int64_t q = atoll(p); const char *t = strchr(p, '|'); if (!q) { nLemb = 0; return; }
  if (nLemb < 8) { lemb[nLemb].q = q; strlcpy(lemb[nLemb].t, t ? t + 1 : "LEMBRETE", sizeof lemb[0].t); nLemb++; }
}
void mostra(const char *m) {                                      // T|l1|l2..  P|pergunta..  A|graus|l1|l2..  N|destino|celular|l1|l2..  C  H|hora  L|lembrete  M|holograma  I|desenho
  if (m[0] == 'H' && m[1] == '|') { acerta(m + 2); return; }
  if (m[0] == 'L' && m[1] == '|') { lembra(m + 2); return; }
  if (strchr("Mm", m[0]) && m[0] && m[1] == '|') { recebeHolo(m); return; }
  if (m[0] == 'I' && m[1] == '|') { recebeFoto(m); return; }
  char b[260]; strlcpy(b, m, sizeof b);
  if (b[0] == 'P' && b[1] == '|') { perg = true; tPerg = millis(); b[0] = 'T'; } else if (strchr("TANC", b[0])) perg = false;
  if (b[0] == 'C' && !b[1]) { seta = nav = holo = false; acende(false); return; }
  if (!strchr("TAN", b[0]) || b[1] != '|') return;
  nLinhas = 0; tMsg = millis(); holo = false;
  seta = b[0] != 'T'; int num = b[0] == 'N' ? 2 : seta; if (b[0] == 'A') nav = false;
  char *sv, *p = strtok_r(b + 2, "|", &sv);
  while (p) { if (num) { float v = atof(p); if (!(fabsf(v) <= 720)) v = 0; if (b[0] == 'A') grau = v; else if (num == 2) az = v; else rumo(v); num--; } else if (nLinhas < 4) linhas[nLinhas++] = p; p = strtok_r(nullptr, "|", &sv); }
  acende(true); desenha();
}

// ---------- botões, bateria, energia ----------
bool apertou(Botao &b) {
  bool a = digitalRead(b.pino) == LOW;
  if (a != b.cru) { b.cru = a; b.t = millis(); }
  if (a == b.est || millis() - b.t < 20) return false;
  b.est = a; return a;
}
int bateria() {
#ifdef SIMULADOR
  return map(analogRead(PIN_BAT), 0, 4095, 0, 100);              // o chip virtual não tem calibração de fábrica
#else
  uint32_t mv = 0; for (int i = 0; i < 16; i++) mv += analogReadMilliVolts(PIN_BAT);
  return constrain(map(mv / 8, 3400, 4150, 0, 100), 0, 100);      // /16 leituras x2 do divisor
#endif
}
void dorme() {
  acende(false); if (temIMU) { imuW(0x7E, 0x14); imuW(0x7E, 0x10); }
  for (int p : {PIN_L, PIN_R}) { rtc_gpio_pullup_en((gpio_num_t)p); rtc_gpio_pulldown_dis((gpio_num_t)p); }
  esp_sleep_pd_config(ESP_PD_DOMAIN_RTC_PERIPH, ESP_PD_OPTION_ON);   // mantém os pull-ups dormindo
  esp_sleep_enable_ext1_wakeup_io((1ULL << PIN_L) | (1ULL << PIN_R), ESP_EXT1_WAKEUP_ANY_LOW);
  if (certo && nLemb) { int64_t q = lemb[0].q; for (int i = 1; i < nLemb; i++) q = min(q, lemb[i].q); esp_sleep_enable_timer_wakeup((uint64_t)max((int64_t)1, q - agora()) * 1000000ULL); }
  while (digitalRead(PIN_L) == LOW || digitalRead(PIN_R) == LOW) delay(10);
  esp_deep_sleep_start();
}

// ---------- queda: fica leve, leva um tranco, termina deitado e para de se mexer. Pulo e tropeço terminam em pé. ----------
void vigiaQueda() {
  static uint32_t leve = 0, solto = 0, bateu = 0; static bool caindo = false, mexeu = false; static float antes[3]; uint32_t t = millis();
  if (!caindo && !solto && !bateu && fabsf(peso_ - 1) < .3f) for (int i = 0; i < 3; i++) antes[i] += (ace[i] - antes[i]) * .008f;   // para que lado é o chão, em média de 1 s
  if (peso_ < .55f) { if (!caindo) { caindo = true; leve = t; } if (t - leve >= 90) solto = t; } else caindo = false;
  if (solto && t - solto > 900) solto = 0;
  if (solto && peso_ > 2.8f) { bateu = t; solto = 0; mexeu = false; }
  if (!bateu) return;
  uint32_t d = t - bateu; if (d < 1500) return;                    // espera o corpo parar de quicar
  float g = fabsf(gir[0]) + fabsf(gir[1]) + fabsf(gir[2]); if (fabsf(peso_ - 1) > .3f || g > 90) mexeu = true;
  if (mexeu) { bateu = 0; return; }                                // levantou ou só deixou cair
  if (d > 4000) {
    float c = 0, n = 0; for (int i = 0; i < 3; i++) { c += antes[i] * ace[i]; n += antes[i] * antes[i]; } bateu = 0;
    if (c > .7f * sqrtf(n) * peso_) return;                         // a cabeça continua de pé (menos de 45 graus)
    mostra("P|VOCE CAIU?|ESTA BEM?"); tPerg = t + 23000; avisa("Q|1"); }    // 30 s para responder
}
// ---------- cabeça: conta idas e voltas fortes, só enquanto há uma pergunta aberta ----------
void vigiaCabeca(float w) {
  static float eixo[3]; static int nS = 0, nN = 0, sS = 0, sN = 0; static uint32_t tS = 0, tN = 0; uint32_t t = millis();
  if (!perg) { nS = nN = sS = sN = 0; return; }
  float h[3], m = 0; for (int i = 0; i < 3; i++) { h[i] = gir[i] - w * ace[i] / peso_; m += h[i] * h[i]; } m = sqrtf(m);
  if (nS && t - tS > 900) nS = sS = 0; if (nN && t - tN > 900) nN = sN = 0;
  if (m > 45 && m > 1.5f * fabsf(w)) {                              // para cima e para baixo
    if (!nS) for (int i = 0; i < 3; i++) eixo[i] = h[i] / m;
    int s = h[0] * eixo[0] + h[1] * eixo[1] + h[2] * eixo[2] > 0 ? 1 : -1; if (s != sS) { sS = s; nS++; } tS = t;
  }
  if (fabsf(w) > 55 && fabsf(w) > 1.5f * m) { int s = w > 0 ? 1 : -1; if (s != sN) { sN = s; nN++; } tN = t; }
  if (nS >= 4) { nS = 0; responde('S'); } else if (nN >= 4) { nN = 0; responde('N'); }
}

void setup() {
  setCpuFrequencyMhz(80);
  pinMode(PIN_L, INPUT_PULLUP); pinMode(PIN_R, INPUT_PULLUP);
  Wire.begin(SDA, SCL); tela.setBusClock(200000);   // 200 kHz: folga para os fios compridos da haste
  tela.begin(); tela.setContrast(255);
  mostra("T|VAMTECH|LIGANDO"); iniciaIMU();
#ifdef SIMULADOR
  Serial.begin(115200); ligado = true; Serial.println("Digite, por exemplo: T|OLA   ou   A|90|50M|L   ou   P|CONFIRMA?   ou   C");
#else
  BLEDevice::init("VAMTECH"); BLEDevice::setMTU(185);
  BLEServer *s = BLEDevice::createServer(); s->setCallbacks(new Conexao());
  BLEService *v = s->createService(SVC);
  tx = v->createCharacteristic(TX, BLECharacteristic::PROPERTY_NOTIFY);
  v->createCharacteristic(RX, BLECharacteristic::PROPERTY_WRITE)->setCallbacks(new Recebe());
  v->start(); BLEAdvertising *a = BLEDevice::getAdvertising(); a->addServiceUUID(SVC); a->setScanResponse(true); BLEDevice::startAdvertising();
#endif
  mostra(temIMU ? "T|ABRA O APP" : "T|ABRA O APP|SEM IMU"); tVivo = millis();
}

void loop() {
  static Botao L = {PIN_L, false, false, 0}, R = {PIN_R, false, false, 0}; uint32_t t = millis();
#ifdef SIMULADOR
  if (Serial.available()) { String l = Serial.readStringUntil('\n'); l.trim(); guarda(l.c_str(), l.length()); }
#endif
  while (cxIni != cxFim) { char m[260]; portENTER_CRITICAL(&trava); strlcpy(m, caixa[cxIni], sizeof m); cxIni = (cxIni + 1) % 6; portEXIT_CRITICAL(&trava); mostra(m);
    if (falta) { falta = false; tBat = 0; }                          // só agora o app já está escutando
  }
  static uint32_t tR = 0; static bool sos = false;
  auto sozinho = [&]() { mostra(certo ? ("T|" + relogio() + "|SEM CELULAR").c_str() : "T|ABRA O APP"); };
  if (apertou(L)) { tVivo = t; if (perg) responde('S'); else if (ligado) avisa("B|L"); else sozinho(); }
  if (apertou(R)) { tVivo = tR = t; sos = false; if (perg) responde('N'); else if (ligado) avisa("B|R"); else sozinho(); }
  if (R.est && tR && !sos && t - tR > 2500) { sos = true; tR = 0; mostra("T|SOS|PEDIDO"); avisa("S|1"); }           // segurar o direito 2,5 s: pânico
  if (perg && (int32_t)(t - tPerg) > RESPONDE) responde('0');       // ninguém respondeu
  if (!ligado && certo && nLemb) for (int i = 0; i < nLemb; i++) if (lemb[i].q <= agora()) {                       // com o app ligado, quem avisa é ele
    mostra((String("T|") + relogio().substring(0, 5) + "|" + lemb[i].t).c_str()); tVivo = t; tMsg = t + 48000; lemb[i] = lemb[--nLemb]; break;   // fica 1 min na tela
  }
  if (temIMU && passou(tIMU, 9)) {
    static uint32_t us = 0; static float ant = 0; float w;
    uint32_t agora = micros(); float dt = (agora - us) / 1e6f; us = agora; tIMU = millis();
    bool leu = giroVertical(w); vigiaQueda();
    if (leu) {
      w -= bias; vigiaCabeca(w); if (fabsf(w) < .4f) w = 0;
      if (dt < .2f) {
        float d = (w + ant) / 2 * dt; vira = constrain(vira + d * 3.5f, -24.f, 24.f); vira -= vira * dt / 1.5f; grau = fmodf(grau + d + 720, 360);
        if (nav) { cab = volta(cab - d); cab += volta(cel - cab) * dt / 20; grau = az - cab; }
      }                                                              // média das duas leituras: erra menos em giro rápido
      ant = w;
    }
  }
  if (acesa && passou(tQuadro, 50)) { tQuadro = millis(); desenha(); }
  if (acesa && !seta && passou(tMsg, holo ? HOLO : APAGA)) { holo = false; acende(false); }          // economia: apaga sozinha
  if (ligado && (!tBat || passou(tBat, 60000))) { tBat = millis(); avisa("V|" + String(bateria())); }
  if (!ligado && passou(tVivo, DORME)) dorme();
  delay(acesa ? 4 : 15);
}

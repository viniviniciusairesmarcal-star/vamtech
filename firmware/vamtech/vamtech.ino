// VAMTECH v1 - firmware do óculos. Placa: Seeed XIAO ESP32-C6 (Arduino-ESP32 3.x). Biblioteca: U8g2.
// O celular manda o que mostrar; o óculos avisa os botões. Protocolo: docs/protocolo.md
#include <Wire.h>
#include <U8g2lib.h>
#include <esp_sleep.h>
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
volatile bool ligado = false, novo = false;
portMUX_TYPE trava = portMUX_INITIALIZER_UNLOCKED;
char caixa[260];                   // última mensagem recebida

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

#ifndef SIMULADOR
class Recebe : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) override {
    String v = c->getValue();
    portENTER_CRITICAL(&trava);
    size_t n = min((size_t)v.length(), sizeof(caixa) - 1);
    memcpy(caixa, v.c_str(), n); caixa[n] = 0; novo = true;
    portEXIT_CRITICAL(&trava);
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
// giro em torno da vertical (graus/s, + = virar para a esquerda). Usa a gravidade, então a posição da plaquinha não importa.
bool giroVertical(float &w) {
  uint8_t b[12]; if (!imuR(0x0C, b, 12)) return false;
  float v[6], g = 0; for (int i = 0; i < 6; i++) v[i] = (int16_t)(b[2 * i] | b[2 * i + 1] << 8);
  for (int i = 3; i < 6; i++) g += v[i] * v[i];
  g = sqrtf(g); if (g < 1000) return false;
  w = (v[0] * v[3] + v[1] * v[4] + v[2] * v[5]) / g / 16.4f;     // escala padrão ±2000 °/s
  return true;
}
void iniciaIMU() {
  uint8_t id = 0; if (!imuR(0x00, &id, 1) || id != 0xD1) return;
  imuW(0x7E, 0x11); delay(5); imuW(0x7E, 0x15); delay(90);
  float s = 0, w; int n = 0;
  for (int i = 0; i < 60; i++) { if (giroVertical(w)) { s += w; n++; } delay(5); }
  if (n > 40) { bias = s / n; temIMU = fabsf(bias) < 6; }         // deixe o óculos parado ao ligar
}

// ---------- tela ----------
void desenhaSeta(float a) {
  static const int8_t P[7][2] = {{0,-13},{9,-2},{3,-2},{3,12},{-3,12},{-3,-2},{-9,-2}};
  float s = sinf(a * DEG_TO_RAD), c = cosf(a * DEG_TO_RAD); int x[7], y[7];
  for (int i = 0; i < 7; i++) { x[i] = 13 + lroundf(P[i][0] * c - P[i][1] * s); y[i] = 16 + lroundf(P[i][0] * s + P[i][1] * c); }
  tela.drawTriangle(x[0], y[0], x[1], y[1], x[6], y[6]);
  tela.drawTriangle(x[2], y[2], x[3], y[3], x[4], y[4]);
  tela.drawTriangle(x[2], y[2], x[4], y[4], x[5], y[5]);
}
void desenha() {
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
void acende(bool on) { if (on != acesa) { acesa = on; tela.setPowerSave(!on); } }
// Rumo da cabeça: o sensor do óculos segue a cabeça na hora; a bússola do celular só puxa devagar (20 s), porque treme e não sabe para onde você olha.
void rumo(float celular) { cel = celular; if (!nav || !temIMU) cab = cel; nav = true; grau = az - cab; }
void mostra(const char *m) {                                      // T|l1|l2..  A|graus|l1|l2..  N|destino|celular|l1|l2..  C
  char b[260]; strlcpy(b, m, sizeof b);
  if (b[0] == 'C' && !b[1]) { seta = nav = false; acende(false); return; }
  if (!strchr("TAN", b[0]) || b[1] != '|') return;
  nLinhas = 0; tMsg = millis();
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
  while (digitalRead(PIN_L) == LOW || digitalRead(PIN_R) == LOW) delay(10);
  esp_deep_sleep_start();
}

void setup() {
  setCpuFrequencyMhz(80);
  pinMode(PIN_L, INPUT_PULLUP); pinMode(PIN_R, INPUT_PULLUP);
  Wire.begin(SDA, SCL); tela.setBusClock(200000);   // 200 kHz: folga para os fios compridos da haste
  tela.begin(); tela.setContrast(255);
  mostra("T|VAMTECH|LIGANDO"); iniciaIMU();
#ifdef SIMULADOR
  Serial.begin(115200); ligado = true; Serial.println("Digite, por exemplo: T|OLA   ou   A|90|50M|L   ou   C");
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
  if (Serial.available()) { String l = Serial.readStringUntil('\n'); l.trim(); strlcpy(caixa, l.c_str(), sizeof caixa); novo = true; }
#endif
  if (novo) { char m[260]; portENTER_CRITICAL(&trava); strlcpy(m, caixa, sizeof m); novo = false; portEXIT_CRITICAL(&trava); mostra(m);
    if (falta) { falta = false; tBat = 0; }                          // só agora o app já está escutando
  }
  if (apertou(L)) { tVivo = t; if (ligado) avisa("B|L"); else mostra("T|ABRA O APP"); }
  if (apertou(R)) { tVivo = t; if (ligado) avisa("B|R"); else mostra("T|ABRA O APP"); }
  if (temIMU && passou(tIMU, 9)) {
    static uint32_t us = 0; static float ant = 0; float w;
    uint32_t agora = micros(); float dt = (agora - us) / 1e6f; us = agora; tIMU = millis();
    if (giroVertical(w)) {
      w -= bias; if (fabsf(w) < .4f) w = 0;
      if (dt < .2f) {
        float d = (w + ant) / 2 * dt; grau = fmodf(grau + d + 720, 360);
        if (nav) { cab = volta(cab - d); cab += volta(cel - cab) * dt / 20; grau = az - cab; }
      }                                                              // média das duas leituras: erra menos em giro rápido
      ant = w;
    }
  }
  if (acesa && passou(tQuadro, 50)) { tQuadro = millis(); desenha(); }
  if (acesa && !seta && passou(tMsg, APAGA)) acende(false);          // economia: apaga sozinha
  if (ligado && (!tBat || passou(tBat, 60000))) { tBat = millis(); avisa("V|" + String(bateria())); }
  if (!ligado && passou(tVivo, DORME)) dorme();
  delay(acesa ? 4 : 15);
}

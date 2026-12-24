// Sensor BMI160 simplificado: identidade, giro em torno da vertical e gravidade
#include "wokwi-api.h"
#include <stdlib.h>
typedef struct { uint8_t reg, primeiro, faixa; uint32_t giro; } chip_t;
static bool conecta(void *u, uint32_t a, bool r) { ((chip_t *)u)->primeiro = !r; return true; }
static uint8_t le(void *u) {
  chip_t *c = u; int16_t v[6] = {0, 0, (int16_t)((int32_t)attr_read(c->giro) * 16.4f), 0, 0, c->faixa == 0x08 ? 4096 : 16384};
  uint8_t r = c->reg++; if (r == 0) return 0xD1;
  return r >= 0x0C && r < 0x18 ? ((uint8_t *)v)[r - 0x0C] : 0;
}
static bool escreve(void *u, uint8_t b) { chip_t *c = u; if (c->primeiro) { c->reg = b; c->primeiro = 0; } else if (c->reg == 0x41) c->faixa = b; return true; }
void chip_init(void) {
  chip_t *c = calloc(1, sizeof *c); c->giro = attr_init("giro", 0);
  const i2c_config_t k = {.user_data = c, .address = 0x69, .scl = pin_init("SCL", INPUT), .sda = pin_init("SDA", INPUT), .connect = conecta, .read = le, .write = escreve};
  i2c_init(&k);
}

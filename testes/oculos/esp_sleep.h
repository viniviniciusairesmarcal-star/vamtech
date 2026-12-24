#pragma once
#include "Arduino.h"
extern int64_t despertador; inline void esp_sleep_enable_timer_wakeup(uint64_t us){despertador=us;}
enum{ESP_PD_DOMAIN_RTC_PERIPH,ESP_PD_OPTION_ON,ESP_EXT1_WAKEUP_ANY_LOW};inline void esp_sleep_pd_config(int,int){}inline void esp_sleep_enable_ext1_wakeup_io(uint64_t,int){}

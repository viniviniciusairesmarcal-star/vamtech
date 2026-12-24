#pragma once
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cmath>
#include <string>
#include <algorithm>
#include <functional>
using std::min; using std::max;
#define ARDUINO_ARCH_HOST
#define PROGMEM
#define RTC_DATA_ATTR
#include <sys/time.h>
#include <ctime>
extern int64_t rtc_us; int sim_get(timeval*,void*); int sim_set(const timeval*,void*);
#define gettimeofday sim_get
#define settimeofday sim_set
#define DEG_TO_RAD 0.017453292519943295f
#define HIGH 1
#define LOW 0
#define INPUT 0
#define OUTPUT 1
#define INPUT_PULLUP 2
#define constrain(v,a,b) ((v)<(a)?(a):(v)>(b)?(b):(v))
typedef uint8_t byte; typedef bool boolean;
class __FlashStringHelper;
enum{D0=0,D1=1,D2=2,SDA=22,SCL=23};
extern uint64_t T_us; void tique(uint64_t us); inline uint32_t millis(){tique(12);return (uint32_t)(T_us/1000);} inline uint32_t micros(){return (uint32_t)T_us;}
inline void delay(uint32_t m){for(uint32_t i=0;i<m;i++)tique(1000);} inline void delayMicroseconds(uint32_t u){tique(u);} inline void yield(){}
extern int pinV[64]; int digitalRead(int); inline void pinMode(int,int){} inline void digitalWrite(int,int){} uint32_t analogReadMilliVolts(int);
inline long map(long x,long a,long b,long c,long d){return (x-a)*(d-c)/(b-a)+c;}
#ifndef HAVE_STRLCPY
inline size_t strlcpy_(char*d,const char*s,size_t n){size_t l=strlen(s);if(n){size_t c=min(l,n-1);memcpy(d,s,c);d[c]=0;}return l;}
#define strlcpy strlcpy_
#endif
class String{std::string s;public:String(){}String(const char*c):s(c?c:""){}String(const std::string&c):s(c){}String(int v):s(std::to_string(v)){}const char*c_str()const{return s.c_str();}size_t length()const{return s.size();}String substring(size_t a,size_t b)const{return String(s.substr(a,b-a));}String&operator+=(char c){s+=c;return *this;}friend String operator+(const String&a,const String&b){return String(a.s+b.s);}friend String operator+(const String&a,char c){return String(a.s+c);}};
class Print{public:virtual size_t write(uint8_t)=0;virtual size_t write(const uint8_t*b,size_t n){for(size_t i=0;i<n;i++)write(b[i]);return n;}size_t print(const char*){return 0;}};
typedef int portMUX_TYPE;
#define portMUX_INITIALIZER_UNLOCKED 0
#define portENTER_CRITICAL(x) (void)(x)
#define portEXIT_CRITICAL(x) (void)(x)
inline void setCpuFrequencyMhz(int){} struct Dorme{}; inline void esp_deep_sleep_enable_gpio_wakeup(uint64_t,int){} [[noreturn]] inline void esp_deep_sleep_start(){throw Dorme();}
#define ESP_GPIO_WAKEUP_GPIO_LOW 0

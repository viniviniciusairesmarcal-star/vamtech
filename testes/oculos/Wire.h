#pragma once
#include "Arduino.h"
#include <vector>
struct TwoWire{ int a=0; uint32_t hz=100000; std::vector<uint8_t> tx,rx; size_t p=0; void begin(){} void begin(int,int){} void setClock(uint32_t h){hz=h;} void beginTransmission(int x){a=x;tx.clear();} size_t write(uint8_t b){tx.push_back(b);return 1;} size_t write(const uint8_t*b,size_t n){tx.insert(tx.end(),b,b+n);return n;} int endTransmission(bool=true); int requestFrom(int,int); int read(){return p<rx.size()?rx[p++]:-1;} int available(){return rx.size()-p;} };
extern TwoWire Wire;

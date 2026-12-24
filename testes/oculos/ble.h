#pragma once
#include "Arduino.h"
#include <vector>
extern std::vector<std::string> saida;
struct BLECharacteristic; struct BLECharacteristicCallbacks{virtual void onWrite(BLECharacteristic*){} virtual ~BLECharacteristicCallbacks(){}};
struct BLECharacteristic{enum{PROPERTY_NOTIFY=1,PROPERTY_WRITE=2};String v;BLECharacteristicCallbacks*cb=nullptr;String getValue(){return v;}void setValue(const String&s){v=s;}void notify(){saida.push_back(v.c_str());}void setCallbacks(BLECharacteristicCallbacks*c){cb=c;}};
struct BLEServer;struct BLEServerCallbacks{virtual void onConnect(BLEServer*){}virtual void onDisconnect(BLEServer*){}virtual ~BLEServerCallbacks(){}};
extern BLECharacteristic chRX,chTX;extern BLEServerCallbacks*srv;
struct BLEService{BLECharacteristic*createCharacteristic(const char*,int p){return p==1?&chTX:&chRX;}void start(){}};
struct BLEServer{void setCallbacks(BLEServerCallbacks*c){srv=c;}BLEService*createService(const char*){return new BLEService;}};
struct BLEAdvertising{void addServiceUUID(const char*){}void setScanResponse(bool){}};
struct BLEDevice{static void init(const char*){}static void setMTU(int){}static BLEServer*createServer(){return new BLEServer;}static BLEAdvertising*getAdvertising(){static BLEAdvertising a;return &a;}static void startAdvertising(){}};

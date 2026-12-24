#pragma once
enum{SPI_MODE0,SPI_MODE1,SPI_MODE2,SPI_MODE3,MSBFIRST};struct SPISettings{SPISettings(int,int,int){}};struct SPIClass{void begin(...){}void end(){}void beginTransaction(SPISettings){}void endTransaction(){}uint8_t transfer(uint8_t){return 0;}void setDataMode(int){}void setBitOrder(int){}void setClockDivider(int){}};inline SPIClass SPI;

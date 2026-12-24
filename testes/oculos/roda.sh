#!/bin/bash
# Roda o programa verdadeiro do óculos num óculos de mentira (tela, sensor e Bluetooth emulados) e confere tudo.
# U8G2 = pasta src da biblioteca U8g2 (Arduino).  ./roda.sh [ponte]  (ponte = versão que conversa com o app, usada por testes/cosim.js)
cd "$(dirname "$0")"; U=${U8G2:?diga onde está a pasta src da biblioteca U8g2}; O=${SAIDA:-/tmp/vamtech_sim}; mkdir -p $O
[ -f $O/u8.a ] || { (cd $O && for f in $U/clib/*.c; do echo $f; done | xargs -P 2 -n 12 gcc -O1 -w -c && ar rcs u8.a *.o && rm -f *.o); }
C="g++ -std=c++20 -O1 -w -DARDUINO=10819 -I. -I$U"; A="$U/U8g2lib.cpp $U/U8x8lib.cpp $O/u8.a"
if [ "$1" = ponte ]; then $C ponte.cpp $A -o $O/ponte && echo $O/ponte; else $C -g -fsanitize=address,undefined sim.cpp $A -o $O/sim && ASAN_OPTIONS=detect_leaks=0 $O/sim; fi

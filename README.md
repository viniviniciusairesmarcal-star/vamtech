# VAMTECH

Óculos com uma telinha que só quem usa vê. O celular é o cérebro: ouve, calcula, acha o caminho e manda o resultado para o óculos por Bluetooth.

**Estado:** projeto no papel. Modelo, óptica, app e firmware foram simulados ou compilados. Nada foi montado ainda.

| Pasta | O que tem |
|---|---|
| `index.html` | Página do projeto: modelo 3D, ligação elétrica, compras, montagem |
| `app/` | Assistente para o celular (Chrome no Android) |
| `firmware/vamtech/` | Programa do óculos, para Seeed XIAO ESP32-C6 |
| `3d/` | STLs já na posição de imprimir, `.blend` e o gerador em Python |
| `docs/protocolo.md` | Como o app e o óculos conversam |

## App

Diga "VAMTECH" e o comando, ou toque em **Falar agora** e diga só o comando. Entende cálculos, horário, GPS e clima.

A escuta compara pelo som, não pela escrita: "vão ter que" ou "van tech" seguidos de um comando contam como VAMTECH, mas "vão ter que sair cedo" não. Na dúvida ela pergunta. Em **Ensinar minha voz**, diga VAMTECH 5 vezes e ela aprende como a sua voz é transcrita (fica guardado só no navegador).

Precisa de HTTPS para usar microfone, GPS e Bluetooth. O GitHub Pages já serve assim. O reconhecimento de voz do Chrome manda o áudio para o Google. GPS e clima mandam a posição para o OpenStreetMap (Nominatim) e o Open-Meteo.

## Firmware

1. Arduino IDE, pacote de placas **esp32** (Espressif) 3.x, placa **XIAO_ESP32C6** (a C3 carrega a bateria rápido demais para 200 mAh).
2. Biblioteca **U8g2**.
3. Abra `firmware/vamtech/vamtech.ino` e grave. Deixe o óculos parado por 1 segundo ao ligar, para o sensor se calibrar.

Compilado com arduino-esp32 3.3.13: 810 KB. A pasta `wokwi/` tem o mesmo programa pronto para o simulador [Wokwi](https://wokwi.com).

## Imprimir

PETG, camada de 0,2 mm, 3 paredes, 20% de preenchimento, suporte ligado só na frente. As capinhas `botao_*` vão em ciano. Cerca de 6 h e 55 g no total.

Imprima **primeiro** a frente e o pod, e teste a óptica antes do resto.

## Mudar as medidas

`IPD` é a distância entre as pupilas, em mm. Testado de 60 a 68. Exemplo para 62:

```
pip install numpy scipy shapely scikit-image manifold3d trimesh embreex rtree
cd 3d/gerador
IPD=62 python forma.py . && python checa_luz.py && python checa_montagem.py && python exporta.py
pip install bpy && python cena.py . blend     # opcional: gera o .blend
```

`checa_luz.py` traça a luz de cada ponto da tela até a pupila. `checa_montagem.py` simula a entrada de cada peça. `foco.py` calcula a distância certa entre a lente e a tela.

O encaixe da tela segue a placa WEA006432A (14,85 × 16,6 mm) e a bateria é a 401730 (4 × 17 × 30 mm). Para outra lente, use `FOCO=36` ou `FOCO=40` (testados); com 30 a tela não entra.

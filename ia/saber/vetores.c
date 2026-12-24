// Vetores de palavras da VAMIA, treinados do zero: skip-gram com exemplos negativos. Palavra que aparece nos mesmos lugares que outra fica perto dela.
// gcc -O3 -march=native -ffast-math -pthread vetores.c -lm -o vetores ; ./vetores palavras.i32 frequencias.i32 saida.f32 dimensão voltas fios
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <pthread.h>
#include <string.h>
static int *P, *F, D, V, VOLTAS, FIOS, *U; static long N; static float *A, *B, *S; static volatile long feito; static const int USO = 1 << 24, JAN = 5, NEG = 6;
static inline unsigned sorte(unsigned long *s) { *s = *s * 25214903917UL + 11; return *s >> 16; }
static void *anda(void *arg) {
  long id = (long)arg, ini = N / FIOS * id, fim = id == FIOS - 1 ? N : N / FIOS * (id + 1); unsigned long s = id * 7919 + 1; float e[256]; int L[1024];
  for (int v = 0; v < VOLTAS; v++) for (long i = ini; i < fim;) {
    int n = 0; long i0 = i; while (i < fim && n < 1000 && P[i] >= 0) { int w = P[i++]; if (S[w] >= 1 || (sorte(&s) & 65535) / 65536.f < S[w]) L[n++] = w; } while (i < fim && P[i] < 0) i++;
    long f = __sync_add_and_fetch(&feito, i - i0); float taxa = .035f * fmaxf(1e-3f, 1 - (float)f / ((float)N * VOLTAS));
    for (int a = 0; a < n; a++) { int j = 1 + sorte(&s) % JAN; for (int b = a - j; b <= a + j; b++) { if (b < 0 || b >= n || b == a) continue;
      float *x = A + (long)L[b] * D; memset(e, 0, D * 4);
      for (int k = 0; k <= NEG; k++) { int w = k ? U[sorte(&s) & (USO - 1)] : L[a]; if (k && w == L[a]) continue; float *y = B + (long)w * D, z = 0; for (int q = 0; q < D; q++) z += x[q] * y[q]; float g = ((k == 0) - 1 / (1 + expf(-z))) * taxa; for (int q = 0; q < D; q++) { e[q] += g * y[q]; y[q] += g * x[q]; } }
      for (int q = 0; q < D; q++) x[q] += e[q]; } }
    if (!id && (f / 1000) % 9000 < 1) { fprintf(stderr, "%.0f%% ", 100. * f / (N * (double)VOLTAS)); }
  } return 0;
}
static int *le(const char *n, long *q) { FILE *f = fopen(n, "rb"); fseek(f, 0, 2); *q = ftell(f) / 4; rewind(f); int *b = malloc(*q * 4); if (fread(b, 4, *q, f) != (size_t)*q) exit(1); fclose(f); return b; }
int main(int c, char **v) {
  long q; P = le(v[1], &N); F = le(v[2], &q); V = q; D = atoi(v[4]); VOLTAS = atoi(v[5]); FIOS = atoi(v[6]); double t = 0, u = 0; for (int i = 0; i < V; i++) { t += F[i]; u += pow(F[i], .75); }
  A = malloc((long)V * D * 4); B = calloc((long)V * D, 4); S = malloc(V * 4); U = malloc(USO * 4L); unsigned long s = 1; for (long i = 0; i < (long)V * D; i++) A[i] = ((sorte(&s) & 65535) / 65536.f - .5f) / D; for (int i = 0; i < V; i++) { double f = F[i] / t; S[i] = sqrt(1e-4 / f) + 1e-4 / f; }
  double ac = 0; int w = 0; for (long i = 0; i < USO; i++) { while (w < V - 1 && (double)i / USO > (ac + pow(F[w], .75)) / u) ac += pow(F[w++], .75); U[i] = w; }
  pthread_t T[16]; for (long i = 0; i < FIOS; i++) pthread_create(T + i, 0, anda, (void *)i); for (int i = 0; i < FIOS; i++) pthread_join(T[i], 0); FILE *f = fopen(v[3], "wb"); fwrite(A, 4, (long)V * D, f); fclose(f); fprintf(stderr, "fim\n"); return 0; }

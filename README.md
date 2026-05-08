# NOLEX GAMES

Colección familiar de juegos gratis, pensada para ordenador, tablet Android e iPad.

La aplicación funciona como web/app estática y se puede publicar gratis con GitHub Pages. Después de la primera carga puede funcionar sin conexión si el navegador instala el service worker.

## Juegos incluidos en esta versión

1. Ajedrez Trainer
2. Block Fall
3. Tres en raya
4. Cuatro en raya
5. Snake
6. Pong
7. 2048
8. Memory
9. Buscaminas
10. Brick Breaker
11. Damas
12. Sudoku
13. Reversi

Todos son versiones base jugables para tener ya la estructura completa de NOLEX GAMES. Después se pueden mejorar uno por uno sin rehacer la aplicación.

## Cómo probar en el ordenador

```bash
npm.cmd install
npm.cmd run dev
```

Abre el enlace que salga en la terminal, normalmente:

```text
http://localhost:5173/
```

En Windows PowerShell puede fallar `npm` por política de scripts. Usa `npm.cmd`, como en los comandos anteriores.

## Cómo probar en tablet dentro de casa

Con el ordenador y la tablet en el mismo WiFi, deja abierta la terminal de Vite y abre en la tablet el enlace `Network` que aparece en la terminal. Será parecido a:

```text
http://192.168.1.41:5173/
```

## Cómo generar la versión final

```bash
npm.cmd run build
```

La carpeta final se crea en:

```text
dist/
```

## Publicar gratis en GitHub Pages

1. Crea un repositorio en GitHub llamado `nolex-games`.
2. Sube estos archivos.
3. En GitHub entra en `Settings > Pages`.
4. Selecciona GitHub Actions.
5. El flujo `.github/workflows/deploy.yml` compilará y publicará la app.

## Notas importantes

- No usa servidor.
- No usa base de datos.
- No tiene anuncios.
- No tiene compras.
- No tiene chat.
- No necesita registro.
- El progreso se guarda en el dispositivo.
- Si se borran los datos del navegador, se pierde el progreso local.

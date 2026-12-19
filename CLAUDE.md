# Minkigamies: minijuegos para celular

Responde y documenta en español. El código (nombres de variables y archivos) va en inglés.

## Tecnología por defecto
- Phaser 3 + TypeScript + Vite (juego web).
- Capacitor para empaquetarlo como app de Android o iOS.
- Cambiar de tecnología solo si el usuario lo pide.

## Estructura
- Cada juego vive en `games/<nombre-del-juego>/`, con su propio `package.json`.
- El documento de diseño de cada juego es `games/<nombre-del-juego>/DISENO.md`.

## Reglas para celular
- Orientación vertical, jugable con una sola mano.
- Controles táctiles; nada que dependa de teclado o mouse.
- Escalar a distintas pantallas y respetar el notch (safe areas).
- Meta: 60 FPS en un Android de gama media.
- Partidas cortas (30 segundos a 3 minutos).

## Contenido
- Solo juegos originales: nombres, personajes, arte, niveles y música propios.
- Usar únicamente recursos propios o con licencia libre, anotando el origen en `CREDITOS.md`.

## Agentes y orden de trabajo
1. `disenador-juegos`: escribe `DISENO.md`.
2. `programador-juegos`: construye el prototipo.
3. `artista-juegos`: agrega gráficos, efectos y sonido.
4. `probador-juegos`: prueba en tamaño de celular y reporta fallos.

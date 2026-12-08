---
titulo: Infraestructura y deploys
resumen: Migración de servidores a contenedores, con despliegues automáticos y monitoreo.
tipo: Infraestructura
anio: 2023
rol: Infraestructura
stack: [Docker, nginx, DigitalOcean]
orden: 5
codigo: ">_"
tono: oscuro
ejemplo: true
---

## El problema

Cada sistema corría en un servidor configurado a mano, distinto de los demás. Publicar una versión nueva era un proceso manual y nervioso.

## Qué hice

Pasé todo a contenedores con la misma estructura, armé despliegues automáticos desde el repositorio y un monitoreo que avisa antes de que algo se caiga.

## Resultado

Publicar una versión nueva es hacer un push, y los problemas se detectan antes de que los note un usuario.

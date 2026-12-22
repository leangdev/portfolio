---
titulo: Luz y Vida
resumen: Sitio web para un residencial de cuidado de adultos mayores, con formularios de contacto y postulaciones.
tipo: Sitio web
anio: 2025
rol: Desarrollo completo, con graph
stack: [React, Tailwind CSS, Vite, Express, Resend, Docker, nginx]
link: https://luzyvida.com.uy
orden: 0
codigo: LYV
tono: violeta
imagen: ./luz-y-vida.jpg
---

## El proyecto

Luz y Vida es un residencial para adultos mayores. Necesitaban un sitio que transmitiera la calidez del lugar y que hiciera fácil dar el primer paso: agendar una visita, escribir por WhatsApp o postularse para trabajar ahí.

## Qué hice

Junto con graph desarrollé el sitio completo: la landing con los servicios, la galería de las instalaciones, el equipo y los tipos de estadía, y una sección para sumarse al equipo. Del lado del servidor armé una API que recibe los formularios de contacto y las postulaciones con CV, valida cada archivo por su contenido real y no solo por la extensión, y manda los mails al residencial. Todo corre en contenedores, con despliegue automático.

## Resultado

Las consultas y las postulaciones llegan ordenadas al correo del residencial, y cada persona que escribe recibe una confirmación al instante.

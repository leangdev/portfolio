---
titulo: Conector ERP
resumen: Sincroniza stock, precios y pedidos entre una tienda online y el ERP del comercio.
tipo: Integración
anio: 2024
rol: Desarrollo completo
stack: [TypeScript, Node.js, PostgreSQL, Docker]
orden: 3
codigo: ERP
tono: claro
ejemplo: true
---

## El problema

La tienda online y el ERP no se hablaban: el stock se actualizaba a mano una vez por día y se vendían productos que ya no estaban.

## Qué hice

Un servicio que escucha los cambios de los dos lados y los sincroniza en minutos, con reintentos automáticos y un registro de cada movimiento para poder auditarlo.

## Resultado

Se terminaron las ventas sin stock y nadie tiene que copiar pedidos de un sistema al otro.

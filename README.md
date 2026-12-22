# La última milpa

Tres días en primera persona. Cinco mazorcas, tres vecinos y una redada. Usa E de cerca para recoger, cocinar, sembrar o compartir. N cierra el día en casa.
Los controles proceden de SEIS (bb87878).

Con Node 22 ejecuta `npm ci` y `npm run dev`. Abre http://127.0.0.1:5173/.
Vercel publica únicamente dist/ tras `npm run build`. Three.js se empaqueta localmente.
`npm test` cubre la recarga y la cobertura. CI también prueba el directorio publicado
con Chromium, sin solicitudes a terceros y con un fallo de carga simulado.

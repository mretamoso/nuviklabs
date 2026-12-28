# Nuvik Labs · Eclipse en Astro

Sitio estático en español e inglés. La portada mantiene el efecto Eclipse y el isotipo naranja aparece armado en la sección de la agencia. El presupuesto se prepara en el navegador. El visitante decide si envía el mensaje en WhatsApp.

## Ejecutar

Usa Node.js 22.12 o superior de la serie 22, o Node.js 24 LTS. Desde la carpeta que contiene `package.json`, ejecuta

```sh
npm ci
npm run dev
```

Para revisar los archivos de producción, ejecuta

```sh
npm run verify
npm run preview
```

Abre la dirección local que muestre Astro. Las rutas de los recursos empiezan en la raíz del sitio, por lo que se necesita un servidor HTTP.

## Publicar en el proyecto actual

El dominio configurado es https://nuvik-labs.vercel.app/. Usa el proyecto existente de Vercel al que está asignado ese dominio. La raíz del proyecto debe contener este `package.json` y `vercel.json`. Si ya hay un repositorio conectado, integra esta carpeta en una rama, revisa la vista previa y pasa los cambios a la rama de producción. Evita conservar un `index.html` antiguo en `public/`.

Para publicar desde una copia local con la CLI, inicia sesión, vincula el proyecto existente y genera una vista previa.

```sh
npx vercel login
npx vercel link
npx vercel
```

Comprueba el equipo, el proyecto y el dominio en Vercel. Con la vista previa revisada, ejecuta

```sh
npx vercel --prod
```

El archivo `vercel.json` indica Astro, instalación con `npm ci`, compilación con `npm run build` y salida en `dist`. Redirige el enlace antiguo `/?lang=en` a `/en/`. El repositorio debe conservar el código fuente para los próximos despliegues.

## Cambios habituales

- En `src/config.js` puedes cambiar el WhatsApp con código de país, activar redes y añadir testimonios autorizados.
- Las dos páginas comparten `src/layouts/Landing.astro`. Cada sección en `src/components/` incluye sus textos en ambos idiomas. Las demos y el cotizador están en `src/scripts/app.js`.
- El CSS y las fuentes locales se integran en el HTML durante la compilación. No hay una pantalla de espera. El contenido y los enlaces directos a WhatsApp están disponibles aunque el JavaScript tarde en llegar.
- Si cambia el dominio de producción, define `SITE_URL` con el origen HTTPS definitivo, sin rutas adicionales, y vuelve a compilar. Todos los enlaces canónicos, las alternativas de idioma, las tarjetas sociales, los datos estructurados y el mapa comparten la misma base. Conserva la URL de producción en los despliegues de vista previa.
- Para regenerar los recursos de marca desde el original de 2048 × 1034 en `public/assets/nuvik-labs.webp`, ejecuta `npm run brand` antes de compilar. Si cambian las proporciones del logo, revisa los recortes de `scripts/brand.mjs`.
- Las licencias de las fuentes se distribuyen en `public/font-licenses.txt`.

## Verificación después de publicar

1. Recarga `/` y `/en/` en escritorio y móvil. Revisa la navegación, las demos y el mensaje final del cotizador.
2. Comprueba que `/robots.txt`, `/sitemap.xml` y `/og-nuvik.jpg` respondan con HTTP 200, y que una ruta inexistente devuelva 404.
3. En la propiedad verificada de Google Search Console, envía `https://nuvik-labs.vercel.app/sitemap.xml` e inspecciona ambas páginas. La indexación depende de Google.


# Recetario Móvil (`expocrud`)

Aplicación móvil en **React Native / Expo (SDK 58)** con backend **Django REST Framework** y PostgreSQL (Supabase).

## Estructura
- `back-expocrud/`: API REST por capas (`nucleo`, `cuentas`, `recetas`), JWT y documentación OpenAPI (`/api/docs/`).
- `src/module/`: módulos `compartido`, `cuentas`, `recetas` y `perifericos`.
- `src/app/`: rutas de Expo Router.

## Ejecución local
1. **Backend:** dentro de `back-expocrud/`, activar `.venv`, configurar `.env` y ejecutar:
   ```bash
   python manage.py migrate
   python manage.py runserver 0.0.0.0:8000
   ```
   Con `DJANGO_DEBUG=True` el backend acepta cualquier host/IP de la red local. Permite el puerto 8000 en el firewall de Windows.
2. **App:** en la raíz, configurar `EXPO_PUBLIC_API_URL` en `.env` (solo valor inicial de desarrollo) y ejecutar `npx expo start`.

## Conexión desde el APK en cualquier red Wi-Fi
El APK no incrusta ninguna IP. Al abrir la app, en la pantalla de login toca **Configurar servidor**:
- **Buscar en mi red Wi-Fi:** detecta el backend en el puerto 8000 de la red actual y guarda la URL.
- O escribe manualmente `http://<IP-de-la-PC>:8000/api`, prueba la conexión y guarda.

La dirección se guarda en el dispositivo. Si cambias de red y la IP de la PC cambia, vuelve a **Configurar servidor** y busca de nuevo (o desde el botón **Cambiar servidor** en la lista de recetas).

## Generar APK con EAS
```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
```
El perfil `preview` genera un APK (`buildType: apk`). El archivo `.env` local está excluido de la subida por `.easignore`.

# Recetario Móvil (`expocrud`)

Aplicación móvil en **React Native / Expo (SDK 58)** con backend en **Django REST Framework** y base de datos **PostgreSQL (Supabase)** para gestionar sitios patrimoniales por usuario con autenticación JWT y periféricos nativos.

## Estructura del proyecto
- `back-expocrud/`: API REST por capas (`nucleo`, `cuentas`, `sitios`), documentación OpenAPI (`/api/docs/`) y activación automática de RLS en PostgreSQL.
- `src/module/`: módulos `compartido`, `cuentas` (sesión en `SecureStore`), `sitios` (CRUD, búsqueda y paginación) y `perifericos` (GPS, cámara/galería, escáner QR/barras, acelerómetro, háptica, compartir, biometría y notificaciones locales).

## Ejecución local
1. **Backend:** dentro de `back-expocrud/`, activar `.venv`, configurar `.env` con `DATABASE_URL` y ejecutar `python manage.py migrate` y `python manage.py runserver 0.0.0.0:8000`.
2. **App móvil:** en la raíz, configurar `EXPO_PUBLIC_API_URL` en `.env` y ejecutar `npx expo start`.
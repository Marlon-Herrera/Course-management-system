# Backend (NestJS + TypeORM + PostgreSQL)

## Requisitos
- Node 18+
- PostgreSQL 13+

## Configuración
1. Copia `.env.example` a `.env` y ajusta las variables.
2. Instala dependencias:
```bash
npm install
```
3. Ejecuta en desarrollo:
```bash
npm run start:dev
```
> Por simplicidad `synchronize: true` está activo en TypeORM (no requiere migraciones).
> En producción cambia a migraciones.

### Seed de datos
```bash
npm run seed
```
Crea un curso y estudiantes de ejemplo.

### Endpoints principales
- `POST /course`
- `GET /course`  (incluye diversityIndex y meta)
- `PATCH /course`
- `DELETE /course`
- `POST /course/students`
- `GET /course/students`
- `DELETE /course/students/:id`

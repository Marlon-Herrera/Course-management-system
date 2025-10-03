# Sistema de Gestión de Curso (NestJS + React)

Aplicación full-stack para gestionar **un curso** y sus **estudiantes**. Permite crear/actualizar/eliminar el curso, añadir/remover estudiantes y muestra un **índice de diversidad** basado en dominios de emails (e.g., `@gmail.com`, `@outlook.com`).  
Incluye **caché en memoria** para el índice y optimizaciones mínimas en BD.

## 📁 Estructura del repositorio

```
.
├── backend/         # NestJS + TypeORM + PostgreSQL
│   ├── src/
│   ├── .env.example
│   └── README.md
├── frontend/        # React + Vite + React Query + Axios + Tailwind
│   ├── src/
│   ├── .env.example
│   └── README.md
└── README.md        # este archivo
```

## 🧰 Stack técnico

- **Backend:** NestJS (TypeScript), TypeORM, PostgreSQL, class-validator, Interceptor global de errores.
- **Frontend:** React (TypeScript), Vite, React Router, React Query, Axios, Tailwind CSS.
- **Infra mínima:** `synchronize: true` para crear tablas automáticamente (apto para prueba técnica).

---

## 🚀 Instalación y ejecución

### 1) Backend (NestJS)

**Requisitos:** Node 18+, PostgreSQL 13+

1. Copia variables:
   ```bash
   cd backend
   cp .env.example .env
   # Ajusta DB_HOST, DB_USER, DB_PASS, DB_NAME y PORT si lo necesitas
   ```
2. Instala dependencias:
   ```bash
   npm install
   ```
3. Ejecuta en desarrollo:
   ```bash
   npm run start:dev
   ```
4. *(Opcional)* Cargar datos de ejemplo:
   ```bash
   npm run seed
   ```
   > Sin seed, la app funciona igual; simplemente crea el curso desde el frontend (o con POST /course).

**Variables del backend (`backend/.env.example`):**
```
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=postgres
DB_NAME=course_db
PORT=3000
```

---

### 2) Frontend (React)

1. Copia variables:
   ```bash
   cd ../frontend
   cp .env.example .env
   # VITE_API_URL apunta al backend, por defecto http://localhost:3000
   ```
2. Instala dependencias y corre:
   ```bash
   npm install
   npm run dev
   ```
3. Abre: `http://localhost:5173`

**Variables del frontend (`frontend/.env.example`):**
```
VITE_API_URL=http://localhost:3000
```

---

## 🔌 Endpoints principales

- **Curso**
  - `POST /course` — Crea el curso `{ name, description?, maxStudents }`
  - `GET /course` — Retorna el curso + `diversityIndex` (%) + `diversityMeta { uniqueDomains, total }`
  - `PATCH /course` — Actualiza `{ name?, description?, maxStudents? }`
  - `DELETE /course` — Elimina el curso y estudiantes (on delete cascade)
- **Estudiantes**
  - `POST /course/students` — Añade estudiante `{ name, email }` (valida cupo máximo)
  - `GET /course/students` — Lista estudiantes
  - `DELETE /course/students/:id` — Elimina estudiante

**Manejo de errores (formato):**
```json
{ "message": "Descripción del error", "statusCode": 400 }
```

---

## 🧮 Índice de diversidad (requisito especial)

- Definición: **(dominios únicos / total de estudiantes) * 100**  
  Ejemplo: `5` estudiantes con dominios `@gmail.com, @gmail.com, @outlook.com, @yahoo.com, @hotmail.com`  
  → `4 dominios únicos / 5` → `80%`.

- **Cálculo y optimización:**
  - Guardamos `emailDomain` (e.g., `@gmail.com`) en la tabla **students** al crear el registro.
  - GET `/course` usa caché **en memoria** (TTL = 30s) — invalida en **alta/baja/actualización** para evitar recálculo constante.

---

## 🎯 Decisiones técnicas

- **TypeORM (con PostgreSQL):**  
  Requisito pedía **TypeORM**. Facilita entidades, relaciones y `synchronize` para acelerar la prueba. Se usa un índice en `students(courseId)` vía `@Index(['courseId'])` para acelerar listados por curso.

- **Persistencia del `emailDomain`:**  
  Se guarda el dominio extraído al crear un estudiante. Así el índice de diversidad se calcula con un simple conjunto (`Set`) sin tener que parsear emails en cada request.

- **Caché del índice (Nest Service singleton):**  
  Servicio `DiversityCacheService` con `Map` y TTL 30s.  
  - **Key:** `course:${courseId}:diversity`  
  - **Invalida** en: crear/eliminar estudiante, actualizar/eliminar curso.

- **Manejo de errores uniforme:**  
  Interceptor global que formatea errores a `{ message, statusCode }`, simplificando el consumo en el frontend.

- **Frontend con React Query:**  
  - Cacheo de peticiones y **invalidaciones** tras mutaciones para mantener estado consistente.  
  - `useMemo` para la lista de estudiantes y derivados, evitando renders innecesarios.

- **Gauge (semicírculo) sin librerías:**  
  CSS puro (`rotate` + `clip/overflow`) y color por rango: `<50%` rojo, `50–75%` amarillo, `≥75%` verde. Tooltip muestra el cálculo.

- **Por qué no Prisma:**  
  El requerimiento obligaba **TypeORM**; por eso no se eligió Prisma. Con Prisma habría sido similar (schema + migraciones), pero se respeta el stack exigido.

---



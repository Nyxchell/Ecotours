# proyecto-interfaces-backend

Backend para el proyecto EcoTours

## Requisitos

- Node.js (>= 22.20.0 recomendado)
- npm (>= 10.2.4 recomendado)
- git (>= 2.41.0 recomendado)
- Docker (>= 25.0.2 recomendado)
- Docker Compose (>= 1.35.2 recomendado)
- PostgreSQL (>= 16 recomendado) (En caso de no usar Docker. Debe encargarse de configurar la base de datos)

## Instalación

1. Clonar el repositorio

```bash
git clone https://github.com/iJenders/proyecto-interfaces-backend.git
```

2. Instalar dependencias

```bash
npm install
```

3. Configurar variables de entorno

```bash
cp .env.example .env
```

4. Generar el cliente de Prisma

```bash
npm run prisma:generate
```

5. Montar la base de datos

```bash
npm run docker-up
```

6. Ejecutar migraciones

```bash
npm run prisma:migrate
```

7. Iniciar el servidor

```bash
npm run dev
```

## Arquitectura

El backend se encuentra en la carpeta `src`.

### Diagrama de alto nivel

```mermaid
flowchart LR
  Client -->|HTTP| Routes[src/routes/*]
  Routes --> Controllers[src/controllers/*]
  Controllers --> Services[src/services/*]
  Services --> Databases[src/databases/* / prisma/]
  Controllers --> Utils[src/utils/*]
  Routes --> Middlewares[src/middlewares/*]
  Middlewares --> Controllers
  Server[src/server/*] --> App[src/app.js]
  App --> Routes
```
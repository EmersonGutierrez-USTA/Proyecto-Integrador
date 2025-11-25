# Device Management System

Sistema de gestión de dispositivos (computadoras y equipos médicos) con arquitectura hexagonal.

## Estructura del Proyecto

- **Core**: Lógica de negocio y dominios
- **Adapters**: Implementaciones de repositorios (in-memory, PostgreSQL)
- **Services**: Casos de uso y servicios de aplicación

## Configuración

### Base de Datos PostgreSQL

Configurar variables de entorno en `.env`:

```env
DATABASE_URL=postgres://user:password@localhost:5432/devices_db
DB_HOST=localhost
DB_PORT=5432
DB_NAME=devices_db
DB_USER=postgres
DB_PASSWORD=your_password
```

### Inicializar esquema

```bash
bunx drizzle-kit push
```

## Desarrollo

```bash
bun install
bun run dev
```

## Tests

```bash
bun test
```

## Arquitectura

- Arquitectura hexagonal
- Clean Code principles
- Nomenclatura kebab-case
- Barrel exports para módulos
- Manejo de errores tipados

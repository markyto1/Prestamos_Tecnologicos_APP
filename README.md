# Sistema de Gestion de Prestamos Tecnologicos

Aplicacion web para administrar personas, categorias, equipos y prestamos tecnologicos. El backend esta hecho con Django REST Framework y el frontend con Angular 17.

## Estructura General

- `Prestamos_Tecnologicos_API/`: API REST con Django
- `Prestamos_Tecnologicos_WEB/`: interfaz Angular con modulos para personas, categorias, equipos y prestamos.
- `docker-compose.yml`: levanta PostgreSQL, API y frontend.
- `.env`: variables de entorno para la conexion a base de datos y Django.
- `Prestamos_Tecnologicos_API/prestamos_postgres.sql`: script de inicializacion completa de la base de datos.

## Requisitos

- Docker Desktop y Docker Compose.
- Python 3.11+ con virtualenv o `.venv`.
- Node.js 18+ y npm 9+.

## Levantar Todo Con Docker

Esta es la forma recomendada para evitar errores de entorno.

1. Verifica que el archivo `.env` exista en la raiz del proyecto con valores similares a estos:


2. Desde la raiz del proyecto ejecuta:

	```bash
	docker compose up --build
	```

3. Espera a que PostgreSQL este saludable y a que los contenedores terminen de arrancar.
4. Abre la aplicacion web en `http://localhost:4200`.
5. La API queda disponible en `http://localhost:8000/api/`.

## Levantar En Local Sin Docker

### 1. Base de datos

1. Crea la base de datos en PostgreSQL usando el esquema de `Prestamos_Tecnologicos_API/prestamos_postgres.sql`.
2. Asegurate de que las credenciales coincidan con las variables del `.env`.

### 2. Backend Django

1. En la raiz del proyecto activa el entorno virtual y instala dependencias si todavia no existen:

	```bash
	.venv\Scripts\python.exe -m pip install -r Prestamos_Tecnologicos_API\requirements.txt
	```

2. Ejecuta las migraciones y levanta la API desde la carpeta del backend:

	```bash
	cd Prestamos_Tecnologicos_API
	..\.venv\Scripts\python.exe manage.py migrate
	..\.venv\Scripts\python.exe manage.py runserver 0.0.0.0:8000
	```

3. Si necesitas validar el backend antes de arrancarlo, usa:

	```bash
	..\.venv\Scripts\python.exe manage.py check
	```

### 3. Frontend Angular

1. Instala dependencias en el frontend:

	```bash
	cd Prestamos_Tecnologicos_WEB
	npm install
	```

2. Compila el proyecto para validar que no hay errores:

	```bash
	npm run build
	```

3. Si quieres correr la interfaz en modo desarrollo:

	```bash
	npm start
	```

4. El frontend espera la API en `http://localhost:8000/api`.

## Funcionalidades Actuales

- CRUD de personas, categorias, equipos y prestamos.
- Personas con campo `codigo` unico.
- Busqueda local en los listados.
- Prestamos con devolucion manual.
- Descarga de comprobante PDF desde el backend.
- Navbar fija y layout ancho para trabajo en escritorio.

## Endpoints Principales

- `GET/POST /api/personas/`
- `GET/PUT/PATCH/DELETE /api/personas/{id}/`
- `GET/POST /api/categorias/`
- `GET/PUT/PATCH/DELETE /api/categorias/{id}/`
- `GET/POST /api/equipos/`
- `GET/PUT/PATCH/DELETE /api/equipos/{id}/`
- `GET/POST /api/prestamos/`
- `GET/PUT/PATCH/DELETE /api/prestamos/{id}/`
- `POST /api/prestamos/{id}/devolver/`
- `GET /api/prestamos/{id}/comprobante/`

## Notas Importantes

- La base de datos de arranque se define desde `Prestamos_Tecnologicos_API/prestamos_postgres.sql`; si recreas el entorno, vuelve a cargar ese script.
- `reportlab` es una dependencia obligatoria del backend porque se usa para generar el comprobante PDF.
- Si los comandos de npm fallan en PowerShell, ejecutalos con `cmd /c`, por ejemplo: `cmd /c "cd /d Prestamos_Tecnologicos_WEB && npm run build"`.
- Si cambias el frontend y no ves reflejados los estilos, recompila el proyecto o reinicia el contenedor web.

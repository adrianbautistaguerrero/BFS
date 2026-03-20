# Guia de Despliegue

## Estructura del Proyecto

```
/
├── app/                    # Frontend Next.js (Vercel)
├── api/bfs/               # API Route Next.js (Vercel)
├── components/            # Componentes React
└── backend-render/        # Backend Python FastAPI (Render)
    ├── main.py
    ├── requirements.txt
    └── render.yaml
```

---

## Despliegue en Vercel (Frontend + API)

### Opcion 1: Desde v0

1. Haz clic en el boton **"Publish"** en la esquina superior derecha
2. Selecciona tu cuenta de Vercel
3. El proyecto se desplegara automaticamente

### Opcion 2: Desde GitHub

1. Sube el proyecto a un repositorio de GitHub
2. Ve a [vercel.com](https://vercel.com) e inicia sesion
3. Haz clic en **"Add New Project"**
4. Importa el repositorio de GitHub
5. Vercel detectara automaticamente que es un proyecto Next.js
6. Haz clic en **"Deploy"**

### Opcion 3: CLI de Vercel

```bash
# Instalar Vercel CLI
npm i -g vercel

# Desplegar
vercel
```

---

## Despliegue en Render (Backend Python)

### Paso 1: Preparar el repositorio

Crea un nuevo repositorio de GitHub solo con el contenido de la carpeta `backend-render/`:

```
tu-repo/
├── main.py
├── requirements.txt
└── render.yaml
```

### Paso 2: Crear servicio en Render

1. Ve a [render.com](https://render.com) e inicia sesion
2. Haz clic en **"New +"** > **"Web Service"**
3. Conecta tu repositorio de GitHub
4. Configura el servicio:

| Campo | Valor |
|-------|-------|
| **Name** | `bfs-api` |
| **Environment** | `Python 3` |
| **Build Command** | `pip install -r requirements.txt` |
| **Start Command** | `uvicorn main:app --host 0.0.0.0 --port $PORT` |

5. Haz clic en **"Create Web Service"**

### Paso 3: Variables de entorno (opcional)

Si deseas conectar el frontend de Vercel con el backend de Render:

1. Copia la URL de tu servicio en Render (ej: `https://bfs-api.onrender.com`)
2. En Vercel, ve a **Settings** > **Environment Variables**
3. Agrega: `NEXT_PUBLIC_API_URL=https://bfs-api.onrender.com`

---

## URLs de la API

### Vercel (Next.js API Route)
```
POST https://tu-proyecto.vercel.app/api/bfs
```

### Render (FastAPI)
```
POST https://tu-servicio.onrender.com/bfs
GET  https://tu-servicio.onrender.com/docs  # Documentacion Swagger
```

---

## Verificar el despliegue

### Test con curl

```bash
# Vercel
curl -X POST https://tu-proyecto.vercel.app/api/bfs \
  -H "Content-Type: application/json" \
  -d '{"estadoInicial": [4,2,3,1], "solucion": [1,2,3,4]}'

# Render
curl -X POST https://tu-servicio.onrender.com/bfs \
  -H "Content-Type: application/json" \
  -d '{"estadoInicial": [4,2,3,1], "solucion": [1,2,3,4]}'
```

### Respuesta esperada

```json
{
  "solucionEncontrada": true,
  "pasos": [
    [4, 2, 3, 1],
    [2, 4, 3, 1],
    [2, 3, 4, 1],
    [2, 3, 1, 4],
    [2, 1, 3, 4],
    [1, 2, 3, 4]
  ],
  "nodosVisitados": 23,
  "nodosExplorados": [...]
}
```

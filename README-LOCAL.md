# Guia de Desarrollo Local

## Requisitos

- Node.js 18+
- Python 3.9+ (solo para el backend de Render)
- pnpm (o npm/yarn)

---

## Frontend Next.js (con API integrada)

### Instalacion

```bash
# Clonar o descargar el proyecto
cd proyecto

# Instalar dependencias
pnpm install
```

### Ejecutar en desarrollo

```bash
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

### Build de produccion

```bash
pnpm build
pnpm start
```

---

## Backend Python (FastAPI)

### Instalacion

```bash
cd backend-render

# Crear entorno virtual
python -m venv venv

# Activar entorno virtual
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt
```

### Ejecutar en desarrollo

```bash
uvicorn main:app --reload --port 8000
```

- API: [http://localhost:8000](http://localhost:8000)
- Documentacion Swagger: [http://localhost:8000/docs](http://localhost:8000/docs)
- ReDoc: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

## Probar la API localmente

### Con curl

```bash
# API Next.js (puerto 3000)
curl -X POST http://localhost:3000/api/bfs \
  -H "Content-Type: application/json" \
  -d '{"estadoInicial": [4,2,3,1], "solucion": [1,2,3,4]}'

# API FastAPI (puerto 8000)
curl -X POST http://localhost:8000/bfs \
  -H "Content-Type: application/json" \
  -d '{"estadoInicial": [4,2,3,1], "solucion": [1,2,3,4]}'
```

### Con Python

```python
import requests

response = requests.post(
    "http://localhost:8000/bfs",
    json={
        "estadoInicial": [4, 2, 3, 1],
        "solucion": [1, 2, 3, 4]
    }
)

print(response.json())
```

### Con JavaScript/fetch

```javascript
const response = await fetch('http://localhost:3000/api/bfs', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    estadoInicial: [4, 2, 3, 1],
    solucion: [1, 2, 3, 4]
  })
});

const data = await response.json();
console.log(data);
```

---

## Estructura de la API

### Request

```json
{
  "estadoInicial": [4, 2, 3, 1],
  "solucion": [1, 2, 3, 4]
}
```

### Response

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
  "nodosExplorados": [[4,2,3,1], [2,4,3,1], ...]
}
```

---

## Algoritmo BFS

El algoritmo de Busqueda en Amplitud (BFS) explora el arbol de estados nivel por nivel:

1. **Estado inicial**: [4, 2, 3, 1]
2. **Operadores disponibles**:
   - Intercambiar posiciones 0 y 1
   - Intercambiar posiciones 1 y 2
   - Intercambiar posiciones 2 y 3
3. **Objetivo**: Encontrar el camino mas corto hasta [1, 2, 3, 4]

### Camino optimo para [4,2,3,1] -> [1,2,3,4]

| Paso | Estado | Operacion |
|------|--------|-----------|
| 0 | [4, 2, 3, 1] | Inicio |
| 1 | [2, 4, 3, 1] | Intercambio pos 0-1 |
| 2 | [2, 3, 4, 1] | Intercambio pos 1-2 |
| 3 | [2, 3, 1, 4] | Intercambio pos 2-3 |
| 4 | [2, 1, 3, 4] | Intercambio pos 1-2 |
| 5 | [1, 2, 3, 4] | Intercambio pos 0-1 |

---

## Solucion de problemas

### Error: Puerto en uso

```bash
# Matar proceso en puerto 3000
npx kill-port 3000

# Matar proceso en puerto 8000
npx kill-port 8000
```

### Error: Modulo no encontrado

```bash
# Frontend
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Backend
pip install -r requirements.txt --force-reinstall
```

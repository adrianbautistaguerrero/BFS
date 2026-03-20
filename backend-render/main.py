"""
Backend API para el algoritmo BFS (Busqueda en Amplitud)
Desplegable en Render

Para ejecutar localmente:
    pip install fastapi uvicorn
    uvicorn main:app --reload --port 8000

Para desplegar en Render:
    1. Crear un nuevo Web Service
    2. Conectar este repositorio
    3. Build Command: pip install -r requirements.txt
    4. Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator
from typing import Optional


# ============================================
# CLASE NODO - Estructura del arbol de busqueda
# ============================================
class Nodo:
    def __init__(self, datos, padre=None):
        self.datos = datos
        self.padre = padre
        self.hijos = []
        self.costo = None

    def get_datos(self):
        return self.datos

    def get_padre(self):
        return self.padre

    def set_padre(self, padre):
        self.padre = padre

    def set_hijos(self, hijos):
        self.hijos = hijos
        for h in hijos:
            h.padre = self

    def get_hijos(self):
        return self.hijos

    def igual(self, nodo):
        return self.datos == nodo.datos

    def en_lista(self, lista_nodos):
        return any(self.igual(n) for n in lista_nodos)

    def __str__(self):
        return str(self.datos)


# ============================================
# ALGORITMO BFS - Busqueda en Amplitud
# ============================================
def busca_solucion_BFS(estado_inicial: list, solucion: list) -> dict:
    """
    Algoritmo de busqueda en amplitud (BFS) para encontrar
    la secuencia de intercambios que transforma el estado inicial
    en la solucion objetivo.
    
    Operadores:
    - Izquierda: Intercambia posiciones 0 y 1
    - Centro: Intercambia posiciones 1 y 2
    - Derecha: Intercambia posiciones 2 y 3
    """
    nodos_visitados = []
    nodos_frontera = []
    nodos_explorados = []
    
    nodo_inicial = Nodo(estado_inicial)
    nodos_frontera.append(nodo_inicial)
    
    while len(nodos_frontera) > 0:
        # FIFO: Primero en entrar, primero en salir
        nodo = nodos_frontera.pop(0)
        nodos_visitados.append(nodo)
        nodos_explorados.append(list(nodo.get_datos()))
        
        # Verificar si es solucion
        if nodo.get_datos() == solucion:
            # Reconstruir el camino
            resultado = []
            nodo_actual = nodo
            while nodo_actual is not None:
                resultado.append(list(nodo_actual.get_datos()))
                nodo_actual = nodo_actual.get_padre()
            
            resultado.reverse()
            
            return {
                "solucionEncontrada": True,
                "pasos": resultado,
                "nodosVisitados": len(nodos_visitados),
                "nodosExplorados": nodos_explorados
            }
        
        dato_nodo = nodo.get_datos()
        
        # Operador Izquierda (Intercambia pos 0 y 1)
        hijo_izq_datos = [dato_nodo[1], dato_nodo[0], dato_nodo[2], dato_nodo[3]]
        hijo_izquierdo = Nodo(hijo_izq_datos)
        hijo_izquierdo.set_padre(nodo)
        
        if not hijo_izquierdo.en_lista(nodos_visitados) and not hijo_izquierdo.en_lista(nodos_frontera):
            nodos_frontera.append(hijo_izquierdo)
        
        # Operador Centro (Intercambia pos 1 y 2)
        hijo_cen_datos = [dato_nodo[0], dato_nodo[2], dato_nodo[1], dato_nodo[3]]
        hijo_central = Nodo(hijo_cen_datos)
        hijo_central.set_padre(nodo)
        
        if not hijo_central.en_lista(nodos_visitados) and not hijo_central.en_lista(nodos_frontera):
            nodos_frontera.append(hijo_central)
        
        # Operador Derecho (Intercambia pos 2 y 3)
        hijo_der_datos = [dato_nodo[0], dato_nodo[1], dato_nodo[3], dato_nodo[2]]
        hijo_derecho = Nodo(hijo_der_datos)
        hijo_derecho.set_padre(nodo)
        
        if not hijo_derecho.en_lista(nodos_visitados) and not hijo_derecho.en_lista(nodos_frontera):
            nodos_frontera.append(hijo_derecho)
        
        nodo.set_hijos([hijo_izquierdo, hijo_central, hijo_derecho])
        
        # Limite de seguridad
        if len(nodos_visitados) > 10000:
            return {
                "solucionEncontrada": False,
                "pasos": [],
                "nodosVisitados": len(nodos_visitados),
                "nodosExplorados": nodos_explorados,
                "error": "Limite de nodos excedido"
            }
    
    return {
        "solucionEncontrada": False,
        "pasos": [],
        "nodosVisitados": len(nodos_visitados),
        "nodosExplorados": nodos_explorados
    }


# ============================================
# API FASTAPI
# ============================================
app = FastAPI(
    title="BFS API",
    description="API para el algoritmo de Busqueda en Amplitud (BFS)",
    version="1.0.0"
)

# Configurar CORS para permitir peticiones desde el frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # En produccion, especificar dominios permitidos
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class BFSRequest(BaseModel):
    estadoInicial: list[int]
    solucion: list[int]
    
    @field_validator('estadoInicial', 'solucion')
    @classmethod
    def validar_array(cls, v):
        if len(v) != 4:
            raise ValueError('El array debe tener exactamente 4 elementos')
        if sorted(v) != [1, 2, 3, 4]:
            raise ValueError('El array debe contener los numeros 1, 2, 3, 4')
        return v


class BFSResponse(BaseModel):
    solucionEncontrada: bool
    pasos: list[list[int]]
    nodosVisitados: int
    nodosExplorados: list[list[int]]
    error: Optional[str] = None


@app.get("/")
def root():
    return {
        "message": "API BFS - Busqueda en Amplitud",
        "version": "1.0.0",
        "endpoints": {
            "POST /api/bfs": "Ejecutar algoritmo BFS",
            "GET /api/bfs": "Informacion del endpoint",
            "GET /health": "Estado de salud del servicio"
        }
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/api/bfs")
def bfs_info():
    return {
        "message": "API BFS - Busqueda en Amplitud",
        "uso": "POST /api/bfs con body: { estadoInicial: [4,2,3,1], solucion: [1,2,3,4] }",
        "descripcion": "Algoritmo de busqueda en amplitud para ordenar arrays mediante intercambios adyacentes",
        "operadores": [
            "Izquierda: Intercambia posiciones 0 y 1",
            "Centro: Intercambia posiciones 1 y 2",
            "Derecha: Intercambia posiciones 2 y 3"
        ]
    }


@app.post("/api/bfs", response_model=BFSResponse)
def ejecutar_bfs(request: BFSRequest):
    try:
        resultado = busca_solucion_BFS(
            list(request.estadoInicial),
            list(request.solucion)
        )
        return resultado
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Para ejecutar localmente
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

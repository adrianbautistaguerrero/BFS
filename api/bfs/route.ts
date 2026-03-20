import { NextResponse } from 'next/server'

interface Nodo {
  datos: number[]
  padre: Nodo | null
  hijos: Nodo[]
}

function crearNodo(datos: number[], padre: Nodo | null = null): Nodo {
  return {
    datos,
    padre,
    hijos: []
  }
}

function igual(nodo1: Nodo, nodo2: Nodo): boolean {
  return JSON.stringify(nodo1.datos) === JSON.stringify(nodo2.datos)
}

function enLista(nodo: Nodo, lista: Nodo[]): boolean {
  return lista.some(n => JSON.stringify(n.datos) === JSON.stringify(nodo.datos))
}

interface BFSResult {
  solucionEncontrada: boolean
  pasos: number[][]
  nodosVisitados: number
  nodosExplorados: number[][]
}

function buscarSolucionBFS(estadoInicial: number[], solucion: number[]): BFSResult {
  const nodosVisitados: Nodo[] = []
  const nodosFrontera: Nodo[] = []
  const nodosExplorados: number[][] = []
  
  const nodoInicial = crearNodo(estadoInicial)
  nodosFrontera.push(nodoInicial)
  
  while (nodosFrontera.length > 0) {
    const nodo = nodosFrontera.shift()!
    nodosVisitados.push(nodo)
    nodosExplorados.push([...nodo.datos])
    
    if (JSON.stringify(nodo.datos) === JSON.stringify(solucion)) {
      // Reconstruir el camino
      const resultado: number[][] = []
      let nodoActual: Nodo | null = nodo
      
      while (nodoActual !== null) {
        resultado.push([...nodoActual.datos])
        nodoActual = nodoActual.padre
      }
      
      resultado.reverse()
      
      return {
        solucionEncontrada: true,
        pasos: resultado,
        nodosVisitados: nodosVisitados.length,
        nodosExplorados
      }
    }
    
    const datoNodo = nodo.datos
    
    // Operador Izquierda (Intercambia pos 0 y 1)
    const hijoIzqDatos = [datoNodo[1], datoNodo[0], datoNodo[2], datoNodo[3]]
    const hijoIzquierdo = crearNodo(hijoIzqDatos, nodo)
    
    if (!enLista(hijoIzquierdo, nodosVisitados) && !enLista(hijoIzquierdo, nodosFrontera)) {
      nodosFrontera.push(hijoIzquierdo)
    }
    
    // Operador Centro (Intercambia pos 1 y 2)
    const hijoCenDatos = [datoNodo[0], datoNodo[2], datoNodo[1], datoNodo[3]]
    const hijoCentral = crearNodo(hijoCenDatos, nodo)
    
    if (!enLista(hijoCentral, nodosVisitados) && !enLista(hijoCentral, nodosFrontera)) {
      nodosFrontera.push(hijoCentral)
    }
    
    // Operador Derecho (Intercambia pos 2 y 3)
    const hijoDerDatos = [datoNodo[0], datoNodo[1], datoNodo[3], datoNodo[2]]
    const hijoDerecho = crearNodo(hijoDerDatos, nodo)
    
    if (!enLista(hijoDerecho, nodosVisitados) && !enLista(hijoDerecho, nodosFrontera)) {
      nodosFrontera.push(hijoDerecho)
    }
    
    nodo.hijos = [hijoIzquierdo, hijoCentral, hijoDerecho]
    
    // Límite de seguridad
    if (nodosVisitados.length > 10000) {
      return {
        solucionEncontrada: false,
        pasos: [],
        nodosVisitados: nodosVisitados.length,
        nodosExplorados
      }
    }
  }
  
  return {
    solucionEncontrada: false,
    pasos: [],
    nodosVisitados: nodosVisitados.length,
    nodosExplorados
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { estadoInicial, solucion } = body
    
    if (!estadoInicial || !solucion) {
      return NextResponse.json(
        { error: 'Se requieren estadoInicial y solucion' },
        { status: 400 }
      )
    }
    
    if (!Array.isArray(estadoInicial) || !Array.isArray(solucion)) {
      return NextResponse.json(
        { error: 'estadoInicial y solucion deben ser arrays' },
        { status: 400 }
      )
    }
    
    if (estadoInicial.length !== 4 || solucion.length !== 4) {
      return NextResponse.json(
        { error: 'Los arrays deben tener exactamente 4 elementos' },
        { status: 400 }
      )
    }
    
    const resultado = buscarSolucionBFS(estadoInicial, solucion)
    
    return NextResponse.json(resultado)
  } catch {
    return NextResponse.json(
      { error: 'Error procesando la solicitud' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'API BFS - Búsqueda en Amplitud',
    uso: 'POST /api/bfs con body: { estadoInicial: [4,2,3,1], solucion: [1,2,3,4] }',
    descripcion: 'Algoritmo de búsqueda en amplitud para ordenar arrays mediante intercambios adyacentes'
  })
}

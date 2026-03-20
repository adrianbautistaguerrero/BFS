'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Play, RotateCcw, ChevronLeft, ChevronRight, Shuffle, Zap } from 'lucide-react'

interface BFSResult {
  solucionEncontrada: boolean
  pasos: number[][]
  nodosVisitados: number
  nodosExplorados: number[][]
}

export function BFSVisualizer() {
  const [estadoInicial, setEstadoInicial] = useState<number[]>([4, 2, 3, 1])
  const [solucion, setSolucion] = useState<number[]>([1, 2, 3, 4])
  const [resultado, setResultado] = useState<BFSResult | null>(null)
  const [pasoActual, setPasoActual] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [inputInicial, setInputInicial] = useState('4,2,3,1')
  const [inputSolucion, setInputSolucion] = useState('1,2,3,4')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isPlaying && resultado && pasoActual < resultado.pasos.length - 1) {
      interval = setInterval(() => {
        setPasoActual(prev => {
          if (prev >= resultado.pasos.length - 1) {
            setIsPlaying(false)
            return prev
          }
          return prev + 1
        })
      }, 800)
    }
    return () => clearInterval(interval)
  }, [isPlaying, resultado, pasoActual])

  const parseInput = (input: string): number[] => {
    return input.split(',').map(n => parseInt(n.trim()))
  }

  const validateInput = (arr: number[]): boolean => {
    if (arr.length !== 4) return false
    if (arr.some(n => isNaN(n))) return false
    const sorted = [...arr].sort()
    const expected = [1, 2, 3, 4]
    return sorted.every((n, i) => n === expected[i])
  }

  const handleSolve = async () => {
    setError(null)
    const inicial = parseInput(inputInicial)
    const sol = parseInput(inputSolucion)

    if (!validateInput(inicial)) {
      setError('Estado inicial debe contener los numeros 1, 2, 3, 4')
      return
    }
    if (!validateInput(sol)) {
      setError('Solucion debe contener los numeros 1, 2, 3, 4')
      return
    }

    setEstadoInicial(inicial)
    setSolucion(sol)
    setIsLoading(true)
    setResultado(null)
    setPasoActual(0)

    try {
      const response = await fetch('/api/bfs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estadoInicial: inicial, solucion: sol })
      })
      const data = await response.json()
      setResultado(data)
    } catch {
      setError('Error al ejecutar el algoritmo')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRandomize = () => {
    const arr = [1, 2, 3, 4]
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    setInputInicial(arr.join(','))
    setResultado(null)
    setPasoActual(0)
  }

  const handleReset = () => {
    setResultado(null)
    setPasoActual(0)
    setIsPlaying(false)
    setError(null)
  }

  const getSwapIndices = (prev: number[], curr: number[]): [number, number] | null => {
    const diffs: number[] = []
    for (let i = 0; i < prev.length; i++) {
      if (prev[i] !== curr[i]) diffs.push(i)
    }
    if (diffs.length === 2) return [diffs[0], diffs[1]]
    return null
  }

  const currentStep = resultado?.pasos[pasoActual]
  const prevStep = pasoActual > 0 ? resultado?.pasos[pasoActual - 1] : null
  const swapIndices = prevStep && currentStep ? getSwapIndices(prevStep, currentStep) : null

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">
            BFS Visualizer
          </h1>
          <p className="text-muted-foreground text-balance">
            Algoritmo de Busqueda en Amplitud para ordenar arrays
          </p>
        </div>

        {/* Configuration Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              Configuracion
            </CardTitle>
            <CardDescription>
              Ingresa el estado inicial y la solucion deseada
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Estado Inicial</label>
                <div className="flex gap-2">
                  <Input
                    value={inputInicial}
                    onChange={(e) => setInputInicial(e.target.value)}
                    placeholder="4,2,3,1"
                    className="font-mono"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleRandomize}
                    title="Aleatorizar"
                  >
                    <Shuffle className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Solucion Objetivo</label>
                <Input
                  value={inputSolucion}
                  onChange={(e) => setInputSolucion(e.target.value)}
                  placeholder="1,2,3,4"
                  className="font-mono"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={handleSolve} disabled={isLoading} className="flex-1">
                {isLoading ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    Buscando...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Resolver BFS
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Visualization */}
        {resultado && resultado.solucionEncontrada && (
          <Card>
            <CardHeader>
              <CardTitle>Visualizacion del Camino</CardTitle>
              <CardDescription>
                Paso {pasoActual + 1} de {resultado.pasos.length} • {resultado.nodosVisitados} nodos explorados
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Array Display */}
              <div className="flex justify-center items-center gap-3 md:gap-4 py-8">
                {currentStep?.map((num, idx) => (
                  <div
                    key={idx}
                    className={`
                      w-16 h-16 md:w-20 md:h-20 rounded-xl flex items-center justify-center
                      text-2xl md:text-3xl font-bold transition-all duration-500
                      ${swapIndices?.includes(idx) 
                        ? 'bg-accent text-accent-foreground scale-110 ring-2 ring-accent ring-offset-2 ring-offset-background' 
                        : 'bg-secondary text-secondary-foreground'}
                      ${num === solucion[idx] ? 'border-2 border-primary' : ''}
                    `}
                    style={{
                      transform: swapIndices?.includes(idx) ? 'translateY(-8px)' : 'translateY(0)'
                    }}
                  >
                    {num}
                  </div>
                ))}
              </div>

              {/* Operation Description */}
              {swapIndices && (
                <div className="text-center text-sm text-muted-foreground">
                  Intercambio en posiciones {swapIndices[0]} y {swapIndices[1]}
                </div>
              )}

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-300 rounded-full"
                    style={{ width: `${((pasoActual + 1) / resultado.pasos.length) * 100}%` }}
                  />
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setPasoActual(0)}
                  disabled={pasoActual === 0}
                >
                  <ChevronLeft className="h-4 w-4" />
                  <ChevronLeft className="h-4 w-4 -ml-2" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setPasoActual(p => Math.max(0, p - 1))}
                  disabled={pasoActual === 0}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="px-6"
                >
                  {isPlaying ? 'Pausar' : 'Reproducir'}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setPasoActual(p => Math.min(resultado.pasos.length - 1, p + 1))}
                  disabled={pasoActual === resultado.pasos.length - 1}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setPasoActual(resultado.pasos.length - 1)}
                  disabled={pasoActual === resultado.pasos.length - 1}
                >
                  <ChevronRight className="h-4 w-4" />
                  <ChevronRight className="h-4 w-4 -ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Solution Steps */}
        {resultado && resultado.solucionEncontrada && (
          <Card>
            <CardHeader>
              <CardTitle>Todos los Pasos</CardTitle>
              <CardDescription>
                Secuencia completa de la solucion encontrada
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {resultado.pasos.map((paso, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setPasoActual(idx)
                      setIsPlaying(false)
                    }}
                    className={`
                      px-3 py-2 rounded-lg font-mono text-sm transition-all
                      ${idx === pasoActual 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}
                    `}
                  >
                    [{paso.join(', ')}]
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* No Solution */}
        {resultado && !resultado.solucionEncontrada && (
          <Card className="border-destructive">
            <CardContent className="pt-6 text-center">
              <p className="text-destructive font-medium">
                No se encontro solucion en {resultado.nodosVisitados} nodos explorados
              </p>
            </CardContent>
          </Card>
        )}

        {/* Expected Output */}
        <Card>
          <CardHeader>
            <CardTitle>Salida Esperada</CardTitle>
            <CardDescription>
              Camino optimo desde [4, 2, 3, 1] hasta [1, 2, 3, 4]
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-secondary rounded-lg overflow-x-auto">
              <pre className="text-sm font-mono text-secondary-foreground">
{`[
  [4, 2, 3, 1],
  [2, 4, 3, 1],
  [2, 3, 4, 1],
  [2, 3, 1, 4],
  [2, 1, 3, 4],
  [1, 2, 3, 4]
]`}
              </pre>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

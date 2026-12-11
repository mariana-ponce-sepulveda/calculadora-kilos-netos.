import { useState } from 'react'
import {
  Scale,
  Package,
  Calculator as CalculatorIcon,
  Trash2,
  Copy,
  CheckCheck,
  AlertTriangle,
} from 'lucide-react'

const TARA_POR_CAJA = 0.35 // kg

interface Resultado {
  bruto: number
  cajas: number
  taraPorCaja: number
  taraTotal: number
  neto: number
}

function formatES(value: number): string {
  return value.toFixed(3).replace('.', ',')
}

export default function Calculator() {
  const [bruto, setBruto] = useState('')
  const [cajas, setCajas] = useState('')
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [error, setError] = useState('')
  const [copiado, setCopiado] = useState(false)

  function validar(): string | null {
    const brutoNum = parseFloat(bruto.replace(',', '.'))
    const cajasNum = parseInt(cajas, 10)

    if (bruto.trim() === '' || cajas.trim() === '') {
      return 'Por favor, completa todos los campos antes de calcular.'
    }
    if (isNaN(brutoNum) || isNaN(cajasNum)) {
      return 'Los valores ingresados no son números válidos.'
    }
    if (brutoNum < 0) {
      return 'Los kilos brutos no pueden ser negativos.'
    }
    if (cajasNum < 0) {
      return 'La cantidad de cajas no puede ser negativa.'
    }
    if (!Number.isInteger(cajasNum) || cajasNum !== parseFloat(cajas)) {
      return 'La cantidad de cajas debe ser un número entero.'
    }
    const taraTotal = cajasNum * TARA_POR_CAJA
    if (taraTotal > brutoNum) {
      return `La tara total (${formatES(taraTotal)} kg) supera los kilos brutos ingresados. Verifica los datos.`
    }
    return null
  }

  function calcular() {
    setCopiado(false)
    const mensajeError = validar()
    if (mensajeError) {
      setError(mensajeError)
      setResultado(null)
      return
    }

    const brutoNum = parseFloat(bruto.replace(',', '.'))
    const cajasNum = parseInt(cajas, 10)
    const taraTotal = Math.round(cajasNum * TARA_POR_CAJA * 1000) / 1000
    const neto = Math.round((brutoNum - taraTotal) * 1000) / 1000

    setError('')
    setResultado({
      bruto: brutoNum,
      cajas: cajasNum,
      taraPorCaja: TARA_POR_CAJA,
      taraTotal,
      neto,
    })
  }

  function limpiar() {
    setBruto('')
    setCajas('')
    setResultado(null)
    setError('')
    setCopiado(false)
  }

  async function copiarResultado() {
    if (!resultado) return
    const texto =
      `CALCULADORA DE KILOS NETOS\n` +
      `──────────────────────────\n` +
      `Peso bruto:        ${formatES(resultado.bruto)} kg\n` +
      `Cantidad de cajas: ${resultado.cajas}\n` +
      `Tara por caja:     ${formatES(resultado.taraPorCaja)} kg\n` +
      `Descuento total:   ${formatES(resultado.taraTotal)} kg\n` +
      `──────────────────────────\n` +
      `PESO NETO:         ${formatES(resultado.neto)} kg`

    try {
      await navigator.clipboard.writeText(texto)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 3000)
    } catch {
      // fallback silencioso
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex flex-col items-center justify-start py-10 px-4">
      {/* Encabezado */}
      <header className="text-center mb-8 max-w-xl w-full">
        <div className="flex items-center justify-center gap-3 mb-3">
          <div className="bg-blue-600 text-white p-3 rounded-2xl shadow-md">
            <Scale size={32} />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-blue-800 leading-tight">
            Calculadora de Kilos Netos
          </h1>
        </div>
        <p className="text-blue-500 text-base sm:text-lg">
          Calcula el peso neto descontando automáticamente la tara de tus cajas.
        </p>
      </header>

      {/* Tarjeta principal */}
      <main className="w-full max-w-xl bg-white rounded-3xl shadow-xl border border-blue-100 overflow-hidden">

        {/* Formulario */}
        <section className="p-6 sm:p-8 space-y-5">
          {/* Kilos brutos */}
          <div>
            <label className="block text-sm font-semibold text-blue-700 mb-1.5">
              Kilos brutos <span className="font-normal text-blue-400">(kilo que da pesa)</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Scale size={20} className="text-blue-400" />
              </div>
              <input
                type="number"
                min="0"
                step="0.001"
                placeholder="Ej: 250,000"
                value={bruto}
                onChange={(e) => { setBruto(e.target.value); setError('') }}
                className="w-full pl-11 pr-4 py-4 text-lg border-2 border-blue-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition placeholder-gray-300 text-gray-800"
              />
            </div>
          </div>

          {/* Cantidad de cajas */}
          <div>
            <label className="block text-sm font-semibold text-blue-700 mb-1.5">
              Cantidad de cajas
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Package size={20} className="text-blue-400" />
              </div>
              <input
                type="number"
                min="0"
                step="1"
                placeholder="Ej: 20"
                value={cajas}
                onChange={(e) => { setCajas(e.target.value); setError('') }}
                className="w-full pl-11 pr-4 py-4 text-lg border-2 border-blue-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition placeholder-gray-300 text-gray-800"
              />
            </div>
          </div>

          {/* Tara fija (informativo) */}
          <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
            <Package size={16} className="text-blue-400 shrink-0" />
            <span className="text-sm text-blue-600">
              Tara fija por caja: <strong>0,350 kg</strong> (350 g)
            </span>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              <AlertTriangle size={20} className="text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Botones de acción */}
          <div className="flex gap-3 pt-1">
            <button
              onClick={calcular}
              className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-base py-4 rounded-xl shadow-md transition-all duration-150"
            >
              <CalculatorIcon size={20} />
              Calcular
            </button>
            <button
              onClick={limpiar}
              className="flex items-center justify-center gap-2 bg-white hover:bg-red-50 active:bg-red-100 text-red-500 border-2 border-red-200 font-semibold text-base px-5 py-4 rounded-xl transition-all duration-150"
              title="Limpiar campos"
            >
              <Trash2 size={20} />
              Limpiar
            </button>
          </div>
        </section>

        {/* Resultado */}
        {resultado && (
          <section className="border-t border-blue-100 bg-blue-50 p-6 sm:p-8 space-y-5">
            <h2 className="text-lg font-bold text-blue-800 tracking-wide uppercase">
              Resultado del cálculo
            </h2>

            {/* Desglose */}
            <div className="bg-white rounded-2xl border border-blue-100 divide-y divide-blue-50 shadow-sm">
              <Row
                label="Peso bruto ingresado (kilo que da pesa)"
                value={`${formatES(resultado.bruto)} kg`}
                valueClass="text-gray-700"
              />
              <Row
                label="Cantidad de cajas"
                value={`${resultado.cajas}`}
                valueClass="text-gray-700"
              />
              <Row
                label="Tara por caja"
                value={`${formatES(resultado.taraPorCaja)} kg`}
                valueClass="text-gray-700"
              />
              <Row
                label="Descuento total de tara"
                value={`− ${formatES(resultado.taraTotal)} kg`}
                valueClass="text-red-500 font-semibold"
                highlight
              />
            </div>

            {/* Peso neto destacado */}
            <div className="bg-blue-600 rounded-2xl p-6 text-center shadow-lg">
              <p className="text-blue-100 text-sm font-medium uppercase tracking-widest mb-1">
                Peso neto final (kilos a pagar)
              </p>
              <p className="text-white text-5xl sm:text-6xl font-extrabold tracking-tight">
                {formatES(resultado.neto)}
              </p>
              <p className="text-blue-200 text-xl font-semibold mt-1">kilogramos</p>
            </div>

            {/* Botón copiar */}
            <button
              onClick={copiarResultado}
              className={`w-full flex items-center justify-center gap-2 font-semibold text-base py-4 rounded-xl border-2 transition-all duration-200 ${
                copiado
                  ? 'bg-green-50 border-green-400 text-green-700'
                  : 'bg-white border-blue-300 text-blue-700 hover:bg-blue-50'
              }`}
            >
              {copiado ? (
                <>
                  <CheckCheck size={20} />
                  ¡Resultado copiado!
                </>
              ) : (
                <>
                  <Copy size={20} />
                  Copiar resultado
                </>
              )}
            </button>
          </section>
        )}
      </main>

      {/* Pie */}
      <footer className="mt-8 text-center text-xs text-blue-300">
        Tara fija: 0,350 kg por caja · Resultados con tres decimales
      </footer>
    </div>
  )
}

interface RowProps {
  label: string
  value: string
  valueClass?: string
  highlight?: boolean
}

function Row({ label, value, valueClass = '', highlight = false }: RowProps) {
  return (
    <div className={`flex items-center justify-between px-4 py-3 ${highlight ? 'bg-red-50' : ''}`}>
      <span className="text-sm text-gray-500">{label}</span>
      <span className={`text-sm font-medium ${valueClass}`}>{value}</span>
    </div>
  )
}

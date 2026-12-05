import React from "react"

const Hero = () => {
  return (
    <div className="bg-gradient-to-r from-green-950 via-green-900 to-green-800 text-white py-5 sm:py-6 border-b-4 border-orange-500">
      <div className="content-container flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <div>
          <div className="inline-flex items-center justify-center md:justify-start gap-1.5 text-[11px] sm:text-xs font-black uppercase tracking-wider text-amber-300 mb-1">
            <span>🛒</span> TODO PARA TU HOGAR O TU NEGOCIO
          </div>
          <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight leading-tight">
            <span className="text-orange-400">MAX AHORRO</span>{" "}
            <span className="text-white">MAYORISTA</span>{" "}
            <span className="block sm:inline text-xs sm:text-sm font-bold italic text-amber-300 sm:ml-1 mt-0.5 sm:mt-0">
              — ¡Tu aliado!
            </span>
          </h1>
          <p className="text-[11px] sm:text-xs text-green-100 mt-1 font-medium">
            La Canasta Familiar • Abarrotes y Bebidas • Aseo y Más •{" "}
            <strong className="text-amber-300">Precios Bajos Siempre</strong>
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto shrink-0">
          <div className="bg-amber-400 text-green-950 px-3 py-1.5 rounded-xl text-center shadow">
            <div className="text-[11px] sm:text-xs font-black leading-tight">
              DETAL PERSONAS • MAYORISTA TIENDAS
            </div>
            <div className="text-[10px] font-bold">
              Sin unidades mínimas • Precios Bajos Siempre
            </div>
          </div>
          <a
            href="https://wa.me/573207887306?text=Hola%20Max%20Ahorro%20Mayorista%2C%20quisiera%20hacer%20un%20pedido"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 rounded-xl text-xs font-black bg-orange-500 hover:bg-orange-400 text-white transition flex items-center justify-center gap-1.5 shadow-md whitespace-nowrap"
          >
            <span>🛵 Domicilios 320 788 7306</span>
          </a>
        </div>
      </div>
    </div>
  )
}

export default Hero

import React from "react"

const Hero = () => {
  return (
    <div className="bg-gradient-to-r from-green-950 via-green-900 to-green-800 text-white py-6 border-b-4 border-orange-500">
      <div className="content-container flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-300 mb-1">
            <span>🛒</span> TODO PARA TU HOGAR O TU NEGOCIO
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            <span className="text-orange-400">MAX AHORRO</span>{" "}
            <span className="text-white">MAYORISTA</span>{" "}
            <span className="text-sm font-bold italic text-amber-300 ml-1">— ¡Tu aliado!</span>
          </h1>
          <p className="text-xs text-green-100 mt-1 font-medium">
            La Canasta Familiar • Abarrotes y Bebidas • Aseo y Más • <strong className="text-amber-300">Precios Bajos Siempre</strong>
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-amber-400 text-green-950 px-3 py-1.5 rounded-xl text-center shadow">
            <div className="text-xs font-black leading-tight">DETAL PERSONAS • MAYORISTA TIENDAS</div>
            <div className="text-[10px] font-bold">Sin unidades mínimas • Precios Bajos Siempre</div>
          </div>
          <a
            href="https://wa.me/573207887306?text=Hola%20Max%20Ahorro%20Mayorista%2C%20quisiera%20hacer%20un%20pedido"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 rounded-xl text-xs font-black bg-orange-500 hover:bg-orange-400 text-white transition flex items-center gap-1.5 shadow-md"
          >
            <span>🛵 Domicilios 320 788 7306</span>
          </a>
        </div>
      </div>
    </div>
  )
}

export default Hero

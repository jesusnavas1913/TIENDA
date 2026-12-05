import React from "react"

const BRANCHES = [
  {
    city: "Sede Principal",
    name: "MAX AHORRO MAYORISTA — ¡Tu aliado!",
    address: "Todo para tu hogar o tu negocio • Por Mayor y al Detal",
    hours: "Lunes a Sábado: 6:00 AM - 8:30 PM | Domingos y Festivos: 7:00 AM - 4:00 PM",
    coverage:
      "Juan Mina, Cuatro Bocas, Guaimaral - Paluato, Tubará - Bajo La Habana, Playa Tubará, Playa Mendoza - Palmarito, Caño Dulce - Puerto Caimán",
    phone: "+57 320 788 7306",
    type: "¡Más cerca de ti, siempre!",
    mapEmbed:
      "https://www.openstreetmap.org/export/embed.html?bbox=-75.15%2C10.82%2C-74.80%2C11.02&layer=mapnik&marker=10.90%2C-74.98",
  },
]

const COVERAGE_ZONES = [
  "Juan Mina",
  "Cuatro Bocas",
  "Guaimaral - Paluato",
  "Tubará - Bajo La Habana",
  "Playa Tubará",
  "Playa Mendoza - Palmarito",
  "Caño Dulce - Puerto Caimán",
]

const StoreLocatorColombia = () => {
  return (
    <section
      id="mapa-sedes-colombia"
      className="w-full bg-white border-t border-slate-200 py-8 sm:py-14"
    >
      <div className="content-container">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-7 sm:mb-10">
          <div>
            <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-900 border border-orange-300 px-3 py-1 rounded-full text-[11px] sm:text-xs font-extrabold uppercase tracking-wider mb-2">
              📍 Zonas de Cobertura • Max Ahorro Mayorista
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-green-950 leading-tight">
              Domicilios Directos a tu Hogar o Negocio
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-1 max-w-2xl">
              ¡Más cerca de ti, siempre! Atendemos pedidos al <strong>por mayor y al detal</strong> con cobertura directa en:
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {COVERAGE_ZONES.map((z) => (
                <span
                  key={z}
                  className="bg-green-800 text-amber-300 text-xs font-bold px-3 py-1 rounded-full shadow-sm"
                >
                  📍 {z}
                </span>
              ))}
            </div>
          </div>

          {/* Colombian Payment Methods Badge */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col gap-1.5 shrink-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Medios de Pago en Colombia:
            </span>
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
              <span className="bg-purple-900 text-white px-2.5 py-1 rounded-lg">
                📱 Nequi
              </span>
              <span className="bg-rose-600 text-white px-2.5 py-1 rounded-lg">
                📲 Daviplata
              </span>
              <span className="bg-blue-700 text-white px-2.5 py-1 rounded-lg">
                🏦 PSE / Bancolombia
              </span>
              <span className="bg-emerald-700 text-white px-2.5 py-1 rounded-lg">
                💵 Efectivo Contraentrega
              </span>
            </div>
          </div>
        </div>

        {/* Branches & Interactive Maps Grid */}
        <div className="grid grid-cols-1 max-w-3xl mx-auto gap-6">
          {BRANCHES.map((branch) => (
            <div
              key={branch.city}
              className="rounded-3xl border border-slate-200 bg-slate-50/60 overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col"
            >
              {/* Interactive OpenStreetMap Iframe */}
              <div className="relative h-48 sm:h-56 w-full bg-slate-200 border-b border-slate-200">
                <iframe
                  title={`Mapa ${branch.city}`}
                  src={branch.mapEmbed}
                  className="w-full h-full border-0"
                  loading="lazy"
                />
                <div className="absolute top-2.5 inset-x-2.5 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none">
                  <span className="bg-slate-900/90 text-white text-[10px] sm:text-xs font-extrabold px-2.5 sm:px-3 py-1 rounded-full backdrop-blur-md">
                    📍 {branch.city}
                  </span>
                  <span className="bg-emerald-600 text-white text-[10px] sm:text-[11px] font-bold px-2.5 py-1 rounded-full shadow">
                    {branch.type}
                  </span>
                </div>
              </div>

              {/* Branch Details */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {branch.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 flex items-center gap-2">
                    <span>🏢</span>
                    <span>
                      <strong>Dirección:</strong> {branch.address}
                    </span>
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 flex items-center gap-2">
                    <span>🕒</span>
                    <span>
                      <strong>Horario:</strong> {branch.hours}
                    </span>
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 flex items-center gap-2">
                    <span>🛵</span>
                    <span>
                      <strong>Zonas de Domicilio:</strong> {branch.coverage}
                    </span>
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-bold text-slate-700 text-center sm:text-left">
                    📞 {branch.phone}
                  </span>
                  <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${branch.address}, ${branch.city}, Colombia`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-extrabold bg-white hover:bg-slate-900 text-slate-800 hover:text-white border border-slate-300 px-3 py-2 sm:py-1.5 rounded-xl transition-colors text-center"
                    >
                      🗺️ Cómo llegar
                    </a>
                    <a
                      href={`https://wa.me/573207887306?text=${encodeURIComponent(
                        `Hola Max Ahorro Mayorista, quiero hacer un pedido a domicilio`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-extrabold bg-orange-500 hover:bg-orange-400 text-white px-3 py-2 sm:py-1.5 rounded-xl transition-colors text-center"
                    >
                      💬 WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default StoreLocatorColombia


/**
 * Mapa pequeno de um lugar, na página dele: selo no lugar e nos vizinhos.
 * Depende de `window`: importe com next/dynamic({ ssr: false }), como em components/lugares/OndeFica.js.
 */
import { Marker, Popup } from 'react-leaflet'
import Link from 'next/link'
import MapaBase from './MapaBase'
import { iconeLugar } from './icones'
import { hrefLugar } from '../../lib/lugarLinks'

export default function MapaLugar({ lugar, proximos = [], className }) {
  return (
    <MapaBase
      centro={[lugar.latitude, lugar.longitude]}
      zoom={13}
      rolarComRoda={false}
      arrastarComDedo={false}
      rotulo={`Mapa: ${lugar.nome}`}
      className={className}
    >
      {proximos.map((l) => (
        <Marker key={`${l.tipo}:${l.slug}`} position={[l.latitude, l.longitude]} icon={iconeLugar(l.tipo)} title={l.nome} alt={l.nome}>
          <Popup>
            <strong className="font-serif text-base">{l.nome}</strong>
            <Link href={hrefLugar(l)} className="block mt-2 text-sm">Conhecer →</Link>
          </Popup>
        </Marker>
      ))}
      <Marker
        position={[lugar.latitude, lugar.longitude]}
        icon={iconeLugar(lugar.tipo, 40)}
        title={lugar.nome}
        alt={lugar.nome}
        zIndexOffset={500}
      >
        <Popup>
          <strong className="font-serif text-base">{lugar.nome}</strong>
          {lugar.local && <span className="block mt-1 text-sm">{lugar.local}</span>}
        </Popup>
      </Marker>
    </MapaBase>
  )
}

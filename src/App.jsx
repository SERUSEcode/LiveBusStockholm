import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './App.css'

const busIcon = L.divIcon({
  className: 'bus-marker',
  html: '<div class="bus-marker__dot"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

function App() {
  const [vehicles, setVehicles] = useState([])
  const [operator, setOperator] = useState('sl')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let isCancelled = false

    async function loadVehicles() {
      setLoading(true)
      try {
        const response = await fetch(`/api/vehicles?operator=${operator}`)
        const payload = await response.json()
        if (!isCancelled) {
          setVehicles(payload.vehicles || [])
          setError(payload.error || null)
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.message)
        }
      } finally {
        if (!isCancelled) {
          setLoading(false)
        }
      }
    }

    loadVehicles()
    const intervalId = window.setInterval(loadVehicles, 8000)

    return () => {
      isCancelled = true
      window.clearInterval(intervalId)
    }
  }, [operator])

  const center = useMemo(() => [59.3293, 18.0686], [])

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Live public transport</p>
          <h1>Stockholm buses on a live map</h1>
          <p className="subtitle">
            Powered by Trafiklab GTFS-Realtime vehicle positions for the selected operator.
          </p>
        </div>
        <label className="operator-picker">
          <span>Operator</span>
          <select value={operator} onChange={(event) => setOperator(event.target.value)}>
            <option value="sl">SL</option>
            <option value="ul">UL</option>
            <option value="vt">Västtrafik</option>
            <option value="skane">Skånetrafiken</option>
          </select>
        </label>
      </header>

      <div className="status-bar">
        <span>{loading ? 'Refreshing…' : 'Live updates every 8s'}</span>
        <span>{vehicles.length} buses visible</span>
      </div>

      {error ? <p className="error">{error}</p> : null}

      <div className="map-card">
        <MapContainer center={center} zoom={11} scrollWheelZoom className="map" maxZoom={18}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {vehicles.map((vehicle) => (
            <Marker
              key={vehicle.id}
              position={[vehicle.latitude, vehicle.longitude]}
              icon={busIcon}
            >
              <Popup>
                <strong>{vehicle.label || 'Bus'}</strong>
                <br />
                Route: {vehicle.routeId || 'Unknown'}
                <br />
                Trip: {vehicle.tripId || 'Unknown'}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}

export default App

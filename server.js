import express from 'express'
import cors from 'cors'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const { transit_realtime: { FeedMessage } } = require('gtfs-realtime-bindings')

const app = express()
const port = process.env.PORT || 3001
const apiKey = process.env.TRAFIKLAB_API_KEY || '5bbc682ecb76461e9431f279f322bf3c'

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.get('/api/vehicles', async (req, res) => {
  const operator = req.query.operator || 'sl'
  const targetUrl = `https://opendata.samtrafiken.se/gtfs-rt/${operator}/VehiclePositions.pb?key=${apiKey}`

  try {
    const response = await fetch(targetUrl, {
      headers: {
        Accept: 'application/x-protobuf',
        'User-Agent': 'LiveBusStockholm/1.0',
      },
    })

    if (!response.ok) {
      throw new Error(`Trafiklab request failed with ${response.status}: ${response.statusText}`)
    }

    const buffer = Buffer.from(await response.arrayBuffer())
    const feed = FeedMessage.decode(buffer)

    const vehicles = (feed.entity || [])
      .filter((entity) => entity.vehicle?.position)
      .map((entity) => {
        const position = entity.vehicle.position
        const trip = entity.vehicle.trip || {}
        const vehicle = entity.vehicle.vehicle || {}

        return {
          id: entity.id,
          tripId: trip.tripId || null,
          routeId: trip.routeId || null,
          label: vehicle.label || null,
          latitude: position.latitude,
          longitude: position.longitude,
          bearing: position.bearing || null,
          speed: position.speed || null,
          timestamp: position.timestamp || null,
          currentStopSequence: trip.currentStopSequence || null,
          occupancyStatus: entity.vehicle.occupancyStatus || null,
        }
      })
      .filter((vehicle) => Number.isFinite(vehicle.latitude) && Number.isFinite(vehicle.longitude))

    res.json({
      operator,
      count: vehicles.length,
      vehicles,
      timestamp: Date.now(),
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      operator,
      count: 0,
      vehicles: [],
      error: error.message,
    })
  }
})

app.listen(port, () => {
  console.log(`Live bus proxy listening on http://localhost:${port}`)
})

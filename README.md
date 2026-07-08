# LiveBusStockholm

A simple React + Express app that shows live bus positions on a map using Trafiklab GTFS-Realtime vehicle positions.

## Features

- React frontend with Leaflet map
- Express backend proxy that decodes GTFS-Realtime protobuf vehicle positions
- Live polling every 8 seconds
- Operator selector for multiple Trafiklab regions
- Vite proxy configuration so frontend `/api` requests route to the backend

## Getting started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the backend proxy:
   ```bash
   node server.js
   ```
3. Start the frontend:
   ```bash
   npm run dev
   ```
4. Open the app in your browser:
   - `http://localhost:5173`

## Default API key

The project currently includes the default key from the prompt in `server.js`.
For production use, set a real Trafiklab key instead:

```bash
set TRAFIKLAB_API_KEY=your_key_here
node server.js
```

## API endpoints

- `GET /api/health` — proxy health check
- `GET /api/vehicles?operator=sl` — live SL vehicle positions

## Notes

- The frontend uses `vite.config.js` to proxy `/api` calls to `http://localhost:3001`
- If the map shows no buses, verify the backend proxy is running and the operator is supported

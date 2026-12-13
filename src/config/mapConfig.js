// ============================================================================
// CONSTANTES DE DIMENSIONES Y TILES DEL MAPA
// Si cambias la imagen del mapa en el futuro:
// 1. Coloca la imagen nueva en `map-source/`
// 2. Ejecuta: npm run generate-tiles map-source/tu-nuevo-mapa.jpg
// 3. Actualiza las 3 constantes de abajo con los valores que imprima el script.
// ============================================================================
export const MAP_IMAGE_WIDTH = 5775
export const MAP_IMAGE_HEIGHT = 7900
export const MAP_MAX_NATIVE_ZOOM = 5
export const MAP_TILE_SIZE = 256
export const MAP_TILES_URL = '/maps/tiles/{z}/{x}/{y}.webp'

export const MAP_CONFIG = {
  name: 'Leonida',
  subtitle: 'Mapa personal GTA 6',
  width: MAP_IMAGE_WIDTH,
  height: MAP_IMAGE_HEIGHT,
  tileSize: MAP_TILE_SIZE,
  maxNativeZoom: MAP_MAX_NATIVE_ZOOM,
  // En Leaflet CRS.Simple los límites se definen como [[0, 0], [ALTO, ANCHO]]
  bounds: [
    [0, 0],
    [MAP_IMAGE_HEIGHT, MAP_IMAGE_WIDTH],
  ],
  minZoom: 0,
  maxZoom: MAP_MAX_NATIVE_ZOOM + 2,
  focusZoom: Math.max(2, MAP_MAX_NATIVE_ZOOM - 1),
  tilesUrl: MAP_TILES_URL,
}

export const CATEGORIES = [
  {
    id: 'landmark',
    group: 'Lugares',
    label: 'Punto de Interés / Landmark',
    color: '#38bdf8',
    bgGlow: 'rgba(56, 189, 248, 0.25)',
    icon: 'Compass',
  },
  {
    id: 'mission',
    group: 'Historia y Eventos',
    label: 'Misión / Evento',
    color: '#facc15',
    bgGlow: 'rgba(250, 204, 21, 0.25)',
    icon: 'Flag',
  },
  {
    id: 'collectible',
    group: 'Coleccionables',
    label: 'Coleccionable / Oculto',
    color: '#c084fc',
    bgGlow: 'rgba(192, 132, 252, 0.25)',
    icon: 'Sparkles',
  },
  {
    id: 'weapon',
    group: 'Equipamiento',
    label: 'Arma / Botín',
    color: '#fb7185',
    bgGlow: 'rgba(251, 113, 133, 0.25)',
    icon: 'Crosshair',
  },
  {
    id: 'vehicle',
    group: 'Transporte',
    label: 'Vehículo / Garaje',
    color: '#34d399',
    bgGlow: 'rgba(52, 211, 153, 0.25)',
    icon: 'Car',
  },
  {
    id: 'shop',
    group: 'Servicios',
    label: 'Tienda / Propiedad',
    color: '#fb923c',
    bgGlow: 'rgba(251, 146, 60, 0.25)',
    icon: 'ShoppingBag',
  },
  {
    id: 'secret',
    group: 'Secretos',
    label: 'Easter Egg / Misterio',
    color: '#2dd4bf',
    bgGlow: 'rgba(45, 212, 191, 0.25)',
    icon: 'Eye',
  },
  {
    id: 'custom',
    group: 'Personal',
    label: 'Nota Personal',
    color: '#f472b6',
    bgGlow: 'rgba(244, 114, 182, 0.25)',
    icon: 'MapPin',
  },
]

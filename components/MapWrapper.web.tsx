
// Componentes mock para web
const MockMapView = ({ children, ...props }: any) => null;
const MockMarker = (props: any) => null;
const MockPolygon = (props: any) => null;

// Exporta componentes mock na web
export const MapView = MockMapView;
export const Marker = MockMarker;
export const Polygon = MockPolygon;
export const MapPressEvent = null;
export const LatLng = null;
export const isMapSupported = false;
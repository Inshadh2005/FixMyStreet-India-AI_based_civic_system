import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { Crosshair, Loader2, Search } from "lucide-react";

// Robust Inline SVG Marker to completely bypass asset URL loading errors!
const pinIcon = L.divIcon({
  html: `
    <div class="flex items-center justify-center">
      <span class="text-3xl filter drop-shadow-md">📍</span>
    </div>
  `,
  className: "custom-marker",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
});

interface LocationPickerProps {
  onLocationSelect: (loc: {
    lat: number;
    lng: number;
    address: string;
    ward: string;
    pincode: string;
    city: string;
  }) => void;
  initialLocation?: { lat: number; lng: number } | null;
}

// Controller component to center map on state change
function MapCenterController({ position }: { position: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView(position, 16);
    }
  }, [position, map]);
  return null;
}

// Event handler for tap selection
function MapTapHandler({ onMapClick }: { onMapClick: (latlng: L.LatLng) => void }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });
  return null;
}

export default function LocationPicker({ onLocationSelect, initialLocation }: LocationPickerProps) {
  const defaultLat = 12.9716; // default Bangalore
  const defaultLng = 77.5946;

  const [position, setPosition] = useState<[number, number]>(
    initialLocation ? [initialLocation.lat, initialLocation.lng] : [defaultLat, defaultLng]
  );
  const [address, setAddress] = useState("Tap map to select location");
  const [isLoading, setIsLoading] = useState(false);
  const [ward, setWard] = useState("");
  const [city, setCity] = useState("Bangalore");
  const [pincode, setPincode] = useState("");

  const reverseGeocode = async (lat: number, lng: number) => {
    setIsLoading(true);
    setAddress("Resolving address...");
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en`
      );
      if (!response.ok) throw new Error();
      const data = await response.json();
      
      const addr = data.display_name || "Custom Pin Location";
      const userWard = data.address?.suburb || data.address?.neighbourhood || data.address?.village || "Ward 42";
      const userCity = data.address?.city || data.address?.town || data.address?.county || "Bangalore";
      const userPincode = data.address?.postcode || "560001";

      setAddress(addr);
      setWard(userWard);
      setCity(userCity);
      setPincode(userPincode);

      onLocationSelect({
        lat,
        lng,
        address: addr,
        ward: userWard,
        pincode: userPincode,
        city: userCity,
      });
    } catch (err) {
      const fallbackAddr = `Custom Pin (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
      setAddress(fallbackAddr);
      onLocationSelect({
        lat,
        lng,
        address: fallbackAddr,
        ward: "Custom Ward",
        pincode: "560001",
        city: "Bangalore",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleMapClick = (latlng: L.LatLng) => {
    const nextPos: [number, number] = [latlng.lat, latlng.lng];
    setPosition(nextPos);
    reverseGeocode(latlng.lat, latlng.lng);
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextPos: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setPosition(nextPos);
        reverseGeocode(pos.coords.latitude, pos.coords.longitude);
      },
      (error) => {
        setIsLoading(false);
        alert(`Geolocation failed: ${error.message}. Please tap on the map manually.`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePositionChange = (latlng: any) => {
    setPosition(latlng);
    reverseGeocode(latlng.lat, latlng.lng);
  };

  // Perform a reverse-geocode on default mount if custom position isn't set yet
  useEffect(() => {
    if (initialLocation) {
      reverseGeocode(initialLocation.lat, initialLocation.lng);
    } else {
      reverseGeocode(defaultLat, defaultLng);
    }
  }, []);

  return (
    <div className="space-y-4" id="leaflet-location-picker">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={useCurrentLocation}
          id="use-current-location-btn"
          disabled={isLoading}
          className="flex-1 flex items-center justify-center gap-2 py-3 bg-orange-50 border-2 border-orange-200 hover:bg-orange-100 text-orange-700 rounded-2xl font-semibold text-sm transition-all disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="animate-spin" size={18} />
          ) : (
            <Crosshair size={18} className="text-orange-600 stroke-[2.5]" />
          )}
          Use Current GPS Location
        </button>
      </div>

      <div className="relative h-64 w-full rounded-2xl overflow-hidden border border-gray-200 shadow-inner z-10">
        <MapContainer
          center={position}
          zoom={15}
          className="w-full h-full"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={position} icon={pinIcon} />
          <MapCenterController position={position} />
          <MapTapHandler onMapClick={handleMapClick} />
        </MapContainer>
      </div>

      <div className="bg-gray-50 border border-gray-100 p-3.5 rounded-2xl flex flex-col gap-1 shadow-sm">
        <span className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">Selected Address</span>
        <p className="text-xs text-gray-700 font-medium leading-relaxed leading-snug">
          {isLoading ? "Retrieving map details..." : address}
        </p>
        {!isLoading && ward && (
          <div className="mt-1 flex flex-wrap gap-1.5">
            <span className="bg-orange-100 text-orange-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
              📍 {ward}
            </span>
            <span className="bg-blue-100 text-blue-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
              🏙️ {city}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import { ReportDocument, IssueSeverity } from "../../types";
import { getCategoryEmoji, getStatusBadgeStyles } from "../../utils/helpers";
import { Link } from "react-router-dom";

// Helper to create clean custom emoji pins
function createEmojiIcon(emoji: string, status: string): L.DivIcon {
  const borderColors: Record<string, string> = {
    open: "border-red-500 bg-red-50",
    acknowledged: "border-blue-500 bg-blue-50",
    in_progress: "border-amber-500 bg-amber-50",
    resolved: "border-green-500 bg-green-50",
  };
  const colorClass = borderColors[status] || "border-gray-500 bg-white";

  return L.divIcon({
    html: `
      <div class="relative w-10 h-10 flex items-center justify-center rounded-full border-2 ${colorClass} shadow-md transition-transform duration-200 active:scale-90 hover:z-50">
        <span class="text-xl">${emoji}</span>
        <div class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 border-r border-b ${colorClass.split(" ")[0]} bg-inherit"></div>
      </div>
    `,
    className: "custom-marker",
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40]
  });
}

// Controller component to center map on state change
function MapViewCenterController({ center }: { center: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, 12);
    }
  }, [center, map]);
  return null;
}

interface ReportMapProps {
  reports: ReportDocument[];
  height?: string;
  viewMode?: "markers" | "heatmap";
  centerLocation?: { lat: number; lng: number } | null;
}

export default function ReportMap({ reports, height = "60vh", viewMode = "markers", centerLocation }: ReportMapProps) {
  const defaultCenter: [number, number] = centerLocation 
    ? [centerLocation.lat, centerLocation.lng] 
    : [12.9716, 77.5946]; // Default Bangalore

  const getSeverityRadius = (severity: IssueSeverity): number => {
    switch (severity) {
      case IssueSeverity.CRITICAL: return 400;
      case IssueSeverity.HIGH: return 250;
      case IssueSeverity.MEDIUM: return 150;
      default: return 100;
    }
  };

  const getSeverityColor = (severity: IssueSeverity): string => {
    switch (severity) {
      case IssueSeverity.CRITICAL: return "#ef4444"; // red
      case IssueSeverity.HIGH: return "#f97316"; // orange
      case IssueSeverity.MEDIUM: return "#eab308"; // yellow
      default: return "#22c55e"; // green
    }
  };

  const validReports = reports.filter(r => r.location && typeof r.location.lat === "number");

  return (
    <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm relative z-10" style={{ height }}>
      <MapContainer
        center={defaultCenter}
        zoom={13}
        className="w-full h-full"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapViewCenterController center={centerLocation ? [centerLocation.lat, centerLocation.lng] : null} />

        {viewMode === "markers" ? (
          validReports.map(report => {
            const emoji = getCategoryEmoji(report.category);
            const icon = createEmojiIcon(emoji, report.status);
            const statusInfo = getStatusBadgeStyles(report.status);

            return (
              <Marker
                key={report.id}
                position={[report.location.lat, report.location.lng]}
                icon={icon}
              >
                <Popup>
                  <div className="p-1 min-w-[200px]" id={`popup-${report.id}`}>
                    <img 
                      src={report.images[0]?.url || "https://images.unsplash.com/photo-1594818379496-da1e345b0ebd?auto=format&fit=crop&q=80&w=600"} 
                      className="w-full h-24 object-cover rounded-lg mb-2 shadow-inner"
                      alt={report.title}
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex items-center gap-1 mb-1">
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${statusInfo.bg} ${statusInfo.text}`}>
                        {report.status.toUpperCase()}
                      </span>
                    </div>
                    <h4 className="font-bold text-gray-800 text-xs leading-snug truncate">
                      {report.title}
                    </h4>
                    <p className="text-[10px] text-gray-500 leading-tight mt-1 line-clamp-2">
                      {report.location.address}
                    </p>
                    <Link
                      to={`/report/${report.id}`}
                      className="inline-flex items-center gap-1 mt-2 text-[10px] font-bold text-orange-500 hover:text-orange-600 transition"
                    >
                      View Details & Track →
                    </Link>
                  </div>
                </Popup>
              </Marker>
            );
          })
        ) : (
          /* High-quality simulation of a cluster heatmap using premium opacity circular layers */
          validReports.map(report => (
            <Circle
              key={`heat-${report.id}`}
              center={[report.location.lat, report.location.lng]}
              radius={getSeverityRadius(report.severity)}
              pathOptions={{
                fillColor: getSeverityColor(report.severity),
                fillOpacity: 0.5,
                color: getSeverityColor(report.severity),
                weight: 1.5,
                opacity: 0.8
              }}
            >
              <Popup>
                <div className="p-1 text-center">
                  <span className="text-xs font-bold capitalize text-red-600">
                    🔥 Hotspot ({report.severity} Severity)
                  </span>
                  <p className="text-[10px] text-gray-500 mt-1 font-semibold truncate">
                    {report.title}
                  </p>
                </div>
              </Popup>
            </Circle>
          ))
        )}
      </MapContainer>
    </div>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in React-Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import { useTranslation } from 'react-i18next';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface LocationResult {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
}

interface LocationPickerProps {
    value: string;
    onChange: (address: string, lat: number, lng: number) => void;
}

// Helper to update map center when props change
const ChangeView: React.FC<{ center: [number, number] }> = ({ center }) => {
    const map = useMap();
    map.setView(center, 13);
    return null;
}

const LocationPicker: React.FC<LocationPickerProps> = ({ value, onChange }) => {
    const { t } = useTranslation();
    const [query, setQuery] = useState(value);
    const [results, setResults] = useState<LocationResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    // Map State
    const [position, setPosition] = useState<[number, number] | null>(null);

    const wrapperRef = useRef<HTMLDivElement>(null);

    // Sync input value
    useEffect(() => {
        if (value && value !== query) {
            setQuery(value);
        }
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Debounced Search for Suggestions
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.length < 3) {
                setResults([]);
                return;
            }

            // If query matches exactly what's selected, maybe don't search again? 
            // Better to just check if user is typing. For now simple logic.

            try {
                setLoading(true);
                const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
                const data = await response.json();
                setResults(data);
                if (data.length > 0) setIsOpen(true);
            } catch (error) {
                console.error("Geocoding failed", error);
            } finally {
                setLoading(false);
            }
        }, 1000);

        return () => clearTimeout(timer);
    }, [query]);

    const handleSelect = (item: LocationResult) => {
        const cleanAddress = item.display_name;
        const lat = parseFloat(item.lat);
        const lon = parseFloat(item.lon);

        setQuery(cleanAddress);
        setIsOpen(false);
        setPosition([lat, lon]);

        onChange(cleanAddress, lat, lon);
    };

    return (
        <div className="flex flex-col gap-4 w-full" ref={wrapperRef}>
            <div className="relative w-full">
                <input
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary outline-none pl-10"
                    placeholder={t('locationPicker.searchPlaceholder')}
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                    }}
                />
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">search</span>

                {loading && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-primary">
                        <span className="material-symbols-outlined animate-spin text-sm">refresh</span>
                    </div>
                )}

                {isOpen && results.length > 0 && (
                    <div className="absolute z-[1000] w-full mt-2 bg-[#0B1120] border border-white/10 rounded-xl shadow-xl max-h-60 overflow-y-auto no-scrollbar left-0">
                        {results.map((item) => (
                            <button
                                key={item.place_id}
                                className="w-full text-left px-4 py-3 hover:bg-white/5 border-b border-white/5 last:border-0 text-sm text-gray-300 hover:text-white transition-colors flex items-start gap-2"
                                onClick={() => handleSelect(item)}
                            >
                                <span className="material-symbols-outlined text-primary text-base mt-0.5 shrink-0">location_on</span>
                                <span>{item.display_name}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Map Container */}
            <div className="w-full h-64 rounded-xl overflow-hidden border border-white/10 z-0">
                <MapContainer
                    center={position || [51.505, -0.09]}
                    zoom={position ? 13 : 2}
                    scrollWheelZoom={false}
                    className="w-full h-full"
                    style={{ background: '#0f172a' }}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {position && (
                        <>
                            <ChangeView center={position} />
                            <Marker position={position}>
                                <Popup>
                                    {value}
                                </Popup>
                            </Marker>
                        </>
                    )}
                </MapContainer>
            </div>

            {!position && (
                <p className="text-xs text-gray-500 text-center italic">{t('locationPicker.searchPrompt')}</p>
            )}
        </div>
    );
};

export default LocationPicker;

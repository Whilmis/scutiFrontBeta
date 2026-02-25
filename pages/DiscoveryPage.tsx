import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CourseService } from '../services/course.service';
import { CategoryService, Category } from '../services/skill.service';

// Fix Leaflet Default Icon Issue
// @ts-ignore
import icon from 'leaflet/dist/images/marker-icon.png';
// @ts-ignore
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom Icons
const UserIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #13ECC8; width: 15px; height: 15px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px rgba(19, 236, 200, 0.5);"></div>`,
  iconSize: [15, 15],
  iconAnchor: [7, 7]
});

const CourseIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #8B5CF6; width: 24px; height: 24px; border-radius: 50%; border: 2px solid white; display:flex; align-items:center; justify-content:center; box-shadow: 0 4px 6px rgba(0,0,0,0.3);"><span class="material-icons" style="font-size: 14px; color: white;">school</span></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -12]
});


// --- Components ---

interface SessionCardProps {
  id: string;
  title: string;
  mentor: string;
  rating?: string | number;
  badge?: string;
  cost: number;
  currency: string;
  distance?: number;
  image: string;
  category: string;
  isActive?: boolean;
}

const SessionCard: React.FC<SessionCardProps> = ({ id, title, mentor, rating, badge, cost, currency, distance, image, category, isActive }) => {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(`/course/${id}`)}
      className={`glass-panel p-4 rounded-2xl transition-all cursor-pointer border ${isActive ? 'border-primary ring-1 ring-primary/50 bg-white/5 shadow-[0_0_20px_rgba(19,236,200,0.1)]' : 'border-white/5 hover:border-white/20'}`}
    >
      <div className="flex gap-4">
        <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-white/10">
          <img src={image || 'https://picsum.photos/seed/default/200/200'} alt={title} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <h3 className="text-sm font-bold text-white truncate">{title}</h3>
            {rating && (
              <div className="flex items-center gap-1 text-[10px] text-secondary font-bold">
                <span className="material-icons text-[12px]">star</span>
                {rating}
              </div>
            )}
            {badge && (
              <span className="bg-secondary/20 text-secondary text-[8px] font-black uppercase px-1.5 py-0.5 rounded border border-secondary/30">
                {badge}
              </span>
            )}
            {!badge && category && (
              <span className="bg-white/5 text-gray-400 text-[8px] font-black uppercase px-1.5 py-0.5 rounded border border-white/10">
                {category}
              </span>
            )}
          </div>
          <p className="text-[10px] text-gray-400 mb-2 truncate">{mentor}</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <span className="material-icons text-primary text-[14px]">payments</span>
              <span className="text-xs font-bold text-white">{cost === 0 ? 'Free' : `${cost.toLocaleString()} ${currency}`}</span>
            </div>
            {distance !== undefined && (
              <span className="bg-primary/20 text-primary text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-primary/20">
                <span className="material-icons text-[10px]">location_on</span>
                {distance.toFixed(1)} km
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper to auto-center map and fix rendering issues
const MapUpdater = ({ center, zoom }: { center: [number, number], zoom: number }) => {
  const map = useMap();

  useEffect(() => {
    map.setView(center, zoom);
    // Fix for "grey area" / cut off map
    setTimeout(() => {
      map.invalidateSize();
    }, 100);
  }, [center, zoom, map]);

  // Observer for container resize
  useEffect(() => {
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    const container = map.getContainer();
    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, [map]);

  return null;
}

const DiscoveryPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<'grid' | 'map'>((searchParams.get('view') as 'grid' | 'map') || 'map');
  const { t } = useTranslation();

  // Data State
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  // Search State Local (for inputs)
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [debouncedTerm, setDebouncedTerm] = useState(searchTerm);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [manualLocationOpen, setManualLocationOpen] = useState(false);
  const [manualCity, setManualCity] = useState('');

  // Debounce logic
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Sync Debounced Term to URL
  useEffect(() => {
    const current = searchParams.get('q') || '';
    if (debouncedTerm !== current) {
      updateFilter('q', debouncedTerm);
    }
  }, [debouncedTerm]);

  // Fetch Categories
  useEffect(() => {
    CategoryService.getAll().then(setCategories).catch(console.error);
  }, []);

  // Fetch Courses when URL Params change
  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const filters = {
          q: searchParams.get('q') || undefined,
          categoryId: searchParams.get('categoryId') || undefined,
          lat: searchParams.get('lat') ? Number(searchParams.get('lat')) : undefined,
          lng: searchParams.get('lng') ? Number(searchParams.get('lng')) : undefined,
          sort: searchParams.get('lat') ? 'distance' : (searchParams.get('sort') || undefined), // Auto sort by distance if lat exists
          radius: 50 // Default 50km
        };
        const result = await CourseService.searchCourses(filters);
        setCourses(result.data || []);
      } catch (error) {
        console.error("Search failed", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, [searchParams]);

  const updateFilter = (key: string, value: string | undefined) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const handleNearMe = () => {
    if (searchParams.get('lat')) {
      const confirmClear = window.confirm("Clear current location filter?");
      if (confirmClear) {
        const newParams = new URLSearchParams(searchParams);
        newParams.delete('lat');
        newParams.delete('lng');
        setSearchParams(newParams);
      }
      return;
    }

    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const newParams = new URLSearchParams(searchParams);
        newParams.set('lat', position.coords.latitude.toString());
        newParams.set('lng', position.coords.longitude.toString());
        setSearchParams(newParams);
        setGettingLocation(false);
      },
      (error) => {
        console.error("Error getting location", error);
        // If Geo-API fails, suggest manual
        const useManual = window.confirm("Could not retrieve location automatically. Enter manually?");
        if (useManual) setManualLocationOpen(true);
        setGettingLocation(false);
      }
    );
  };

  const handleManualLocationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCity) return;

    setGettingLocation(true);
    try {
      // Use OpenStreetMap Nominatim for free geocoding
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(manualCity)}`);
      const data = await response.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        const newParams = new URLSearchParams(searchParams);
        newParams.set('lat', lat);
        newParams.set('lng', lon);
        setSearchParams(newParams);
        setManualLocationOpen(false);
      } else {
        alert("City not found");
      }
    } catch (err) {
      console.error("Geocoding failed", err);
      alert("Failed to find location");
    } finally {
      setGettingLocation(false);
    }
  };

  const hasLocation = !!searchParams.get('lat');
  const userLat = hasLocation ? Number(searchParams.get('lat')) : 41.3851; // Default Barcelona
  const userLng = hasLocation ? Number(searchParams.get('lng')) : 2.1734;
  const mapCenter: [number, number] = [userLat, userLng];

  return (
    <div className="h-full flex flex-col overflow-hidden bg-scuti-dark relative">

      {/* Manual Location Modal */}
      {manualLocationOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#080E21] border border-white/10 p-6 rounded-2xl w-full max-w-sm shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-4">{t('discovery.setLocationModalTitle')}</h3>
            <form onSubmit={handleManualLocationSubmit}>
              <input
                autoFocus
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white mb-4 focus:outline-none focus:border-primary"
                placeholder={t('discovery.enterCity')}
                value={manualCity}
                onChange={e => setManualCity(e.target.value)}
              />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setManualLocationOpen(false)} className="px-4 py-2 text-gray-400 font-bold text-xs uppercase hover:text-white">{t('discovery.cancel')}</button>
                <button type="submit" disabled={gettingLocation} className="px-6 py-2 bg-primary text-[#080E21] font-bold text-xs uppercase rounded-lg hover:brightness-110">
                  {gettingLocation ? t('discovery.locating') : t('discovery.setLocationModalTitle')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewMode === 'map' ? (
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar Area */}
          <div className="w-full md:w-[400px] flex flex-col border-r border-white/5 bg-[#080E21]/80 backdrop-blur-md z-10 shrink-0">
            <div className="p-6 space-y-6 overflow-y-auto no-scrollbar flex-1">
              <header>
                <h1 className="text-3xl font-bold text-white mb-1 font-display tracking-tight">{t('discovery.title')}</h1>
                <p className="text-xs text-gray-400 font-light">{t('discovery.subtitle')}</p>
              </header>

              <div className="space-y-4">
                <div className="relative">
                  <span className="material-icons absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">search</span>
                  <input
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-10 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all shadow-inner"
                    placeholder={t('discovery.mapSearchPlaceholder')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                      title="Clear search"
                    >
                      <span className="material-icons text-lg">close</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleNearMe}
                    onContextMenu={(e) => { e.preventDefault(); setManualLocationOpen(true); }} // Right click for manual
                    title="Click for auto, Right-click for manual"
                    className={`text-[10px] font-bold px-3 py-1.5 rounded-full border flex items-center gap-2 transition-all uppercase tracking-wider ${hasLocation ? 'bg-primary text-[#080E21] border-primary shadow-lg shadow-primary/20' : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'}`}
                  >
                    {gettingLocation ? t('discovery.locating') : (hasLocation ? t('discovery.nearMeActive') : t('discovery.nearMe'))}
                    <span className="material-icons text-[14px]">{hasLocation ? 'location_on' : 'my_location'}</span>
                  </button>

                  <button
                    onClick={() => setManualLocationOpen(true)}
                    className="bg-white/5 text-gray-400 text-[10px] font-bold px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-2 hover:text-white transition-all uppercase tracking-wider"
                  >
                    {t('discovery.setLocation')}
                  </button>

                  {/* Category Filter */}
                  <div className="relative">
                    <select
                      className="bg-white/5 text-white text-[10px] font-bold px-3 py-1.5 pr-8 rounded-full border border-white/10 flex items-center gap-2 hover:border-primary/50 transition-all uppercase tracking-wider appearance-none focus:outline-none focus:ring-1 focus:ring-primary/50 cursor-pointer"
                      onChange={(e) => updateFilter('categoryId', e.target.value)}
                      value={searchParams.get('categoryId') || ''}
                    >
                      <option value="" className="text-black bg-white">{t('discovery.allCategories')}</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id} className="text-black bg-white">{cat.title}</option>
                      ))}
                    </select>
                    <span className="material-icons text-[12px] text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">expand_more</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {loading && <div className="text-white text-center text-sm py-4">{t('discovery.searching')}</div>}
                {!loading && courses.length === 0 && <div className="text-gray-500 text-center text-sm py-4">{t('discovery.noSessions')}</div>}

                {courses.map(course => (
                  <SessionCard
                    key={course.id}
                    id={course.id}
                    title={course.title}
                    mentor={course.creator?.fullName || t('discovery.unknownMentor')}
                    rating={course.averageRating}
                    cost={course.price || 0}
                    currency={course.currency || 'USD'}
                    distance={course.distance}
                    image={course.coverImage}
                    category={course.category?.title}
                  />
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-white/5 bg-[#020617]/50 mt-auto shrink-0">
              <button
                onClick={() => setViewMode('grid')}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl glass-panel text-white hover:bg-white/10 transition-all text-xs font-bold uppercase tracking-widest border border-white/10"
              >
                <span className="material-icons text-sm">grid_view</span> {t('discovery.switchToGrid')}
              </button>
            </div>
          </div>

          {/* Map Area */}
          <div className="flex-1 relative bg-[#1a1a1a] overflow-hidden">

            <MapContainer
              center={mapCenter}
              zoom={13}
              scrollWheelZoom={true}
              style={{ height: "100%", width: "100%", zIndex: 0 }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              />

              <MapUpdater center={mapCenter} zoom={hasLocation ? 12 : 13} />

              {/* User Location Marker */}
              {hasLocation && (
                <Marker position={mapCenter} icon={UserIcon}>
                  <Popup className="custom-popup">{t('discovery.youAreHere')}</Popup>
                </Marker>
              )}

              {/* Course Markers - with overlap handling */}
              {(() => {
                const locationCounts = new Map<string, number>();

                return courses.map(course => {
                  if (!course.latitude || !course.longitude) return null;

                  const key = `${course.latitude}-${course.longitude}`;
                  const count = locationCounts.get(key) || 0;
                  locationCounts.set(key, count + 1);

                  // Apply jitter if sharing location
                  // Spiral/Angle distribution would be better, but simple offset works for <5 items
                  let lat = Number(course.latitude);
                  let lng = Number(course.longitude);

                  if (count > 0) {
                    const angle = count * (Math.PI / 4); // 45 degrees separation
                    const radius = 0.0003 * count; // Increase radius for each duplicate
                    lat += radius * Math.cos(angle);
                    lng += radius * Math.sin(angle);
                  }

                  return (
                    <Marker
                      key={course.id}
                      position={[lat, lng]}
                      icon={CourseIcon}
                    >
                      <Popup className="custom-popup">
                        <div className="p-1 min-w-[150px]">
                          <h4 className="font-bold text-sm mb-1">{course.title}</h4>
                          <p className="text-xs text-gray-500 mb-2">{course.creator?.fullName}</p>
                          <p className="text-xs text-primary font-bold mb-2">{course.price === 0 ? t('discovery.free') : `${course.price} ${course.currency}`}</p>
                          <button
                            onClick={() => navigate(`/course/${course.id}`)}
                            className="w-full bg-primary text-[#080E21] text-[10px] font-bold uppercase py-1 rounded"
                          >
                            {t('discovery.viewDetails')}
                          </button>
                        </div>
                      </Popup>
                    </Marker>
                  )
                });
              })()}
            </MapContainer>

          </div>
        </div>
      ) : (
        <div className="h-full flex flex-col overflow-auto">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 w-full">
            <header className="mb-10">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h1 className="text-4xl font-bold text-white mb-2 tracking-tight font-display">{t('discovery.gridTitle')}</h1>
                  <p className="text-gray-400">{t('discovery.gridSubtitle')}</p>
                </div>
                <button
                  onClick={() => setViewMode('map')}
                  className="flex items-center gap-2 px-5 py-2.5 glass-panel rounded-xl text-white hover:bg-white/10 transition-all text-sm font-medium border border-white/10"
                >
                  <span className="material-icons-round text-sm">map</span> {t('discovery.mapView')}
                </button>
              </div>

              {/* Search Bar in Grid Mode */}
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-grow">
                  <span className="material-icons absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">search</span>
                  <input
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-10 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all shadow-inner"
                    placeholder={t('discovery.searchPlaceholder')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                      title="Clear search"
                    >
                      <span className="material-icons text-xl">close</span>
                    </button>
                  )}
                </div>
                <button className="flex items-center gap-2 px-6 py-4 glass-panel rounded-xl text-white hover:bg-white/10 transition-all border border-white/10 shrink-0 hidden md:flex">
                  <span className="material-icons">tune</span> {t('discovery.filters')}
                </button>

                {/* Category Filter Grid Mode */}
                <div className="relative shrink-0">
                  <select
                    className="h-full bg-white/5 text-white text-sm font-bold px-6 py-4 pr-10 rounded-xl border border-white/10 hover:border-primary/50 transition-all uppercase tracking-wider appearance-none focus:outline-none focus:ring-1 focus:ring-primary/50 cursor-pointer min-w-[200px]"
                    onChange={(e) => updateFilter('categoryId', e.target.value)}
                    value={searchParams.get('categoryId') || ''}
                  >
                    <option value="" className="text-black bg-white">{t('discovery.allCategories')}</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id} className="text-black bg-white">{cat.title}</option>
                    ))}
                  </select>
                  <span className="material-icons text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">expand_more</span>
                </div>
              </div>
            </header>

            {/* Grid Content */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in-up">
              {loading && <div className="col-span-full text-center text-white py-10">{t('discovery.searching')}</div>}
              {!loading && courses.length === 0 && <div className="col-span-full text-center text-gray-500 py-10">{t('discovery.noSessions')}</div>}

              {courses.map(course => (
                <div key={course.id} onClick={() => navigate(`/course/${course.id}`)} className="glass-panel rounded-2xl p-4 cursor-pointer hover:border-primary/50 transition-all">
                  <div className="h-48 rounded-xl overflow-hidden mb-4 relative">
                    <img src={course.coverImage || 'https://picsum.photos/seed/d/400/300'} className="w-full h-full object-cover" />
                    <span className="absolute bottom-3 left-3 text-white font-bold text-lg drop-shadow-md">{course.title}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">{course.creator?.fullName}</span>
                    <span className="text-primary font-bold">{course.price === 0 ? t('discovery.free') : `$${course.price}`}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiscoveryPage;

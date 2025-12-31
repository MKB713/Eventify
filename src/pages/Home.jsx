import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { MapPin, Calendar, Search, Filter, X, SlidersHorizontal } from 'lucide-react';

const Home = () => {
    const [events, setEvents] = useState([]);
    const [filteredEvents, setFilteredEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // États pour les filtres (US005)
    const [filters, setFilters] = useState({
        search: '',
        location: '',
        date_from: '',
        date_to: ''
    });
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        setLoading(true);
        try {
            const res = await api.get('/events/');
            setEvents(res.data);
            setFilteredEvents(res.data);
        } catch (err) {
            console.error("Erreur lors du chargement des événements:", err);
        } finally {
            setLoading(false);
        }
    };

    // US005: Fonction de filtrage côté client (améliore l'UX)
    useEffect(() => {
        let result = events;

        // Filtre par recherche textuelle
        if (filters.search) {
            result = result.filter(event =>
                event.title.toLowerCase().includes(filters.search.toLowerCase()) ||
                event.description.toLowerCase().includes(filters.search.toLowerCase())
            );
        }

        // Filtre par lieu
        if (filters.location) {
            result = result.filter(event =>
                event.location.toLowerCase().includes(filters.location.toLowerCase())
            );
        }

        // Filtre par date de début
        if (filters.date_from) {
            result = result.filter(event =>
                new Date(event.date) >= new Date(filters.date_from)
            );
        }

        // Filtre par date de fin
        if (filters.date_to) {
            result = result.filter(event =>
                new Date(event.date) <= new Date(filters.date_to)
            );
        }

        setFilteredEvents(result);
    }, [filters, events]);

    const handleFilterChange = (field, value) => {
        setFilters(prev => ({ ...prev, [field]: value }));
    };

    const clearFilters = () => {
        setFilters({
            search: '',
            location: '',
            date_from: '',
            date_to: ''
        });
    };

    const hasActiveFilters = filters.search || filters.location || filters.date_from || filters.date_to;

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 font-medium">Chargement des événements...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="py-10 px-4">
            {/* En-tête avec barre de recherche */}
            <div className="max-w-7xl mx-auto mb-10">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div>
                        <h1 className="text-4xl font-extrabold text-gray-900">Découvrir les événements</h1>
                        <p className="text-gray-500 mt-2">
                            {filteredEvents.length} événement{filteredEvents.length > 1 ? 's' : ''} disponible{filteredEvents.length > 1 ? 's' : ''}
                        </p>
                    </div>

                    {/* Bouton filtres mobile */}
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="md:hidden flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 transition"
                    >
                        <SlidersHorizontal size={20} />
                        Filtres
                    </button>
                </div>

                {/* Barre de recherche principale */}
                <div className="relative mb-6">
                    <Search className="absolute left-4 top-4 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Rechercher par titre ou description..."
                        value={filters.search}
                        onChange={(e) => handleFilterChange('search', e.target.value)}
                        className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white shadow-sm"
                    />
                </div>

                {/* Filtres avancés (US005) */}
                <div className={`${showFilters ? 'block' : 'hidden'} md:block bg-white p-6 rounded-2xl shadow-sm border border-gray-100`}>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-gray-700 font-semibold">
                            <Filter size={20} />
                            <span>Filtres avancés</span>
                        </div>
                        {hasActiveFilters && (
                            <button
                                onClick={clearFilters}
                                className="flex items-center gap-1 text-sm text-rose-600 hover:text-rose-700 font-medium"
                            >
                                <X size={16} />
                                Réinitialiser
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Filtre par lieu */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <MapPin size={16} className="inline mr-1" />
                                Lieu
                            </label>
                            <input
                                type="text"
                                placeholder="Ex: Dakar, Paris..."
                                value={filters.location}
                                onChange={(e) => handleFilterChange('location', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>

                        {/* Filtre date de début */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <Calendar size={16} className="inline mr-1" />
                                Date de début
                            </label>
                            <input
                                type="date"
                                value={filters.date_from}
                                onChange={(e) => handleFilterChange('date_from', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>

                        {/* Filtre date de fin */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <Calendar size={16} className="inline mr-1" />
                                Date de fin
                            </label>
                            <input
                                type="date"
                                value={filters.date_to}
                                onChange={(e) => handleFilterChange('date_to', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Affichage des événements */}
            <div className="max-w-7xl mx-auto">
                {filteredEvents.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100">
                        <Calendar className="mx-auto mb-4 text-gray-300" size={64} />
                        <h3 className="text-xl font-bold text-gray-800 mb-2">Aucun événement trouvé</h3>
                        <p className="text-gray-500 mb-6">
                            {hasActiveFilters
                                ? "Essayez de modifier vos critères de recherche"
                                : "Aucun événement n'est disponible pour le moment"
                            }
                        </p>
                        {hasActiveFilters && (
                            <button
                                onClick={clearFilters}
                                className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition"
                            >
                                Réinitialiser les filtres
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredEvents.map(event => (
                            <div
                                key={event.id}
                                className="bg-white rounded-3xl shadow-lg overflow-hidden border border-gray-50 hover:shadow-2xl transition duration-300 transform hover:-translate-y-1"
                            >
                                <div className="relative">
                                    <img
                                        src={event.image_url}
                                        alt={event.title}
                                        className="w-full h-48 object-cover"
                                        onError={(e) => {
                                            e.target.src = 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4';
                                        }}
                                    />
                                    {event.is_private && (
                                        <span className="absolute top-3 right-3 bg-amber-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                                            🔒 Privé
                                        </span>
                                    )}
                                </div>
                                <div className="p-6">
                                    <p className="text-indigo-600 font-bold text-sm mb-2 flex items-center gap-1">
                                        <Calendar size={14} />
                                        {new Date(event.date).toLocaleDateString('fr-FR', {
                                            day: 'numeric',
                                            month: 'short',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </p>
                                    <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                                        {event.title}
                                    </h3>
                                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                        {event.description}
                                    </p>
                                    <div className="flex items-center text-gray-500 text-sm mb-6">
                                        <MapPin size={16} className="mr-1 text-rose-500" />
                                        <span className="truncate">{event.location}</span>
                                    </div>

                                    <button
                                        onClick={() => navigate(`/event/${event.id}`)}
                                        className="w-full bg-gray-50 text-gray-900 py-3 rounded-2xl font-semibold hover:bg-indigo-600 hover:text-white transition duration-300 border border-gray-100"
                                    >
                                        Voir les détails
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;
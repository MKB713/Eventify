import React, { useEffect, useState } from 'react';
import api from '../api';
import { Calendar, MapPin, Trash2, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const MyRegistrations = () => {
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRegistrations();
    }, []);

    const fetchRegistrations = () => {
        setLoading(true);
        api.get('/registrations/')
            .then(res => {
                setRegistrations(res.data);
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    };

    const handleCancelRegistration = async (regId) => {
        if (window.confirm("Voulez-vous vraiment annuler votre inscription à cet événement ?")) {
            try {
                await api.delete(`/registrations/${regId}/`);
                setRegistrations(registrations.filter(r => r.id !== regId));
                alert("Inscription annulée avec succès.");
            } catch (err) {
                alert("Erreur lors de l'annulation.");
            }
        }
    };

    if (loading) return <div className="p-20 text-center text-gray-500">Chargement de vos inscriptions...</div>;

    return (
        <div className="py-12 px-4 max-w-5xl mx-auto">
            <div className="mb-10">
                <h2 className="text-4xl font-black text-gray-900">Mes Inscriptions</h2>
                <p className="text-gray-500 mt-2">Retrouvez tous les événements auxquels vous participez.</p>
            </div>

            {registrations.length === 0 ? (
                <div className="bg-white p-12 rounded-3xl border-2 border-dashed border-gray-200 text-center">
                    <p className="text-gray-400 text-lg mb-6">Vous n'avez pas encore d'inscriptions.</p>
                    <Link to="/" className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-indigo-700 transition shadow-lg">
                        Explorer les événements
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {registrations.map(reg => (
                        <div key={reg.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6 hover:shadow-md transition">

                            {/* Détails de l'événement */}
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-gray-800 mb-3">{reg.event_details?.title}</h3>
                                <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                    <span className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-full">
                                        <Calendar size={16} className="text-indigo-500"/>
                                        {new Date(reg.event_details?.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                                    </span>
                                    <span className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-full">
                                        <MapPin size={16} className="text-indigo-500"/>
                                        {reg.event_details?.location}
                                    </span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-3">
                                <Link
                                    to={`/event/${reg.event}`}
                                    className="flex items-center gap-2 text-indigo-600 font-bold px-4 py-2 rounded-xl hover:bg-indigo-50 transition"
                                >
                                    <ExternalLink size={18}/>
                                    Détails
                                </Link>
                                <button
                                    onClick={() => handleCancelRegistration(reg.id)}
                                    className="flex items-center gap-2 text-rose-600 font-bold px-4 py-2 rounded-xl hover:bg-rose-50 transition"
                                >
                                    <Trash2 size={18}/>
                                    Annuler
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyRegistrations;
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { Calendar, MapPin, User, ArrowLeft } from 'lucide-react';

const EventDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [event, setEvent] = useState(null);

    useEffect(() => {
        api.get(`/events/${id}/`)
            .then(res => setEvent(res.data))
            .catch(err => console.error(err));
    }, [id]);

    const handleRegister = async () => {
        try {
            await api.post('/registrations/', { event: id });
            alert("Inscription réussie !");
            navigate('/my-registrations');
        } catch (err) {
            alert("Vous êtes déjà inscrit ou une erreur est survenue.");
        }
    };

    if (!event) return <div className="p-10 text-center">Chargement...</div>;

    return (
        <div className="max-w-4xl mx-auto py-10 px-4">
            <button onClick={() => navigate(-1)} className="flex items-center text-gray-600 mb-6 hover:text-indigo-600">
                <ArrowLeft size={20} className="mr-2"/> Retour
            </button>

            <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
                <img src={event.image_url} alt={event.title} className="w-full h-96 object-cover" />
                <div className="p-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">{event.title}</h1>

                    <div className="flex flex-wrap gap-6 mb-8 text-gray-600">
                        <div className="flex items-center"><Calendar className="mr-2 text-indigo-600"/> {new Date(event.date).toLocaleString('fr-FR')}</div>
                        <div className="flex items-center"><MapPin className="mr-2 text-indigo-600"/> {event.location}</div>
                        <div className="flex items-center"><User className="mr-2 text-indigo-600"/> Organisé par {event.organizer_email || "un membre"}</div>
                    </div>

                    <div className="prose max-w-none mb-10">
                        <h3 className="text-xl font-semibold mb-2">À propos de cet événement</h3>
                        <p className="text-gray-700 leading-relaxed">{event.description}</p>
                    </div>

                    <button
                        onClick={handleRegister}
                        className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-xl hover:bg-indigo-700 transition shadow-lg"
                    >
                        S'inscrire à l'événement
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EventDetail;
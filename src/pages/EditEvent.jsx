import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

const EditEvent = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        location: '',
        date: '',
        image_url: '',
        is_private: false
    });

    useEffect(() => {
        // Charger les données actuelles de l'événement
        api.get(`/events/${id}/`)
            .then(res => {
                // On formate la date pour l'input datetime-local
                const date = new Date(res.data.date);
                const formattedDate = date.toISOString().slice(0, 16);
                setFormData({ ...res.data, date: formattedDate });
            })
            .catch(err => console.error(err));
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/events/${id}/`, formData);
            alert("Événement mis à jour !");
            navigate('/dashboard');
        } catch (err) {
            alert("Erreur lors de la modification.");
        }
    };

    return (
        <div className="max-w-2xl mx-auto py-10 px-4">
            <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">Modifier l'événement</h2>
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-lg space-y-4">
                <input
                    type="text"
                    className="w-full p-3 border rounded-xl"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="Titre"
                    required
                />
                <textarea
                    className="w-full p-3 border rounded-xl h-32"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Description"
                    required
                />
                <input
                    type="text"
                    className="w-full p-3 border rounded-xl"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    placeholder="Lieu"
                    required
                />
                <input
                    type="datetime-local"
                    className="w-full p-3 border rounded-xl"
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    required
                />
                <input
                    type="url"
                    className="w-full p-3 border rounded-xl"
                    value={formData.image_url}
                    onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                    placeholder="URL de l'image"
                />
                <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700">
                    Enregistrer les modifications
                </button>
            </form>
        </div>
    );
};

export default EditEvent;
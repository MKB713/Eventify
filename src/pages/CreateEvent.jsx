import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, AlignLeft, Image as ImageIcon, Lock, Globe } from 'lucide-react';

const CreateEvent = () => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        location: '',
        date: '',
        image_url: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4',
        is_private: false
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // US009: Envoi propre au backend Django
            // On s'assure que le token est présent avant l'envoi
            const response = await api.post('/events/', formData);

            console.log("Succès:", response.data);
            alert("Événement créé avec succès !");
            navigate('/dashboard'); // Redirection vers le dashboard organisateur
        } catch (err) {
            console.error("Détails de l'erreur:", err.response?.data);

            // Si l'erreur est 401, cela peut aussi vouloir dire que le token a expiré
            if (err.response?.status === 401) {
                alert("Session expirée. Veuillez vous reconnecter.");
                navigate('/login');
            } else {
                alert("Erreur lors de la création : " + JSON.stringify(err.response?.data || "Vérifiez les champs."));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto py-10 px-4">
            <div className="bg-white shadow-2xl rounded-3xl p-8 border border-gray-100">
                <div className="mb-8 text-center">
                    <h2 className="text-3xl font-bold text-gray-900">Nouvel Événement</h2>
                    <p className="text-gray-500 mt-2">Remplissez les détails ci-dessous</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Titre */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Titre de l'événement</label>
                        <input
                            type="text"
                            className="w-full p-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="Ex: Conférence Tech 2024"
                            onChange={(e) => setFormData({...formData, title: e.target.value})}
                            required
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                        <textarea
                            className="w-full p-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none h-32"
                            placeholder="Décrivez votre événement..."
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                            required
                        ></textarea>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Lieu */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Lieu</label>
                            <input
                                type="text"
                                className="w-full p-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="Dakar, Sénégal"
                                onChange={(e) => setFormData({...formData, location: e.target.value})}
                                required
                            />
                        </div>

                        {/* Date */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Date et Heure</label>
                            <input
                                type="datetime-local"
                                className="w-full p-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                onChange={(e) => setFormData({...formData, date: e.target.value})}
                                required
                            />
                        </div>
                    </div>

                    {/* Image URL */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">URL de l'image de couverture</label>
                        <input
                            type="url"
                            className="w-full p-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            defaultValue={formData.image_url}
                            onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                        />
                    </div>

                    {/* Visibilité */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                        <div className="flex items-center gap-3">
                            {formData.is_private ? <Lock className="text-amber-500" /> : <Globe className="text-green-500" />}
                            <div>
                                <p className="font-semibold text-gray-700">Événement Privé</p>
                                <p className="text-xs text-gray-500">Visible uniquement sur invitation</p>
                            </div>
                        </div>
                        <input
                            type="checkbox"
                            className="w-6 h-6 rounded text-indigo-600"
                            onChange={(e) => setFormData({...formData, is_private: e.target.checked})}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition shadow-lg disabled:bg-gray-400"
                    >
                        {loading ? "Publication en cours..." : "Publier l'événement"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateEvent;
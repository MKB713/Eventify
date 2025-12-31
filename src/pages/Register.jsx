import React, { useState } from 'react';
import api from '../api';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, UserPlus, ShieldCheck } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        is_organizer: false
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            //  On utilise l'email comme identifiant (username) pour le backend
            const payload = {
                username: formData.email, // Nécessaire car Django attend un 'username'
                email: formData.email,
                password: formData.password,
                is_organizer: formData.is_organizer
            };

            await api.post('/users/', payload);
            alert("Compte créé avec succès ! Vous pouvez maintenant vous connecter.");
            navigate('/login');
        } catch (err) {
            console.error(err);
            alert("Erreur lors de l'inscription. Cet email est peut-être déjà utilisé.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl border border-gray-100 p-10">

                {/* Header */}
                <div className="text-center mb-10">
                    <div className="bg-indigo-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 -rotate-3">
                        <UserPlus className="text-indigo-600" size={32} />
                    </div>
                    <h2 className="text-3xl font-extrabold text-gray-900">Créer un compte</h2>
                    <p className="text-gray-500 mt-2">Rejoignez Eventify dès aujourd'hui</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Email */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Adresse Email</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
                            <input
                                type="email"
                                placeholder="votre@email.com"
                                className="w-full p-3.5 pl-12 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-gray-50 focus:bg-white"
                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                                required
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Mot de passe</label>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
                            <input
                                type="password"
                                placeholder="••••••••"
                                className="w-full p-3.5 pl-12 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-gray-50 focus:bg-white"
                                onChange={(e) => setFormData({...formData, password: e.target.value})}
                                required
                            />
                        </div>
                    </div>

                    {/* Role Selection (US031) */}
                    <div className={`flex items-center p-4 rounded-2xl border transition-all ${formData.is_organizer ? 'bg-indigo-50 border-indigo-200' : 'bg-gray-50 border-gray-100'}`}>
                        <div className="flex-1">
                            <p className="text-sm font-bold text-gray-800">Compte Organisateur</p>
                            <p className="text-xs text-gray-500">Pour créer et gérer des événements</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                onChange={(e) => setFormData({...formData, is_organizer: e.target.checked})}
                            />
                            <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition shadow-lg shadow-indigo-100 active:scale-[0.98] disabled:bg-gray-400 mt-4"
                    >
                        {loading ? "Création..." : "S'inscrire gratuitement"}
                    </button>
                </form>

                {/* Footer */}
                <p className="text-center mt-8 text-gray-600">
                    Déjà inscrit ?{' '}
                    <Link to="/login" className="text-indigo-600 font-bold hover:underline">
                        Se connecter
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
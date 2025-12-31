import React, { useState } from 'react';
import api from '../api';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn } from 'lucide-react';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Puisque l'erreur dit que 'email' est requis, on envoie 'email'
        const dataToSend = {
            email: formData.email,
            password: formData.password
        };

        try {
            const res = await api.post('/login/', dataToSend);

            localStorage.setItem('token', res.data.access);
            localStorage.setItem('is_organizer', res.data.is_organizer);

            navigate('/');
            window.location.reload();
        } catch (err) {
            console.error("Erreur complète:", err.response?.data);
            alert("Email ou mot de passe incorrect.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl border border-gray-100 p-10 transform transition-all">
                <div className="text-center mb-10">
                    <div className="bg-indigo-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 rotate-3">
                        <LogIn className="text-indigo-600" size={32} />
                    </div>
                    <h2 className="text-3xl font-extrabold text-gray-900">Bon retour !</h2>
                    <p className="text-gray-500 mt-2">Connectez-vous à votre espace</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Adresse Email</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
                            <input
                                type="email"
                                placeholder="nom@exemple.com"
                                className="w-full p-3.5 pl-12 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-gray-50 focus:bg-white"
                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                                required
                            />
                        </div>
                    </div>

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

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 active:scale-[0.98] disabled:bg-gray-400"
                    >
                        {loading ? "Connexion..." : "Se connecter"}
                    </button>
                </form>

                <p className="text-center mt-8 text-gray-600">
                    Pas encore de compte ?{' '}
                    <Link to="/register" className="text-indigo-600 font-bold hover:underline">
                        Inscrivez-vous
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MyRegistrations from './pages/MyRegistrations';
import Register from './pages/Register';
import CreateEvent from './pages/CreateEvent';
import EventDetail from './pages/EventDetail';
import EditEvent from './pages/EditEvent';

function App() {
    // La logique doit être placée ICI, avant le return
    const isOrganizer = localStorage.getItem('is_organizer') === 'true';
    const isConnected = !!localStorage.getItem('token');

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = '/';
    };

    return (
        <Router>
            <nav className="bg-white shadow-md p-4 flex justify-between items-center">
                {/* LOGO */}
                <Link to="/" className="text-2xl font-bold text-indigo-600">
                    Eventify
                </Link>

                {/* NAVIGATION DYNAMIQUE */}
                <div className="flex items-center space-x-6">
                    <Link to="/" className="text-gray-600 hover:text-indigo-600 font-medium">
                        Catalogue
                    </Link>

                    {isConnected ? (
                        <>
                            {isOrganizer ? (
                                <>
                                    <Link to="/dashboard" className="text-gray-600 hover:text-indigo-600 font-medium">
                                        Mon Dashboard
                                    </Link>
                                    <Link to="/create-event" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
                                        Créer Event
                                    </Link>
                                </>
                            ) : (
                                <Link to="/my-registrations" className="text-gray-600 hover:text-indigo-600 font-medium">
                                    Mes Inscriptions
                                </Link>
                            )}
                            <button
                                onClick={handleLogout}
                                className="text-red-500 hover:text-red-700 font-medium border-l pl-4"
                            >
                                Déconnexion
                            </button>
                        </>
                    ) : (
                        <div className="space-x-4">
                            <Link to="/login" className="text-gray-600 hover:text-indigo-600 font-medium">
                                Connexion
                            </Link>
                            <Link to="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
                                S'inscrire
                            </Link>
                        </div>
                    )}
                </div>
            </nav>

            {/* CONTENU DES PAGES */}
            <div className="container mx-auto p-4">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/create-event" element={<CreateEvent />} />
                    <Route path="/my-registrations" element={<MyRegistrations />} />
                    <Route path="/event/:id" element={<EventDetail />} />
                    <Route path="/edit-event/:id" element={<EditEvent />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import {
    Eye, Users, Calendar, TrendingUp, Filter,
    FileText, Trash2, Edit, Download, RefreshCcw, ChevronDown, FileDown
} from 'lucide-react';
import Papa from 'papaparse';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const Dashboard = () => {
    const [allEvents, setAllEvents] = useState([]);
    const [filteredEvents, setFilteredEvents] = useState([]);
    const [stats, setStats] = useState({ totalViews: 0, totalRegistrations: 0 });
    const [filter, setFilter] = useState({ start: '', end: '' });
    const [activeExportMenu, setActiveExportMenu] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyEvents();
    }, []);

    const fetchMyEvents = () => {
        setLoading(true);
        api.get('/events/?mine=true')
            .then(res => {
                setAllEvents(res.data);
                setFilteredEvents(res.data);
                calculateStats(res.data);
            })
            .catch(err => {
                console.error("Erreur lors de la récupération des événements:", err);
            })
            .finally(() => setLoading(false));
    };

    const calculateStats = (data) => {
        const views = data.reduce((acc, curr) => acc + (curr.views || 0), 0);
        const regs = data.reduce((acc, curr) => acc + (curr.participant_count || 0), 0);
        setStats({ totalViews: views, totalRegistrations: regs });
    };

    // Filtrage par date
    useEffect(() => {
        let result = allEvents;
        if (filter.start) {
            result = result.filter(e => new Date(e.date) >= new Date(filter.start));
        }
        if (filter.end) {
            result = result.filter(e => new Date(e.date) <= new Date(filter.end));
        }
        setFilteredEvents(result);
        calculateStats(result);
    }, [filter, allEvents]);

    const handleDelete = async (id) => {
        if (window.confirm("Supprimer cet événement ?")) {
            try {
                await api.delete(`/events/${id}/`);
                setAllEvents(allEvents.filter(e => e.id !== id));
                alert("Événement supprimé avec succès !");
            } catch (err) {
                alert("Erreur lors de la suppression.");
            }
        }
    };

    // ✅ EXPORT CSV CORRIGÉ
    const exportCSV = async (event) => {
        try {
            const response = await api.get(`/registrations/?event_id=${event.id}`);
            const registrations = response.data;

            if (!registrations || registrations.length === 0) {
                alert(`Aucun participant inscrit pour "${event.title}".`);
                return;
            }

            // Préparer les données pour le CSV
            const data = registrations.map(reg => ({
                "Événement": event.title,
                "Email Participant": reg.user_email || 'N/A',
                "Date d'inscription": new Date(reg.registered_at).toLocaleString('fr-FR')
            }));

            // Générer le CSV avec Papa Parse
            const csv = Papa.unparse(data);
            
            // Créer un Blob et télécharger
            const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `participants_${event.title.replace(/\s+/g, '_')}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            setActiveExportMenu(null);
            alert(`✅ Export CSV réussi pour "${event.title}" !`);
        } catch (err) {
            console.error("Erreur export CSV:", err);
            alert("❌ Erreur lors de l'export CSV. Vérifiez la console.");
        }
    };

    //  EXPORT PDF
    const exportPDF = async (event) => {
    try {
        const response = await api.get(`/registrations/?event_id=${event.id}`);
        const registrations = response.data;

        if (!registrations || registrations.length === 0) {
            alert(`Aucun participant inscrit pour "${event.title}".`);
            return;
        }

        const doc = new jsPDF();
        
        doc.setFontSize(18);
        doc.setTextColor(79, 70, 229);
        doc.text('Liste des participants', 14, 20);
        
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        doc.text(`Événement : ${event.title}`, 14, 30);
        doc.text(`Lieu : ${event.location}`, 14, 37);
        doc.text(`Date : ${new Date(event.date).toLocaleDateString('fr-FR')}`, 14, 44);
        doc.text(`Total inscrits : ${registrations.length}`, 14, 51);

        const tableData = registrations.map((reg, index) => [
            index + 1,
            reg.user_email || 'N/A',
            new Date(reg.registered_at).toLocaleString('fr-FR')
        ]);

        // ✅ SYNTAXE CORRECTE
        autoTable(doc, {
            startY: 58,
            head: [['N°', 'Email Participant', "Date d'inscription"]],
            body: tableData,
            theme: 'striped',
            headStyles: { 
                fillColor: [79, 70, 229],
                textColor: 255,
                fontStyle: 'bold'
            },
            styles: {
                fontSize: 10,
                cellPadding: 5
            },
            alternateRowStyles: {
                fillColor: [245, 247, 250]
            }
        });

        doc.save(`participants_${event.title.replace(/\s+/g, '_')}.pdf`);
        setActiveExportMenu(null);
        alert(`✅ Export PDF réussi pour "${event.title}" !`);
    } catch (err) {
        console.error("Erreur export PDF:", err);
        alert("❌ Erreur lors de l'export PDF.");
    }
};

    const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444'];

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto mb-4"></div>
                    <p className="font-bold text-indigo-600">Chargement du dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="py-8 px-4 max-w-7xl mx-auto space-y-8">
            {/* Header et Filtres */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-gray-900">Dashboard Organisateur</h2>
                    <p className="text-gray-500 mt-1">Gérez vos événements et suivez vos statistiques</p>
                </div>
                <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
                    <Filter size={18} className="text-gray-400 ml-2"/>
                    <input 
                        type="date" 
                        className="text-sm outline-none" 
                        onChange={(e) => setFilter({...filter, start: e.target.value})} 
                        value={filter.start} 
                        placeholder="Date début"
                    />
                    <span className="text-gray-300">→</span>
                    <input 
                        type="date" 
                        className="text-sm outline-none" 
                        onChange={(e) => setFilter({...filter, end: e.target.value})} 
                        value={filter.end}
                        placeholder="Date fin"
                    />
                    {(filter.start || filter.end) && (
                        <button 
                            onClick={() => setFilter({start: '', end: ''})} 
                            className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition"
                            title="Réinitialiser les filtres"
                        >
                            <RefreshCcw size={16}/>
                        </button>
                    )}
                </div>
            </div>

            {/* Cartes Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
                    <div className="p-4 bg-indigo-50 rounded-2xl text-indigo-600">
                        <Eye size={24}/>
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm font-medium">Vues totales</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalViews}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
                    <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-600">
                        <Users size={24}/>
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm font-medium">Inscrits totaux</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalRegistrations}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
                    <div className="p-4 bg-amber-50 rounded-2xl text-amber-600">
                        <Calendar size={24}/>
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm font-medium">Événements</p>
                        <p className="text-2xl font-bold text-gray-900">{filteredEvents.length}</p>
                    </div>
                </div>
            </div>

            {/* Graphiques */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold mb-4 text-gray-800">Inscriptions par événement</h3>
                    {filteredEvents.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={filteredEvents}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="title" hide />
                                <YAxis />
                                <Tooltip 
                                    contentStyle={{
                                        borderRadius: '12px', 
                                        border:'none',
                                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                                    }} 
                                />
                                <Bar 
                                    dataKey="participant_count" 
                                    name="Inscrits" 
                                    fill="#4f46e5" 
                                    radius={[8, 8, 0, 0]} 
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex h-64 items-center justify-center text-gray-400">
                            Aucune donnée disponible
                        </div>
                    )}
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold mb-4 text-gray-800">Répartition des vues</h3>
                    {filteredEvents.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie 
                                    data={filteredEvents} 
                                    dataKey="views" 
                                    nameKey="title" 
                                    cx="50%" 
                                    cy="50%" 
                                    innerRadius={60} 
                                    outerRadius={100}
                                    paddingAngle={5}
                                >
                                    {filteredEvents.map((_, index) => (
                                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex h-64 items-center justify-center text-gray-400">
                            Aucune donnée disponible
                        </div>
                    )}
                </div>
            </div>

            {/* Tableau des événements */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50/50">
                            <tr>
                                <th className="p-5 font-bold text-gray-500 text-sm uppercase">Événement</th>
                                <th className="p-5 font-bold text-gray-500 text-sm text-center uppercase">Vues</th>
                                <th className="p-5 font-bold text-gray-500 text-sm text-center uppercase">Inscrits</th>
                                <th className="p-5 font-bold text-gray-500 text-sm text-right uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredEvents.map(event => (
                                <tr key={event.id} className="hover:bg-indigo-50/30 transition">
                                    <td className="p-5">
                                        <Link to={`/event/${event.id}`} className="group block">
                                            <p className="font-bold text-gray-800 group-hover:text-indigo-600 transition">
                                                {event.title}
                                            </p>
                                            <p className="text-xs text-gray-400 uppercase mt-1">
                                                📍 {event.location} • {new Date(event.date).toLocaleDateString('fr-FR')}
                                            </p>
                                        </Link>
                                    </td>
                                    <td className="p-5 text-center text-gray-600 font-medium">
                                        {event.views || 0}
                                    </td>
                                    <td className="p-5 text-center">
                                        <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-black">
                                            {event.participant_count || 0}
                                        </span>
                                    </td>
                                    <td className="p-5">
                                        <div className="flex justify-end gap-2 relative">
                                            {/* Menu Export */}
                                            <div className="relative">
                                                <button 
                                                    onClick={() => setActiveExportMenu(activeExportMenu === event.id ? null : event.id)} 
                                                    className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition flex items-center gap-1"
                                                    title="Exporter les participants"
                                                >
                                                    <Download size={20} />
                                                    <ChevronDown size={14} />
                                                </button>
                                                {activeExportMenu === event.id && (
                                                    <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                                                        <button 
                                                            onClick={() => exportCSV(event)} 
                                                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-emerald-50 transition"
                                                        >
                                                            <FileText size={16} /> 
                                                            Export CSV
                                                        </button>
                                                        <button 
                                                            onClick={() => exportPDF(event)} 
                                                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-rose-50 transition border-t"
                                                        >
                                                            <FileDown size={16} /> 
                                                            Export PDF
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                            
                                            {/* Bouton Modifier */}
                                            <Link 
                                                to={`/edit-event/${event.id}`} 
                                                className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition"
                                                title="Modifier l'événement"
                                            >
                                                <Edit size={20} />
                                            </Link>
                                            
                                            {/* Bouton Supprimer */}
                                            <button 
                                                onClick={() => handleDelete(event.id)} 
                                                className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition"
                                                title="Supprimer l'événement"
                                            >
                                                <Trash2 size={20} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredEvents.length === 0 && (
                    <div className="p-10 text-center">
                        <Calendar className="mx-auto mb-4 text-gray-300" size={48} />
                        <p className="text-gray-400 text-lg">Aucun événement trouvé</p>
                        <Link 
                            to="/create-event" 
                            className="inline-block mt-4 bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-indigo-700 transition"
                        >
                            Créer un événement
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
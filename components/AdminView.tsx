import React, { useState, useMemo, useCallback } from 'react';
import { Patient, Appointment, AppointmentStatus, Schedule } from '../types';
import { PATIENTS, APPOINTMENTS, DENTISTS, CLINICAL_HISTORY, SCHEDULES } from '../data';
import { Card, Modal, CalendarIcon, UserGroupIcon, ClockIcon, CheckCircleIcon, XCircleIcon, TabButton } from './shared';

// Admin View: Main component
const AdminView: React.FC = () => {
    const [activeTab, setActiveTab] = useState('dashboard');

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <Dashboard />;
            case 'patients':
                return <PatientManagement />;
            case 'appointments':
                return <AppointmentCalendar />;
            default:
                return <Dashboard />;
        }
    };
    
    return (
        <div>
            <div className="mb-6 bg-white p-2 rounded-lg shadow-sm flex space-x-2">
                <TabButton title="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
                <TabButton title="Gestión de Pacientes" active={activeTab === 'patients'} onClick={() => setActiveTab('patients')} />
                <TabButton title="Panel de Citas" active={activeTab === 'appointments'} onClick={() => setActiveTab('appointments')} />
            </div>
            {renderContent()}
        </div>
    );
};


// Dashboard component
const Dashboard: React.FC = () => {
    const today = new Date().toISOString().split('T')[0];
    const todaysAppointments = useMemo(() => APPOINTMENTS.filter(a => a.date === today), [today]);
    const latestPatients = useMemo(() => [...PATIENTS].sort((a, b) => b.id - a.id).slice(0, 5), []);

    const quickStats = useMemo(() => {
        const attended = todaysAppointments.filter(a => a.status === AppointmentStatus.Completed).length;
        const pending = todaysAppointments.filter(a => a.status === AppointmentStatus.Scheduled).length;
        return { total: todaysAppointments.length, attended, pending };
    }, [todaysAppointments]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick Stats */}
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard icon={<CalendarIcon />} title="Citas para Hoy" value={quickStats.total} color="blue" />
                <StatCard icon={<CheckCircleIcon />} title="Citas Atendidas" value={quickStats.attended} color="green" />
                <StatCard icon={<ClockIcon />} title="Citas Pendientes" value={quickStats.pending} color="yellow" />
            </div>

            {/* Appointments for Today */}
            <Card title="Citas para Hoy" className="lg:col-span-2">
                <div className="space-y-3">
                    {todaysAppointments.length > 0 ? (todaysAppointments.map(app => {
                        const patient = PATIENTS.find(p => p.id === app.patientId);
                        const dentist = DENTISTS.find(d => d.id === app.dentistId);
                        return (
                            <div key={app.id} className="p-3 bg-gray-50 rounded-lg flex justify-between items-center">
                                <div>
                                    <p className="font-semibold text-gray-800">{app.startTime}</p>
                                    <p className="text-sm text-gray-600">{patient?.name} {patient?.lastName}</p>
                                    <p className="text-xs text-gray-500">{dentist?.fullName}</p>
                                </div>
                                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${app.status === AppointmentStatus.Scheduled ? 'bg-blue-100 text-blue-800' : app.status === AppointmentStatus.Completed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {app.status}
                                </span>
                            </div>
                        );
                    })) : <p className="text-gray-500">No hay citas programadas para hoy.</p>}
                </div>
            </Card>

            {/* Last Registered Patients */}
            <Card title="Últimos Pacientes Registrados">
                <div className="space-y-4">
                    {latestPatients.map(patient => (
                        <div key={patient.id} className="flex items-center">
                            <div className="bg-primary-light text-primary-dark rounded-full h-10 w-10 flex items-center justify-center font-bold">
                                {patient.name.charAt(0)}{patient.lastName.charAt(0)}
                            </div>
                            <div className="ml-3">
                                <p className="font-semibold text-gray-800">{patient.name} {patient.lastName}</p>
                                <p className="text-sm text-gray-500">{patient.contactEmail}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
};

const StatCard: React.FC<{icon: React.ReactNode, title: string, value: number, color: string}> = ({ icon, title, value, color }) => {
    const colors = {
        blue: 'from-blue-400 to-blue-500',
        green: 'from-green-400 to-green-500',
        yellow: 'from-yellow-400 to-yellow-500',
    }
    return (
        <div className={`bg-gradient-to-br ${colors[color]} text-white p-6 rounded-xl shadow-lg`}>
            <div className="flex items-center">
                <div className="p-3 bg-white bg-opacity-30 rounded-full">{icon}</div>
                <div className="ml-4">
                    <p className="text-lg font-semibold">{title}</p>
                    <p className="text-3xl font-bold">{value}</p>
                </div>
            </div>
        </div>
    );
};

// Patient Management component
const PatientManagement: React.FC = () => {
    const [patients, setPatients] = useState<Patient[]>(PATIENTS);
    const [searchQuery, setSearchQuery] = useState('');
    const [modalMode, setModalMode] = useState<'create' | 'view' | 'edit' | null>(null);
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const handleOpenModal = (mode: 'create' | 'view' | 'edit', patient: Patient | null = null) => {
        setModalMode(mode);
        setSelectedPatient(patient);
    };

    const handleCloseModal = () => {
        setModalMode(null);
        setSelectedPatient(null);
    };

    const handleCreatePatient = (newPatientData: Omit<Patient, 'id'>) => {
        const patientWithId = { ...newPatientData, id: Math.max(...patients.map(p => p.id), 0) + 1 };
        setPatients(prev => [...prev, patientWithId].sort((a,b) => a.name.localeCompare(b.name)));
        handleCloseModal();
        setSuccessMessage(`Paciente ${patientWithId.name} ${patientWithId.lastName} registrado con éxito.`);
        setTimeout(() => setSuccessMessage(null), 4000);
    };
    
    const handleUpdatePatient = (updatedPatient: Patient) => {
        setPatients(prev => prev.map(p => p.id === updatedPatient.id ? updatedPatient : p));
        setSelectedPatient(updatedPatient);
        setModalMode('view'); 
        setSuccessMessage(`Información de ${updatedPatient.name} ${updatedPatient.lastName} actualizada con éxito.`);
        setTimeout(() => setSuccessMessage(null), 4000);
    };

    const filteredPatients = useMemo(() => {
        if (!searchQuery) return patients;
        const lowercasedQuery = searchQuery.toLowerCase();
        return patients.filter(patient =>
            `${patient.name.toLowerCase()} ${patient.lastName.toLowerCase()}`.includes(lowercasedQuery) ||
            patient.dni.toLowerCase().includes(lowercasedQuery) ||
            patient.id.toString().includes(lowercasedQuery)
        );
    }, [patients, searchQuery]);

    const getModalTitle = () => {
        if (modalMode === 'create') return 'Registrar Nuevo Paciente';
        if (modalMode === 'edit') return `Editando a ${selectedPatient?.name} ${selectedPatient?.lastName}`;
        if (modalMode === 'view') return 'Detalles del Paciente';
        return '';
    };

    return (
        <Card title="Gestión de Pacientes">
            {successMessage && (
                <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4" role="alert">
                    <p className="font-bold">Éxito</p>
                    <p>{successMessage}</p>
                </div>
            )}
             <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
                <div className="relative w-full md:w-1/3">
                    <input
                        type="text"
                        placeholder="Buscar por nombre, DNI, historia clínica..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full p-2 pl-10 border rounded-lg focus:ring-primary focus:border-primary"
                    />
                    <svg className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                </div>
                <button 
                    onClick={() => handleOpenModal('create')}
                    className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg flex items-center w-full md:w-auto justify-center"
                >
                    <UserGroupIcon className="w-5 h-5 mr-2" />
                    Registrar Nuevo Paciente
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Nombre Completo</th>
                            <th scope="col" className="px-6 py-3">DNI</th>
                            <th scope="col" className="px-6 py-3">Teléfono</th>
                            <th scope="col" className="px-6 py-3">Email</th>
                            <th scope="col" className="px-6 py-3">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPatients.length > 0 ? (
                            filteredPatients.map(patient => (
                                <tr key={patient.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{patient.name} {patient.lastName}</td>
                                    <td className="px-6 py-4">{patient.dni}</td>
                                    <td className="px-6 py-4">{patient.phone}</td>
                                    <td className="px-6 py-4">{patient.contactEmail}</td>
                                    <td className="px-6 py-4">
                                        <button onClick={() => handleOpenModal('view', patient)} className="font-medium text-primary hover:underline">Ver Detalles</button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="text-center py-4 text-gray-500">
                                    No se encontraron pacientes que coincidan con la búsqueda.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={modalMode !== null} onClose={handleCloseModal} title={getModalTitle()}>
               {modalMode === 'view' && selectedPatient && (
                   <PatientDetail 
                        patient={selectedPatient} 
                        onEdit={() => handleOpenModal('edit', selectedPatient)} 
                   />
               )}
               {(modalMode === 'create' || (modalMode === 'edit' && selectedPatient)) && (
                   <PatientForm 
                        onSubmit={modalMode === 'create' ? handleCreatePatient : handleUpdatePatient} 
                        onCancel={modalMode === 'edit' && selectedPatient ? () => handleOpenModal('view', selectedPatient) : handleCloseModal}
                        initialData={modalMode === 'edit' ? selectedPatient : undefined} 
                   />
               )}
            </Modal>
        </Card>
    );
};


// Patient Form component (for Modal)
const PatientForm: React.FC<{
    onSubmit: (patient: Patient | Omit<Patient, 'id'>) => void;
    onCancel: () => void;
    initialData?: Patient | null;
}> = ({ onSubmit, onCancel, initialData }) => {
    const [formData, setFormData] = useState({
        name: initialData?.name || '',
        lastName: initialData?.lastName || '',
        dni: initialData?.dni || '',
        birthDate: initialData?.birthDate || '',
        phone: initialData?.phone || '',
        contactEmail: initialData?.contactEmail || '',
        address: initialData?.address || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (initialData) {
            onSubmit({ ...initialData, ...formData });
        } else {
            onSubmit(formData);
        }
    };

    const inputClass = "w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary";

    return (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700">Nombre</label><input name="name" required value={formData.name} onChange={handleChange} className={inputClass} /></div>
            <div><label className="block text-sm font-medium text-gray-700">Apellidos</label><input name="lastName" required value={formData.lastName} onChange={handleChange} className={inputClass} /></div>
            <div><label className="block text-sm font-medium text-gray-700">DNI</label><input name="dni" required value={formData.dni} onChange={handleChange} className={inputClass} /></div>
            <div><label className="block text-sm font-medium text-gray-700">Fecha de Nacimiento</label><input name="birthDate" type="date" required value={formData.birthDate} onChange={handleChange} className={inputClass} /></div>
            <div><label className="block text-sm font-medium text-gray-700">Teléfono</label><input name="phone" required value={formData.phone} onChange={handleChange} className={inputClass} /></div>
            <div><label className="block text-sm font-medium text-gray-700">Email de Contacto</label><input name="contactEmail" type="email" required value={formData.contactEmail} onChange={handleChange} className={inputClass} /></div>
            <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700">Dirección</label><input name="address" required value={formData.address} onChange={handleChange} className={inputClass} /></div>
            
            <div className="md:col-span-2 text-right flex gap-2 justify-end mt-4">
                 <button type="button" onClick={onCancel} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors">Cancelar</button>
                <button type="submit" className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg transition-colors">
                    {initialData ? 'Guardar Cambios' : 'Guardar Paciente'}
                </button>
            </div>
        </form>
    );
};

const PatientDetail: React.FC<{patient: Patient; onEdit: () => void}> = ({ patient, onEdit }) => {
    const [showHistory, setShowHistory] = useState(false);

    const patientHistory = useMemo(() => {
        return CLINICAL_HISTORY
            .filter(entry => entry.patientId === patient.id)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [patient.id]);
    
    const getDentistName = (dentistId: number) => DENTISTS.find(d => d.id === dentistId)?.fullName || 'N/A';

    return (
        <div className="space-y-4">
            <div>
                <h4 className="font-bold text-lg text-gray-800 mb-2">Información del Paciente</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 text-sm p-4 bg-gray-50 rounded-lg">
                    <p><strong>Nombre:</strong> {patient.name} {patient.lastName}</p>
                    <p><strong>DNI:</strong> {patient.dni}</p>
                    <p><strong>Fecha de Nacimiento:</strong> {patient.birthDate}</p>
                    <p><strong>Teléfono:</strong> {patient.phone}</p>
                    <p className="md:col-span-2"><strong>Email:</strong> {patient.contactEmail}</p>
                    <p className="md:col-span-2"><strong>Dirección:</strong> {patient.address}</p>
                </div>
            </div>
            
            <div className="pt-2">
                 <button 
                        onClick={() => setShowHistory(!showHistory)}
                        className="bg-primary-light text-primary-dark font-semibold py-2 px-4 rounded-lg hover:bg-primary hover:text-white transition-colors w-full text-left"
                    >
                        {showHistory ? 'Ocultar Historial Clínico' : 'Ver Historial Clínico'}
                    </button>
                {showHistory && (
                    <div className="mt-2">
                        {patientHistory.length > 0 ? (
                            <div className="space-y-3 max-h-60 overflow-y-auto pr-2 border-t pt-4">
                                {patientHistory.map(entry => (
                                    <div key={entry.id} className="p-3 bg-gray-50 rounded-md border-l-4 border-primary-light">
                                        <p className="font-semibold">{entry.treatment}</p>
                                        <p className="text-xs text-gray-500 mb-1">
                                            {new Date(entry.date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })} - {getDentistName(entry.dentistId)}
                                        </p>
                                        <p className="text-sm text-gray-700">{entry.description}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 mt-2 border-t pt-4">No hay historial clínico registrado.</p>
                        )}
                    </div>
                )}
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
                 <button onClick={onEdit} className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg transition-colors">Editar</button>
            </div>
        </div>
    );
};


// Appointment Calendar component
const AppointmentCalendar: React.FC = () => {
    const [appointments, setAppointments] = useState(APPOINTMENTS);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState<{date: string, time: string, dentistId: number} | null>(null);
    const [viewingAppointment, setViewingAppointment] = useState<Appointment | null>(null);

    // --- Week Navigation Logic ---
    const getStartOfWeek = (date: Date): Date => {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Sunday
        d.setDate(diff);
        return d;
    };
    const [currentWeekStart, setCurrentWeekStart] = useState(getStartOfWeek(new Date()));

    const handlePreviousWeek = () => {
        const newDate = new Date(currentWeekStart);
        newDate.setDate(newDate.getDate() - 7);
        setCurrentWeekStart(newDate);
    };

    const handleNextWeek = () => {
        const newDate = new Date(currentWeekStart);
        newDate.setDate(newDate.getDate() + 7);
        setCurrentWeekStart(newDate);
    };

    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    const weekRangeString = `${currentWeekStart.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })} - ${weekEnd.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}`;
    // --- End of Week Navigation Logic ---

    const openModal = (date: string, time: string, dentistId: number) => {
        setSelectedSlot({date, time, dentistId});
        setIsModalOpen(true);
    };
    
    const closeModal = () => {
        setSelectedSlot(null);
        setIsModalOpen(false);
    };
    
    const handleAddAppointment = (appointment: Omit<Appointment, 'id'>) => {
        setAppointments(prev => [...prev, { ...appointment, id: Date.now() }]);
        closeModal();
    };
    
    // Use half-hour slots for more granularity
    const timeSlots = Array.from({ length: (20 - 8) * 2 }, (_, i) => {
        const hour = 8 + Math.floor(i / 2);
        const minute = (i % 2) * 30;
        return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    });
    
    const weekDays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

    // Helper to check if a time is within a schedule
    const isWithinSchedule = (time: string, schedule: Schedule | undefined) => {
        if (!schedule) return false;
        return time >= schedule.startTime && time < schedule.endTime;
    };

    return (
        <Card title="Calendario de Citas Semanal">
            {/* Week Navigation Header */}
            <div className="flex justify-between items-center mb-4 p-2 bg-gray-50 rounded-lg">
                <button onClick={handlePreviousWeek} className="p-2 rounded-full hover:bg-gray-200 transition-colors">
                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
                </button>
                <h3 className="text-lg font-bold text-gray-700">{weekRangeString}</h3>
                <button onClick={handleNextWeek} className="p-2 rounded-full hover:bg-gray-200 transition-colors">
                     <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                </button>
            </div>

            <div className="overflow-x-auto">
                <div className="min-w-[1024px]"> {/* Set a min-width for horizontal scrolling */}
                    <div className="grid grid-cols-[100px_repeat(7,1fr)] gap-1 text-center font-bold text-gray-700 mb-2">
                        <div></div> {/* Empty corner */}
                        {weekDays.map((day, dayIndex) => {
                            const date = new Date(currentWeekStart);
                            date.setDate(date.getDate() + dayIndex);
                            const isToday = date.toDateString() === new Date().toDateString();
                            return (
                                <div key={day} className={`p-2 rounded-md ${isToday ? 'bg-primary text-white' : 'bg-gray-100'}`}>
                                    <p>{day}</p>
                                    <p className="text-sm font-normal">{date.getDate()}</p>
                                </div>
                            );
                        })}
                    </div>

                    {DENTISTS.map(dentist => (
                        <div key={dentist.id} className="mt-4">
                            <h4 className="font-semibold text-primary-dark text-lg mb-2 p-2 bg-secondary rounded-md">{dentist.fullName} ({dentist.specialty})</h4>
                            <div className="grid grid-cols-[100px_repeat(7,1fr)] gap-1 text-sm">
                                {timeSlots.map(time => (
                                    <React.Fragment key={`${dentist.id}-${time}`}>
                                        <div className="p-2 font-mono text-gray-500 flex items-center justify-center border-r h-14">{time}</div>
                                        {weekDays.map((_, dayIndex) => {
                                            const date = new Date(currentWeekStart);
                                            date.setDate(date.getDate() + dayIndex);
                                            const dateString = date.toISOString().split('T')[0];
                                            const dayOfWeek = date.getDay() === 0 ? 7 : date.getDay();

                                            const schedule = SCHEDULES.find(s => s.dentistId === dentist.id && s.dayOfWeek === dayOfWeek);
                                            const isWorking = isWithinSchedule(time, schedule);

                                            const appointment = appointments.find(a => 
                                                a.dentistId === dentist.id && 
                                                a.date === dateString && 
                                                a.startTime === time
                                            );
                                            
                                            if (!isWorking) {
                                                return <div key={dayIndex} className="bg-gray-200 h-14 opacity-50"></div>; // Not working
                                            }
                                            
                                            if (appointment) {
                                                const patient = PATIENTS.find(p => p.id === appointment.patientId);
                                                const statusColor = {
                                                    [AppointmentStatus.Scheduled]: 'bg-blue-200 border-blue-400 text-blue-800',
                                                    [AppointmentStatus.Completed]: 'bg-green-200 border-green-400 text-green-800',
                                                    [AppointmentStatus.Canceled]: 'bg-red-200 border-red-400 text-red-800',
                                                }[appointment.status];
                                                return (
                                                    <div key={dayIndex} onClick={() => setViewingAppointment(appointment)} className={`p-1 rounded border-l-4 cursor-pointer hover:shadow-lg transition-shadow h-14 flex flex-col justify-center text-center ${statusColor}`}>
                                                        <p className="font-semibold text-xs truncate">{patient?.name.split(' ')[0]} {patient?.lastName.split(' ')[0]}</p>
                                                        <p className="text-xs opacity-80">{appointment.status}</p>
                                                    </div>
                                                );
                                            }
                                            
                                            return (
                                                <div key={dayIndex} onClick={() => openModal(dateString, time, dentist.id)} className="bg-gray-100 hover:bg-green-200 cursor-pointer h-14 transition-colors"></div>
                                            );
                                        })}
                                    </React.Fragment>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <Modal isOpen={isModalOpen} onClose={closeModal} title="Asignar Nueva Cita">
                {selectedSlot && <AppointmentForm slot={selectedSlot} onSubmit={handleAddAppointment} />}
            </Modal>
             <Modal isOpen={!!viewingAppointment} onClose={() => setViewingAppointment(null)} title="Detalles de la Cita">
                {viewingAppointment && <AppointmentDetailModal appointment={viewingAppointment} />}
            </Modal>
        </Card>
    );
};

const AppointmentForm: React.FC<{slot: {date: string, time: string, dentistId: number}, onSubmit: (app: Omit<Appointment, 'id'>) => void}> = ({ slot, onSubmit }) => {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const newAppointment = {
            patientId: Number(formData.get('patientId')),
            dentistId: slot.dentistId,
            date: slot.date,
            startTime: slot.time,
            status: AppointmentStatus.Scheduled,
        };
        onSubmit(newAppointment);
    }

    return (
        <form onSubmit={handleSubmit}>
            <p className="mb-4"><strong>Fecha:</strong> {slot.date} <strong>Hora:</strong> {slot.time}</p>
            <div className="mb-4">
                <label htmlFor="patientId" className="block mb-2 text-sm font-medium text-gray-900">Seleccionar Paciente</label>
                <select name="patientId" id="patientId" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary focus:border-primary block w-full p-2.5" required>
                    {PATIENTS.map(p => <option key={p.id} value={p.id}>{p.name} {p.lastName}</option>)}
                </select>
            </div>
            <div className="text-right">
                <button type="submit" className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg">Confirmar Cita</button>
            </div>
        </form>
    )
};

const AppointmentDetailModal: React.FC<{appointment: Appointment}> = ({appointment}) => {
    const patient = PATIENTS.find(p => p.id === appointment.patientId);
    const dentist = DENTISTS.find(d => d.id === appointment.dentistId);

    if(!patient || !dentist) return <p>No se encontraron datos.</p>;

    return (
        <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-bold text-gray-800 text-lg mb-1">Paciente</h4>
                <p>{patient.name} {patient.lastName}</p>
                <p className="text-sm text-gray-600">{patient.contactEmail}</p>
            </div>
             <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-bold text-gray-800 text-lg mb-1">Detalles de la Cita</h4>
                <p><strong>Odontólogo:</strong> {dentist.fullName}</p>
                <p><strong>Fecha:</strong> {new Date(appointment.date + 'T00:00:00').toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <p><strong>Hora:</strong> {appointment.startTime}</p>
                <p><strong>Estado:</strong> <span className="font-semibold">{appointment.status}</span></p>
            </div>
        </div>
    );
}

export default AdminView;
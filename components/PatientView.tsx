import React, { useState, useMemo } from 'react';
import { Appointment, Dentist, AppointmentStatus } from '../types';
import { DENTISTS, SCHEDULES, APPOINTMENTS as APPOINTMENTS_DATA } from '../data';
import { Card, TabButton, CalendarIcon, ClockIcon, Modal } from './shared';

// Booking Flow Component: Encapsulates the multi-step booking process
const BookingFlow: React.FC<{
  appointments: Appointment[],
  onBookAppointment: (appointmentData: Omit<Appointment, 'id' | 'status'>) => void
}> = ({ appointments, onBookAppointment }) => {
  const [step, setStep] = useState(1);
  const [selectedDentist, setSelectedDentist] = useState<Dentist | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  // In a real app, this ID would come from the logged-in user's context
  const currentPatientId = 1;

  const handleSelectDentist = (dentist: Dentist) => {
    setSelectedDentist(dentist);
    setStep(2);
  };
  
  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
    setSelectedTime(null);
    setStep(3);
  };
  
  const handleSelectTime = (time: string) => {
    setSelectedTime(time);
    setStep(4);
  };

  const handleConfirmBooking = () => {
    if (!selectedDentist || !selectedDate || !selectedTime) return;
    
    onBookAppointment({
      patientId: currentPatientId,
      dentistId: selectedDentist.id,
      date: selectedDate.toISOString().split('T')[0],
      startTime: selectedTime,
    });
    resetFlow();
  };

  const resetFlow = () => {
    setStep(1);
    setSelectedDentist(null);
    setSelectedDate(null);
    setSelectedTime(null);
  }

  const renderStep = () => {
    switch (step) {
      case 1:
        return <Step1SelectDentist onSelect={handleSelectDentist} />;
      case 2:
        return <Step2SelectDay dentist={selectedDentist!} onSelectDate={handleSelectDate} onBack={() => setStep(1)} />;
      case 3:
        return <Step3SelectTime dentist={selectedDentist!} date={selectedDate!} appointments={appointments} onSelectTime={handleSelectTime} onBack={() => setStep(2)} />;
      case 4:
        return <Step4Confirm dentist={selectedDentist!} date={selectedDate!} time={selectedTime!} onConfirm={handleConfirmBooking} onBack={() => setStep(3)} />;
      default:
        return null;
    }
  };

  return (
    <Card title="Reservar Cita en Línea">
        <div className="p-4">
            {renderStep()}
        </div>
    </Card>
  );
};


// My Appointments Component: Displays upcoming appointments for the patient
const MyAppointments: React.FC<{
  appointments: Appointment[];
  onStartReschedule: (appointment: Appointment) => void;
  onInitiateCancel: (appointment: Appointment) => void;
}> = ({ appointments, onStartReschedule, onInitiateCancel }) => {
    // In a real app, this ID would come from the logged-in user's context
    const currentPatientId = 1; 

    const upcomingAppointments = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Set to start of day for comparison

        return appointments
            .filter(app => 
                app.patientId === currentPatientId &&
                app.status !== AppointmentStatus.Completed &&
                new Date(app.date) >= today
            )
            .sort((a, b) => {
                // Primary sort: Scheduled before Canceled
                if (a.status === AppointmentStatus.Scheduled && b.status === AppointmentStatus.Canceled) return -1;
                if (a.status === AppointmentStatus.Canceled && b.status === AppointmentStatus.Scheduled) return 1;
                
                // Secondary sort: by date
                return new Date(a.date).getTime() - new Date(b.date).getTime();
            });
    }, [appointments]);

    const getDentistInfo = (dentistId: number) => DENTISTS.find(d => d.id === dentistId);

    return (
        <Card title="Mis Próximas Citas">
            <div className="space-y-4">
                {upcomingAppointments.length > 0 ? (
                    upcomingAppointments.map(app => {
                        const dentist = getDentistInfo(app.dentistId);
                        const isCanceled = app.status === AppointmentStatus.Canceled;

                        // Cancellation Policy Logic: Can only cancel if > 12 hours away
                        const appointmentDateTime = new Date(`${app.date}T${app.startTime}`);
                        const hoursUntilAppointment = (appointmentDateTime.getTime() - new Date().getTime()) / 3600000; // ms to hours
                        const canCancel = hoursUntilAppointment >= 12;

                        return (
                            <div key={app.id} className={`p-4 bg-secondary rounded-lg border-l-4 ${isCanceled ? 'border-red-400 opacity-70' : 'border-primary'} shadow-sm transition-all`}>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className={`font-bold text-lg ${isCanceled ? 'text-gray-600' : 'text-primary-dark'}`}>{dentist?.fullName}</p>
                                        <p className="text-sm text-gray-600 mb-2">{dentist?.specialty}</p>
                                    </div>
                                    {isCanceled && (
                                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                                            Cancelada
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center text-gray-700">
                                    <CalendarIcon className="w-5 h-5 mr-2" />
                                    <span className={isCanceled ? 'line-through' : ''}>{new Date(app.date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                </div>
                                <div className="flex items-center text-gray-700 mt-1">
                                    <ClockIcon className="w-5 h-5 mr-2" />
                                    <span className={isCanceled ? 'line-through' : ''}>{app.startTime}</span>
                                </div>
                                {!isCanceled && (
                                    <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-end space-x-3">
                                        <button 
                                            onClick={() => onStartReschedule(app)}
                                            className="bg-primary-light text-primary-dark font-semibold py-2 px-4 rounded-lg hover:bg-primary hover:text-white transition-colors text-sm"
                                        >
                                            Modificar
                                        </button>
                                        <div className="relative group">
                                            <button 
                                                onClick={() => onInitiateCancel(app)}
                                                disabled={!canCancel}
                                                className="bg-red-100 text-red-700 font-semibold py-2 px-4 rounded-lg hover:bg-red-200 transition-colors text-sm disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed"
                                            >
                                                Cancelar
                                            </button>
                                            {!canCancel && (
                                                 <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-max px-3 py-1 bg-gray-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                                    Solo se puede cancelar con más de 12 horas de antelación.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    })
                ) : (
                    <p className="text-gray-500 text-center py-4">No tiene próximas citas programadas.</p>
                )}
            </div>
        </Card>
    );
};

const RescheduleFlow: React.FC<{
    appointment: Appointment;
    appointments: Appointment[];
    onConfirmReschedule: (newDate: Date, newTime: string) => void;
    onCancel: () => void;
}> = ({ appointment, appointments, onConfirmReschedule, onCancel }) => {
    const dentist = useMemo(() => DENTISTS.find(d => d.id === appointment.dentistId)!, [appointment.dentistId]);
    const [step, setStep] = useState(2); // Start at day selection
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);

    const handleSelectDate = (date: Date) => {
        setSelectedDate(date);
        setSelectedTime(null);
        setStep(3);
    };

    const handleSelectTime = (time: string) => {
        setSelectedTime(time);
        setStep(4);
    };

    const handleConfirm = () => {
        if (selectedDate && selectedTime) {
            onConfirmReschedule(selectedDate, selectedTime);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 2:
                return <Step2SelectDay dentist={dentist} onSelectDate={handleSelectDate} onBack={onCancel} />;
            case 3:
                return <Step3SelectTime dentist={dentist} date={selectedDate!} appointments={appointments} onSelectTime={handleSelectTime} onBack={() => setStep(2)} />;
            case 4:
                return <Step4Confirm title="Confirmar Cambio de Cita" dentist={dentist} date={selectedDate!} time={selectedTime!} onConfirm={handleConfirm} onBack={() => setStep(3)} />;
            default:
                return null;
        }
    };
    
    return (
        <Card title={`Reprogramar Cita con ${dentist.fullName}`}>
            <div className="p-4 space-y-4">
                <div className="bg-gray-100 p-3 rounded-lg border border-gray-200">
                    <p className="font-semibold">Cita Actual:</p>
                    <p className="text-sm text-gray-600">
                        {new Date(appointment.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })} a las {appointment.startTime}
                    </p>
                </div>
                {renderStep()}
            </div>
        </Card>
    );
};

// Modal Content for Cancellation Confirmation
const CancelConfirmationModal: React.FC<{
    appointment: Appointment;
    onConfirm: () => void;
    onCancel: () => void;
}> = ({ appointment, onConfirm, onCancel }) => {
    const dentist = DENTISTS.find(d => d.id === appointment.dentistId);
    return (
        <div>
            <p className="text-gray-700 mb-4">
                ¿Está seguro de que desea cancelar su cita con el/la <strong>{dentist?.fullName}</strong>
                {' el día '}
                <strong>{new Date(appointment.date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}</strong>
                {' a las '}
                <strong>{appointment.startTime}</strong>?
            </p>
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg mb-6">
                Esta acción no se puede deshacer.
            </p>
            <div className="flex justify-end space-x-4">
                <button
                    onClick={onCancel}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors"
                >
                    No, mantener cita
                </button>
                <button
                    onClick={onConfirm}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                >
                    Sí, cancelar cita
                </button>
            </div>
        </div>
    );
};


// Main Patient View: Handles tab navigation and state
const PatientView: React.FC = () => {
    const [activeTab, setActiveTab] = useState('my-appointments');
    const [appointments, setAppointments] = useState<Appointment[]>(APPOINTMENTS_DATA);
    const [appointmentToReschedule, setAppointmentToReschedule] = useState<Appointment | null>(null);
    const [appointmentToCancel, setAppointmentToCancel] = useState<Appointment | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    
    const showSuccessMessage = (message: string) => {
        setSuccessMessage(message);
        setTimeout(() => setSuccessMessage(null), 4000);
    };

    const handleStartReschedule = (appointment: Appointment) => {
        setAppointmentToReschedule(appointment);
    };

    const handleCancelReschedule = () => {
        setAppointmentToReschedule(null);
    };
    
    const handleConfirmReschedule = (newDate: Date, newTime: string) => {
        if (!appointmentToReschedule) return;
        setAppointments(currentAppointments =>
            currentAppointments.map(app =>
                app.id === appointmentToReschedule.id
                    ? { ...app, date: newDate.toISOString().split('T')[0], startTime: newTime }
                    : app
            )
        );
        setAppointmentToReschedule(null);
        showSuccessMessage('Cita reprogramada con éxito.');
    };

    const handleInitiateCancel = (appointment: Appointment) => {
        setAppointmentToCancel(appointment);
    };
    
    const handleCancelAppointment = (appointmentId: number) => {
        setAppointments(currentAppointments =>
            currentAppointments.map(app =>
                app.id === appointmentId ? { ...app, status: AppointmentStatus.Canceled } : app
            )
        );
        showSuccessMessage('Cita cancelada correctamente.');
    };
    
    const handleBookAppointment = (appointmentData: Omit<Appointment, 'id' | 'status'>) => {
        const newAppointment: Appointment = {
            ...appointmentData,
            id: Date.now(), // Use timestamp for unique ID in demo
            status: AppointmentStatus.Scheduled,
        };
        setAppointments(prev => [...prev, newAppointment]);
        setActiveTab('my-appointments'); // Switch to appointments tab after booking
        showSuccessMessage('Cita reservada con éxito.');
    };

    if (appointmentToReschedule) {
        return (
            <RescheduleFlow
                appointment={appointmentToReschedule}
                appointments={appointments}
                onConfirmReschedule={handleConfirmReschedule}
                onCancel={handleCancelReschedule}
            />
        );
    }

    return (
        <div>
            {successMessage && (
                <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded-md shadow-sm" role="alert">
                    <p className="font-bold">Éxito</p>
                    <p>{successMessage}</p>
                </div>
            )}
            <div className="mb-6 bg-white p-2 rounded-lg shadow-sm flex space-x-2">
                <TabButton title="Reservar Cita" active={activeTab === 'book'} onClick={() => setActiveTab('book')} />
                <TabButton title="Mis Próximas Citas" active={activeTab === 'my-appointments'} onClick={() => setActiveTab('my-appointments')} />
            </div>

            {activeTab === 'book' && <BookingFlow appointments={appointments} onBookAppointment={handleBookAppointment} />}
            {activeTab === 'my-appointments' && 
                <MyAppointments 
                    appointments={appointments} 
                    onStartReschedule={handleStartReschedule} 
                    onInitiateCancel={handleInitiateCancel} 
                />
            }
             {appointmentToCancel && (
                <Modal
                    isOpen={!!appointmentToCancel}
                    onClose={() => setAppointmentToCancel(null)}
                    title="Confirmar Cancelación de Cita"
                >
                    <CancelConfirmationModal
                        appointment={appointmentToCancel}
                        onConfirm={() => {
                            handleCancelAppointment(appointmentToCancel.id);
                            setAppointmentToCancel(null);
                        }}
                        onCancel={() => setAppointmentToCancel(null)}
                    />
                </Modal>
            )}
        </div>
    );
};

// --- Sub-components for Booking Flow ---

const Step1SelectDentist: React.FC<{ onSelect: (dentist: Dentist) => void }> = ({ onSelect }) => (
  <div>
    <h3 className="text-lg font-semibold mb-4">Paso 1: Seleccionar Odontólogo</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {DENTISTS.map(dentist => (
        <div key={dentist.id} onClick={() => onSelect(dentist)}
             className="p-4 border rounded-lg hover:shadow-lg hover:border-primary cursor-pointer transition-all">
          <p className="font-bold text-lg text-primary-dark">{dentist.fullName}</p>
          <p className="text-gray-600">{dentist.specialty}</p>
        </div>
      ))}
    </div>
  </div>
);

const Step2SelectDay: React.FC<{ dentist: Dentist; onSelectDate: (date: Date) => void; onBack: () => void; }> = ({ dentist, onSelectDate, onBack }) => {
    const [displayDate, setDisplayDate] = useState(new Date());

    const dentistSchedules = useMemo(() => 
        SCHEDULES.filter(s => s.dentistId === dentist.id).map(s => s.dayOfWeek), 
    [dentist.id]);

    const goToPrevMonth = () => {
        setDisplayDate(new Date(displayDate.getFullYear(), displayDate.getMonth() - 1, 1));
    };

    const goToNextMonth = () => {
        setDisplayDate(new Date(displayDate.getFullYear(), displayDate.getMonth() + 1, 1));
    };

    const renderCalendarDays = () => {
        const year = displayDate.getFullYear();
        const month = displayDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const days = [];
        const paddingDays = (firstDayOfMonth === 0) ? 6 : firstDayOfMonth - 1; 

        for (let i = 0; i < paddingDays; i++) {
            days.push(<div key={`pad-${i}`} className="p-2 text-center"></div>);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dayOfWeek = date.getDay() === 0 ? 7 : date.getDay();
            const isAvailable = dentistSchedules.includes(dayOfWeek);
            const isPast = date < today;
            const isDisabled = isPast || !isAvailable;

            days.push(
                <button
                    key={day}
                    disabled={isDisabled}
                    onClick={() => onSelectDate(date)}
                    className={`p-2 text-center rounded-full w-10 h-10 md:w-12 md:h-12 mx-auto flex items-center justify-center transition-colors
                        ${isDisabled
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'bg-primary-light text-primary-dark hover:bg-primary hover:text-white cursor-pointer'
                        }
                    `}
                >
                    {day}
                </button>
            );
        }
        return days;
    };

    return (
        <div>
            <h3 className="text-lg font-semibold mb-4">Paso 2: Seleccionar Día para <span className="text-primary">{dentist.fullName}</span></h3>
            
            <div className="flex justify-between items-center mb-4">
                <button onClick={goToPrevMonth} className="p-2 rounded-full hover:bg-gray-200 transition-colors">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
                </button>
                <h4 className="font-bold text-lg text-center">
                    {displayDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase())}
                </h4>
                <button onClick={goToNextMonth} className="p-2 rounded-full hover:bg-gray-200 transition-colors">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                </button>
            </div>

            <div className="grid grid-cols-7 gap-1 md:gap-2 text-center">
                {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(day => <div key={day} className="font-bold text-gray-500 text-xs md:text-sm">{day}</div>)}
                {renderCalendarDays()}
            </div>
            
            <button onClick={onBack} className="mt-6 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg">Atrás</button>
        </div>
    );
};


const Step3SelectTime: React.FC<{ dentist: Dentist; date: Date; appointments: Appointment[]; onSelectTime: (time: string) => void; onBack: () => void; }> = ({ dentist, date, appointments, onSelectTime, onBack }) => {
    
    const availableSlots = useMemo(() => {
        const dayOfWeek = date.getDay() === 0 ? 7 : date.getDay();
        const schedule = SCHEDULES.find(s => s.dentistId === dentist.id && s.dayOfWeek === dayOfWeek);
        if (!schedule) return [];

        const bookedTimes = appointments
            .filter(a => a.dentistId === dentist.id && a.date === date.toISOString().split('T')[0] && a.status === AppointmentStatus.Scheduled)
            .map(a => a.startTime);
        
        const slots = [];
        let currentTime = new Date(`${date.toISOString().split('T')[0]}T${schedule.startTime}`);
        const endTime = new Date(`${date.toISOString().split('T')[0]}T${schedule.endTime}`);

        while (currentTime < endTime) {
            const timeStr = currentTime.toTimeString().substring(0, 5);
            if (!bookedTimes.includes(timeStr)) {
                slots.push(timeStr);
            }
            currentTime.setMinutes(currentTime.getMinutes() + 30); // 30 min slots
        }
        return slots;
    }, [dentist, date, appointments]);

    return (
        <div>
            <h3 className="text-lg font-semibold mb-4">Paso 3: Seleccionar Hora para el {date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {availableSlots.length > 0 ? (
                    availableSlots.map(time => (
                        <button key={time} onClick={() => onSelectTime(time)}
                                className="p-3 bg-primary-light text-primary-dark font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors">
                            {time}
                        </button>
                    ))
                ) : (
                    <p className="col-span-full text-gray-500">No hay horarios disponibles para este día.</p>
                )}
            </div>
            <button onClick={onBack} className="mt-6 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg">Atrás</button>
        </div>
    );
};

const Step4Confirm: React.FC<{ title?: string, dentist: Dentist; date: Date; time: string; onConfirm: () => void; onBack: () => void; }> = ({ title = "Paso 4: Confirmación", dentist, date, time, onConfirm, onBack }) => (
  <div>
    <h3 className="text-lg font-semibold mb-4">{title}</h3>
    <div className="p-6 bg-secondary rounded-lg space-y-3 border border-gray-200">
      <p><strong>Odontólogo:</strong> <span className="text-primary-dark font-semibold">{dentist.fullName}</span></p>
      <p><strong>Fecha:</strong> <span className="text-primary-dark font-semibold">{date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span></p>
      <p><strong>Hora:</strong> <span className="text-primary-dark font-semibold">{time}</span></p>
    </div>
    <div className="mt-6 flex space-x-4">
        <button onClick={onBack} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg">Atrás</button>
        <button onClick={onConfirm} className="bg-accent hover:bg-orange-600 text-white font-bold py-2 px-6 rounded-lg">Confirmar Reserva</button>
    </div>
  </div>
);

export default PatientView;
import React, { useState, useEffect, useRef } from 'react';
import { X, Calendar, Clock, User, CheckCircle, AlertCircle, MapPin, Phone, Building2, Video, Sparkles, Coins, Check } from 'lucide-react';
import { API_BASE } from '../config/api';

const TIME_SLOTS = {
  morning: ['09:15 AM', '09:30 AM', '09:45 AM', '10:00 AM', '10:30 AM', '11:15 AM'],
  afternoon: ['1:15 PM', '1:30 PM', '1:45 PM', '2:00 PM', '2:15 PM', '2:30 PM'],
  evening: ['4:15 PM', '4:30 PM', '4:45 PM', '5:00 PM', '5:30 PM', '6:15 PM']
};

const BookingModal = ({ doctor, isOpen, onClose, user, initialReason = '', initialType = 'online' }) => {
  const [step, setStep] = useState(1);
  const [selectedPeriod, setSelectedPeriod] = useState('afternoon');
  const [formData, setFormData] = useState({
    date: '',
    time: '1:15 PM',
    reason: initialReason || '',
    type: initialType || 'online'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingConfirmation, setBookingConfirmation] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const modalRef = useRef(null);

  // Today's date in YYYY-MM-DD for min date attribute
  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setIsSuccess(false);
      setErrorMessage('');
      setFormData({
        date: todayStr,
        time: '1:15 PM',
        reason: initialReason || '',
        type: initialType || 'online'
      });
      setSelectedPeriod('afternoon');
    }
  }, [isOpen, initialReason, initialType]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.reason.trim()) {
      setErrorMessage("Please describe the medical concern or symptoms you'd like examined.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    
    try {
      const response = await fetch(`${API_BASE}/api/appointments/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.user_id || null,
          user_email: user?.email || 'patient@drglance.internal',
          user_name: user?.name || 'Verified Patient',
          doctor_name: doctor?.doctor_in_charge || doctor?.name,
          doctor_specialty: doctor?.specialty,
          facility_name: doctor?.name,
          facility_address: doctor?.address,
          facility_phone: doctor?.phone,
          date: formData.date,
          time: formData.time,
          appointment_type: formData.type,
          reason: formData.reason
        })
      });

      const data = await response.json();

      if (response.ok && data.status === 'success') {
        setBookingConfirmation(data.booking);
        setIsSuccess(true);
      } else {
        setErrorMessage(data.detail || "Unable to confirm booking. Please review your details and try again.");
      }
    } catch (error) {
      console.error("Error booking appointment:", error);
      setErrorMessage("Network error: Could not contact clinical appointment service.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextStepFromStep2 = () => {
    if (!formData.date || !formData.time) {
      setErrorMessage("Please choose both an appointment date and a time slot.");
      return;
    }
    setErrorMessage('');
    setStep(3);
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-content animate-fade-in" ref={modalRef} style={{ maxWidth: '520px' }}>
        <button className="modal-close" onClick={onClose} aria-label="Close modal">
          <X size={20} />
        </button>

        {!isSuccess ? (
          <>
            <div className="modal-header">
              <h2 id="modal-title" style={{ fontSize: '1.35rem', marginBottom: '0.25rem' }}>Schedule Clinical Consultation</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent)', fontSize: '0.9rem' }}>
                <Building2 size={16} />
                <span>{doctor?.name}</span>
              </div>
              {doctor?.doctor_in_charge && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.25rem' }}>
                  Attending Consultant: <strong>{doctor.doctor_in_charge}</strong> ({doctor.specialty})
                </p>
              )}
            </div>

            <div className="booking-steps">
              <div className={`step ${step >= 1 ? 'active' : ''}`}>1</div>
              <div className="step-line"></div>
              <div className={`step ${step >= 2 ? 'active' : ''}`}>2</div>
              <div className="step-line"></div>
              <div className={`step ${step >= 3 ? 'active' : ''}`}>3</div>
            </div>

            {errorMessage && (
              <div style={{
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.25)',
                color: '#fca5a5',
                padding: '0.75rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <AlertCircle size={16} />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {step === 1 && (
                <div className="step-content">
                  <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Choose Consultation Format</h3>
                  <div className="appointment-types">
                    <div 
                      className={`type-card ${formData.type === 'physical' ? 'active' : ''}`}
                      onClick={() => setFormData({...formData, type: 'physical'})}
                    >
                      <User size={30} />
                      <span>In-Clinic Visit</span>
                      <small style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>At {doctor?.address?.split(',')[0] || 'Hospital'}</small>
                    </div>
                    <div 
                      className={`type-card ${formData.type === 'online' ? 'active' : ''}`}
                      onClick={() => setFormData({...formData, type: 'online'})}
                    >
                      <Calendar size={30} />
                      <span>Tele-Health Video</span>
                      <small style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Secure HD Teleconsultation</small>
                    </div>
                  </div>
                  <button type="button" className="btn btn-block" onClick={() => { setErrorMessage(''); setStep(2); }}>
                    Continue to Date &amp; Time
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="step-content">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1rem', margin: 0 }}>
                      {formData.type === 'online' ? 'Schedule a Tele Call' : 'Select In-Clinic Slot'}
                    </h3>
                    <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.6rem', borderRadius: '999px', background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Coins size={12} /> 200 coins · ₹499
                    </span>
                  </div>

                  {/* Date Input */}
                  <div className="input-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Calendar size={14} /> Select the date
                    </label>
                    <input 
                      type="date" 
                      min={todayStr}
                      value={formData.date}
                      onChange={(e) => setFormData({...formData, date: e.target.value})}
                      required
                      style={{ padding: '0.65rem 0.85rem', borderRadius: '10px', fontSize: '0.9rem' }}
                    />
                  </div>

                  {/* Period Filter (scanO care pattern) */}
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', display: 'block' }}>
                      When are you available?
                    </label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {[
                        { id: 'morning', label: 'Morning', sub: '9AM - 12PM' },
                        { id: 'afternoon', label: 'Afternoon', sub: '12PM - 4PM' },
                        { id: 'evening', label: 'Evening', sub: '4PM - 8PM' }
                      ].map(period => (
                        <button
                          key={period.id}
                          type="button"
                          onClick={() => {
                            setSelectedPeriod(period.id);
                            if (TIME_SLOTS[period.id]?.length > 0) {
                              setFormData(prev => ({ ...prev, time: TIME_SLOTS[period.id][0] }));
                            }
                          }}
                          style={{
                            flex: 1, padding: '0.55rem 0.35rem', borderRadius: '10px',
                            background: selectedPeriod === period.id ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                            border: selectedPeriod === period.id ? '1.5px solid var(--accent)' : '1px solid rgba(255, 255, 255, 0.08)',
                            color: selectedPeriod === period.id ? '#ffffff' : 'var(--text-muted)',
                            cursor: 'pointer', textAlign: 'center', transition: 'all 0.15s ease'
                          }}
                        >
                          <div style={{ fontSize: '0.82rem', fontWeight: selectedPeriod === period.id ? 700 : 500 }}>
                            {period.label}
                          </div>
                          <div style={{ fontSize: '0.68rem', opacity: 0.7 }}>
                            {period.sub}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Slot Grid Buttons (scanO care pattern: 1:15 PM, 1:30 PM, etc.) */}
                  <div className="input-group" style={{ marginBottom: '1.25rem' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Clock size={14} /> Select time
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem' }}>
                      {TIME_SLOTS[selectedPeriod].map(slot => {
                        const isSelected = formData.time === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, time: slot }))}
                            style={{
                              padding: '0.7rem 0.5rem', borderRadius: '10px',
                              background: isSelected ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                              border: isSelected ? '1.5px solid var(--accent)' : '1px solid rgba(255, 255, 255, 0.07)',
                              color: isSelected ? '#ffffff' : 'var(--text-main)',
                              fontWeight: isSelected ? 700 : 500, fontSize: '0.85rem',
                              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            {isSelected && <Check size={14} color="var(--accent)" />}
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="modal-actions">
                    <button type="button" className="btn btn-secondary" onClick={() => { setErrorMessage(''); setStep(1); }}>Back</button>
                    <button type="button" className="btn" onClick={handleNextStepFromStep2}>Proceed to Confirmation</button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="step-content">
                  <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Patient Concern &amp; Confirmation</h3>
                  <div className="input-group">
                    <label>Chief Symptoms or Reason for Visit</label>
                    <textarea 
                      placeholder="e.g., Persistent eye redness, pain while chewing, seeking cataract evaluation..."
                      value={formData.reason}
                      onChange={(e) => setFormData({...formData, reason: e.target.value})}
                      rows={3}
                      required
                    ></textarea>
                  </div>
                  
                  <div className="summary-card" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.82rem' }}>
                      <div><span style={{ color: 'var(--text-muted)' }}>Hospital/Clinic:</span> <strong style={{ color: 'var(--text-main)', display: 'block' }}>{doctor?.name}</strong></div>
                      <div><span style={{ color: 'var(--text-muted)' }}>Specialist:</span> <strong style={{ color: 'var(--text-main)', display: 'block' }}>{doctor?.doctor_in_charge || doctor?.name}</strong></div>
                      <div><span style={{ color: 'var(--text-muted)' }}>Mode:</span> <strong style={{ color: 'var(--accent)', display: 'block' }}>{formData.type === 'online' ? 'Online Tele-Health' : 'In-Person Hospital Visit'}</strong></div>
                      <div><span style={{ color: 'var(--text-muted)' }}>Slot:</span> <strong style={{ color: 'var(--success)', display: 'block' }}>{formData.date} at {formData.time}</strong></div>
                    </div>
                  </div>

                  <div className="modal-actions" style={{ marginTop: '1.25rem' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => { setErrorMessage(''); setStep(2); }}>Back</button>
                    <button type="submit" className="btn" disabled={isSubmitting} style={{ minWidth: '160px' }}>
                      {isSubmitting ? 'Confirming...' : 'Confirm Appointment'}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </>
        ) : (
          <div className="success-content text-center animate-fade-in" style={{ padding: '1.5rem 0' }}>
            <div className="success-icon" style={{ margin: '0 auto 1.25rem' }}>
              <CheckCircle size={56} color="var(--success)" />
            </div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: '#f0f4ff' }}>Appointment Confirmed!</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              Your consultation has been booked with <strong>{doctor?.doctor_in_charge || doctor?.name}</strong> at <strong>{doctor?.name}</strong>.
            </p>

            <div style={{
              background: 'rgba(16,185,129,0.06)',
              border: '1px solid rgba(16,185,129,0.2)',
              borderRadius: '12px',
              padding: '1rem',
              textAlign: 'left',
              fontSize: '0.85rem',
              marginBottom: '1.5rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Calendar size={15} color="var(--success)" />
                <span><strong>Date &amp; Time:</strong> {formData.date} · {formData.time}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <MapPin size={15} color="var(--success)" />
                <span><strong>Location:</strong> {doctor?.address}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Phone size={15} color="var(--success)" />
                <span><strong>Direct Hospital Desk:</strong> {doctor?.phone}</span>
              </div>
            </div>

            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              A confirmation email has been dispatched to <strong>{user?.email || 'your registered email'}</strong>.
            </p>
            <button className="btn btn-block" onClick={onClose} style={{ marginTop: '1.5rem' }}>
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingModal;

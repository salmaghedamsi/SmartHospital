// Data Storage - Mock Database
let patients = [
  { id: '1', name: 'Ahmed Hassan', age: 45, gender: 'Male' },
  { id: '2', name: 'Fatima Ali', age: 32, gender: 'Female' },
];

let doctors = [
  { id: '1', name: 'Dr. Salim', specialty: 'Cardiology', email: 'salim@hospital.com' },
  { id: '2', name: 'Dr. Leila', specialty: 'Neurology', email: 'leila@hospital.com' },
];

let appointments = [
  { id: '1', patientId: '1', doctorId: '1', date: '2026-05-25T10:00:00', status: 'Scheduled' },
  { id: '2', patientId: '2', doctorId: '2', date: '2026-05-26T14:30:00', status: 'Scheduled' },
];

// ============================================================
// RESOLVERS
// ============================================================

const hospitalResolver = {
  Query: {
    // ========== PATIENT QUERIES ==========
    patient: (_, { id }) => patients.find(p => p.id === id),
    allPatients: () => patients,

    // ========== DOCTOR QUERIES ==========
    doctor: (_, { id }) => doctors.find(d => d.id === id),
    allDoctors: () => doctors,
    doctorsBySpecialty: (_, { specialty }) => 
      doctors.filter(d => d.specialty.toLowerCase() === specialty.toLowerCase()),

    // ========== APPOINTMENT QUERIES ==========
    appointment: (_, { id }) => appointments.find(a => a.id === id),
    allAppointments: () => appointments,
    appointmentsByPatient: (_, { patientId }) =>
      appointments.filter(a => a.patientId === patientId),
    appointmentsByDoctor: (_, { doctorId }) =>
      appointments.filter(a => a.doctorId === doctorId),
  },

  Mutation: {
    // ========== PATIENT MUTATIONS ==========
    createPatient: (_, { name, age, gender }) => {
      const newPatient = {
        id: String(patients.length + 1),
        name,
        age,
        gender,
      };
      patients.push(newPatient);
      return newPatient;
    },

    updatePatient: (_, { id, name, age, gender }) => {
      const patientIndex = patients.findIndex(p => p.id === id);
      if (patientIndex !== -1) {
        if (name !== undefined) patients[patientIndex].name = name;
        if (age !== undefined) patients[patientIndex].age = age;
        if (gender !== undefined) patients[patientIndex].gender = gender;
        return patients[patientIndex];
      }
      return null;
    },

    deletePatient: (_, { id }) => {
      const patientIndex = patients.findIndex(p => p.id === id);
      if (patientIndex !== -1) {
        patients.splice(patientIndex, 1);
        return id;
      }
      return null;
    },

    // ========== DOCTOR MUTATIONS ==========
    createDoctor: (_, { name, specialty, email }) => {
      const newDoctor = {
        id: String(doctors.length + 1),
        name,
        specialty,
        email,
      };
      doctors.push(newDoctor);
      return newDoctor;
    },

    updateDoctor: (_, { id, name, specialty, email }) => {
      const doctorIndex = doctors.findIndex(d => d.id === id);
      if (doctorIndex !== -1) {
        if (name !== undefined) doctors[doctorIndex].name = name;
        if (specialty !== undefined) doctors[doctorIndex].specialty = specialty;
        if (email !== undefined) doctors[doctorIndex].email = email;
        return doctors[doctorIndex];
      }
      return null;
    },

    deleteDoctor: (_, { id }) => {
      const doctorIndex = doctors.findIndex(d => d.id === id);
      if (doctorIndex !== -1) {
        doctors.splice(doctorIndex, 1);
        return id;
      }
      return null;
    },

    // ========== APPOINTMENT MUTATIONS ==========
    createAppointment: (_, { patientId, doctorId, date }) => {
      const newAppointment = {
        id: String(appointments.length + 1),
        patientId,
        doctorId,
        date,
        status: 'Scheduled',
      };
      appointments.push(newAppointment);
      return newAppointment;
    },

    updateAppointmentStatus: (_, { id, status }) => {
      const appointmentIndex = appointments.findIndex(a => a.id === id);
      if (appointmentIndex !== -1) {
        appointments[appointmentIndex].status = status;
        return appointments[appointmentIndex];
      }
      return null;
    },

    deleteAppointment: (_, { id }) => {
      const appointmentIndex = appointments.findIndex(a => a.id === id);
      if (appointmentIndex !== -1) {
        appointments.splice(appointmentIndex, 1);
        return id;
      }
      return null;
    },
  },

  // ========== FIELD RESOLVERS (Relations) ==========
  Appointment: {
    patient: (appointment) => patients.find(p => p.id === appointment.patientId),
    doctor: (appointment) => doctors.find(d => d.id === appointment.doctorId),
  },
};

module.exports = hospitalResolver;

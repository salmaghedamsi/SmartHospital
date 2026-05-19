// GraphQL Resolvers - Fonctions pour gérer les requêtes

const createResolvers = (clients) => ({
  Query: {
    getPatient: (_, { id }) => {
      return new Promise((resolve, reject) => {
        clients.patientClient.GetPatient({ id }, (err, response) => {
          if (err) reject(new Error(`Patient non trouvé`));
          resolve(response);
        });
      });
    },

    getDoctor: (_, { id }) => {
      return new Promise((resolve, reject) => {
        clients.doctorClient.GetDoctor({ id }, (err, response) => {
          if (err) reject(new Error(`Médecin non trouvé`));
          resolve(response.doctor);
        });
      });
    },

    getAllDoctors: (_, __) => {
      return new Promise((resolve, reject) => {
        clients.doctorClient.GetAllDoctors({}, (err, response) => {
          if (err) reject(new Error(`Erreur lors de la récupération des médecins`));
          resolve(response.doctors || []);
        });
      });
    },

    getAppointment: (_, { id }) => {
      return new Promise((resolve, reject) => {
        clients.appointmentClient.GetAppointment({ id }, (err, response) => {
          if (err) reject(new Error(`Rendez-vous non trouvé`));
          resolve(response);
        });
      });
    },

    getAllAppointments: (_, __) => {
      return new Promise((resolve, reject) => {
        clients.appointmentClient.GetAllAppointments({}, (err, response) => {
          if (err) reject(new Error(`Erreur lors de la récupération des rendez-vous`));
          resolve(response.appointments || []);
        });
      });
    },
  },

  Mutation: {
    createPatient: (_, { name, age, gender }) => {
      return new Promise((resolve, reject) => {
        clients.patientClient.CreatePatient(
          { name, age, gender },
          (err, response) => {
            if (err) reject(new Error(`Erreur création patient`));
            resolve(response);
          }
        );
      });
    },

    createDoctor: (_, { name, specialty, email }) => {
      return new Promise((resolve, reject) => {
        clients.doctorClient.CreateDoctor(
          { name, specialty, email },
          (err, response) => {
            if (err) reject(new Error(`Erreur création médecin`));
            resolve(response.doctor);
          }
        );
      });
    },

    createAppointment: (_, { patientId, doctorId, date }) => {
      return new Promise((resolve, reject) => {
        clients.appointmentClient.CreateAppointment(
          { patientId, doctorId, date },
          (err, response) => {
            if (err) reject(new Error(`Erreur création rendez-vous`));
            resolve(response);
          }
        );
      });
    },
  },
});

module.exports = { createResolvers };

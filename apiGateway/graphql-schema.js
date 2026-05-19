const { gql } = require('@apollo/server');

const typeDefs = gql`
  type Patient {
    id: Int!
    name: String!
    age: Int!
    gender: String!
  }

  type Doctor {
    id: Int!
    name: String!
    specialty: String!
    email: String!
  }

  type Appointment {
    id: Int!
    patientId: Int!
    doctorId: Int!
    date: String!
    status: String!
  }

  type Query {
    getPatient(id: Int!): Patient
    getDoctor(id: Int!): Doctor
    getAllDoctors: [Doctor!]!
    getAppointment(id: Int!): Appointment
    getAllAppointments: [Appointment!]!
  }

  type Mutation {
    createPatient(name: String!, age: Int!, gender: String!): Patient!
    createDoctor(name: String!, specialty: String!, email: String!): Doctor!
    createAppointment(patientId: Int!, doctorId: Int!, date: String!): Appointment!
  }
`;

module.exports = { typeDefs };

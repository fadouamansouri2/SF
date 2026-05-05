
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "SmartFit API",
      version: "1.0.0",
      description: "Documentation de l'API SmartFit - Marketplace Mode & IA",
    },
    servers: [
      {
        url: "http://localhost:5000/api",
        description: "Serveur de développement local",
      },
    ],
    // Configuration pour permettre l'utilisation des tokens JWT dans Swagger
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Entrez votre token JWT généré lors du login",
        },
      },
    },
    // Appliquer la sécurité globalement (optionnel, vous pouvez aussi l'ajouter par route)
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  // Chemin vers tous les fichiers de routes pour extraire les annotations Swagger
  apis: ["./src/routes/*.js"],
};

const specs = swaggerJsdoc(options);

module.exports = { swaggerUi, specs };

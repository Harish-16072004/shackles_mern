/**
 * Swagger/OpenAPI Documentation Setup
 * Provides interactive API documentation at /api-docs
 */

const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');

// Load OpenAPI specification
// Path is relative to backend/ directory: backend/docs/api/openapi.yaml becomes ../../docs/api/openapi.yaml from backend/src/config/
const swaggerDocument = YAML.load(path.join(__dirname, '../../../docs/api/openapi.yaml'));

// Swagger UI options
const options = {
  explorer: true,
  customCss: `
    .swagger-ui .topbar { display: none }
    .swagger-ui .info .title { color: #E31937; }
    .swagger-ui .scheme-container { background: #000; }
  `,
  customSiteTitle: 'SHACKLES API Documentation',
  customfavIcon: '/favicon.ico'
};

module.exports = {
  swaggerUi,
  swaggerDocument,
  options
};

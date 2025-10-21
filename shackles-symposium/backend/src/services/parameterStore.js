const { SSMClient, GetParameterCommand, GetParametersByPathCommand } = require('@aws-sdk/client-ssm');

// Initialize SSM client with region from environment or default
const client = new SSMClient({ 
  region: process.env.AWS_REGION || 'ap-south-1' 
});

/**
 * Get a single parameter from AWS Parameter Store
 * @param {string} name - Parameter name (e.g., '/shackles/prod/jwt-secret')
 * @param {boolean} decrypt - Whether to decrypt SecureString parameters
 * @returns {Promise<string>} - Parameter value
 */
async function getParameter(name, decrypt = true) {
  try {
    const command = new GetParameterCommand({
      Name: name,
      WithDecryption: decrypt
    });
    const response = await client.send(command);
    return response.Parameter.Value;
  } catch (error) {
    console.error(`❌ Error fetching parameter ${name}:`, error.message);
    throw error;
  }
}

/**
 * Get all parameters under a specific path
 * @param {string} path - Parameter path (e.g., '/shackles/prod')
 * @param {boolean} decrypt - Whether to decrypt SecureString parameters
 * @returns {Promise<Object>} - Object with parameter keys and values
 */
async function getParametersByPath(path, decrypt = true) {
  try {
    const command = new GetParametersByPathCommand({
      Path: path,
      Recursive: true,
      WithDecryption: decrypt
    });
    const response = await client.send(command);
    
    // Convert parameters array to key-value object
    const params = {};
    response.Parameters.forEach(param => {
      // Extract the last part of the parameter name and convert to env var format
      // e.g., /shackles/prod/jwt-secret -> JWT_SECRET
      const key = param.Name.split('/').pop().toUpperCase().replace(/-/g, '_');
      params[key] = param.Value;
    });
    
    return params;
  } catch (error) {
    console.error(`❌ Error fetching parameters from path ${path}:`, error.message);
    throw error;
  }
}

/**
 * Load all production parameters and merge with process.env
 * @returns {Promise<void>}
 */
async function loadProductionSecrets() {
  try {
    console.log('🔐 Loading secrets from AWS Parameter Store...');
    const params = await getParametersByPath('/shackles/prod');
    
    // Merge with process.env
    Object.assign(process.env, params);
    
    console.log(`✅ Successfully loaded ${Object.keys(params).length} parameters from Parameter Store`);
    return params;
  } catch (error) {
    console.error('❌ Failed to load secrets from Parameter Store:', error.message);
    throw error;
  }
}

module.exports = { 
  getParameter, 
  getParametersByPath, 
  loadProductionSecrets 
};

require('dotenv').config({ path: '../.env' }); // Load .env from parent directory
process.env.REACT_APP_API_URL = `http://localhost:${process.env.PORT}`;
require('react-scripts/scripts/start');
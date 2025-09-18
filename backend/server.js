// backend/server.js

//import required modules from npm
const express = require('express'); // express web framework
const fetch = require('node-fetch'); // fetch API for Node.js 
const bodyParser = require('body-parser'); // middleware to parse JSON bodies
const cors = require('cors'); // enable CORS for development between React and Express
require('dotenv').config(); // load environment variables from .env into process.env

// create an Express application instance 
const app = express(); 

// parese incoming JSON payloads into req.body
app.use(bodyParser.json()); // use body-parser middleware to parse JSON request bodies

// enable CORS so the React frontend (running on a different port) can talk to this backend
app.use(cors()); 

// get Alloy credentials from enviornment variables (do NOT commit real credentials to git!!!!!!)
const ALLOY_TOKEN = process.env.ALLOY_TOKEN || ''; // Your Alloy workflow token goes here
const ALLOY_SECRET = process.env.ALLOY_SECRET || ''; // Your Alloy worflow secret goes here

// function to build Basic auth header for Alloy (workflow_token:workflow_secret base64)
function buildAlloyAuthHeader(token, secret) {
  // join token and secret with colon (username:password)
  const combined = `${token}:${secret}`;
  // convert to base64 for Basic auth
  const encoded = Buffer.from(combined).toString('base64');
  // return header value like "Basic <base64>"
  return `Basic ${encoded}`;
}

// POST /api/evaluate
// Accepts applicant data from the frontend, sends it to Alloy sandbox, and returns Alloy's response
app.post('/api/evaluate', async (req, res) => {
  try {
    // extract applicant data from request body sent by frontend
    const applicant = req.body; // expects fields like firstName, lastName, ssn, email, dob, address...
    // map incoming applicant fields to Alloy's expected parameter names
    // See Alloy API: https://developer.alloy.com/public/reference/post_evaluations. 
    const payload = {
      name_first: applicant.firstName, // applicant first name
      name_last: applicant.lastName, // applicant last name
      ssn_number: applicant.ssn, // social security number (9 digits)
      email: applicant.email, // email address
      dob: applicant.dob, // date of birth ISO-8601 YYYY-MM-DD
      address: {
        line1: applicant.addressLine1, // address line 1
        line2: applicant.addressLine2 || null, // optional line 2
        city: applicant.city, // city
        state: applicant.state, // state 2-letter code
        postal_code: applicant.postalCode, // zip/postal code
        country: applicant.country || 'US' // country (must be US)
      },
      // can add metadata fields if needed
      external_id: applicant.externalId || null // optional external id
    };

    // Build request to Alloy sandbox evaluations endpoint
    const alloyUrl = 'https://sandbox.alloy.co/v1/evaluations'; // Alloy sandbox evaluations endpoint

    // Build headers: JSON content type + Basic auth using workflow token & secret
    const headers = {
      'Content-Type': 'application/json', // tell Alloy we're sending JSON
      Authorization: buildAlloyAuthHeader(ALLOY_TOKEN, ALLOY_SECRET) // Basic auth header
    };

    // POST the evaluation request to Alloy and wait for response
    const alloyResp = await fetch(alloyUrl, {
      method: 'POST', // HTTP POST to create/run evaluation
      headers: headers, // include headers
      body: JSON.stringify(payload) // attach JSON payload as string
    });

    // read Alloy's response body as JSON
    const alloyJson = await alloyResp.json(); // parse JSON response

    // forward Alloy's entire JSON response back to the frontend,
    // attaching the original status code from Alloy if available
    res.status(alloyResp.status || 200).json({
      success: true, // indicate transport succeeded
      alloyStatus: alloyResp.status, // actual HTTP status from Alloy
      alloyResponse: alloyJson // raw Alloy JSON response for debug/inspection
    });
  } catch (err) {
    // on error, log it server-side and return 500 + error message to frontend
    console.error('Error evaluating applicant:', err); // server console log
    res.status(500).json({ success: false, error: err.message || 'Server error' }); // return error JSON
  }
});

// start the server on port specified in env or default 4000
const PORT = process.env.PORT || 4000; // default express port for backend
app.listen(PORT, () => {
  // log to console once server is listening
  console.log(`Alloy evaluation backend listening on port ${PORT}`);
});
// frontend/src/App.jsx

import React, { useState } from 'react'; // import React + useState hook for component state
// See React useState doc: https://react.dev/reference/react/useState

import './styles.css'; // import styles

// main App component
export default function App() {
  // local state to capture form fields, initialize empty strings
  const [firstName, setFirstName] = useState(''); // first name input state
  const [lastName, setLastName] = useState(''); // last name input state
  const [addressLine1, setAddressLine1] = useState(''); // address line 1 state
  const [addressLine2, setAddressLine2] = useState(''); // address line 2 state
  const [city, setCity] = useState(''); // city state
  const [stateCode, setStateCode] = useState(''); // state code (two letters)
  const [postalCode, setPostalCode] = useState(''); // zip/postal code state
  const [country, setCountry] = useState('US'); // country default to US
  const [ssn, setSsn] = useState(''); // SSN state (9 digits)
  const [email, setEmail] = useState(''); // email state
  const [dob, setDob] = useState(''); // date of birth state YYYY-MM-DD
  const [result, setResult] = useState(null); // store the Alloy result once returned
  const [loading, setLoading] = useState(false); // loading flag while request is in-flight
  const [error, setError] = useState(null); // any client-side error messages

  // client-side validation function for the form fields
  function validate() {
    // SSN must be 9 digits (no dashes)
    if (!/^\d{9}$/.test(ssn)) {
      setError('SSN must be 9 digits with no dashes.');
      return false;
    }
    // State must be two letters
    if (!/^[A-Za-z]{2}$/.test(stateCode)) {
      setError('State must be a two-letter code (e.g., NY, CA).');
      return false;
    }
    // Country must be US for this assignment
    if (country !== 'US') {
      setError('Country must be US for this assignment.');
      return false;
    }
    // Email basic check
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please provide a valid email address.');
      return false;
    }
    // DOB must match YYYY-MM-DD
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      setError('Date of birth must be in YYYY-MM-DD format.');
      return false;
    }
    // If all validations pass, clear error and return true
    setError(null);
    return true;
  }

  // invoked when the form is submitted
  async function handleSubmit(e) {
    e.preventDefault(); // prevent default form post action
    // run client-side validations
    if (!validate()) return; // if validation fails, stop submission

    // build the request body expected by the backend
    const payload = {
      firstName,
      lastName,
      addressLine1,
      addressLine2,
      city,
      state: stateCode.toUpperCase(),
      postalCode,
      country,
      ssn,
      email,
      dob
    };

    // show loading spinner
    setLoading(true);
    setResult(null);

    try {
      // POST to the backend endpoint which forwards to Alloy
      const resp = await fetch('http://localhost:4000/api/evaluate', {
        method: 'POST', // HTTP POST method
        headers: {
          'Content-Type': 'application/json' // Send JSON
        },
        body: JSON.stringify(payload) // serialize payload as JSON
      });

      // parse the JSON response from the backend
      const json = await resp.json();

      // if backend returns error status, show error
      if (!resp.ok) {
        setError(json?.error || `Server returned status ${resp.status}`);
        setLoading(false);
        return;
      }

      // store result to display UI based on Alloy outcome
      setResult(json.alloyResponse);
      setLoading(false);
    } catch (err) {
      // show fetch/network errors
      setError('Network or server error: ' + err.message);
      setLoading(false);
    }
  }

  // function to decide which screen to show based on Alloy response
  function renderOutcome() {
    if (!result) return null; // nothing to render yet

    // try to read summary.outcome from Alloy response
    const outcome = result?.summary?.outcome;

    // Approved outcome
    if (outcome === 'Approved') {
      return (
        <div className="outcome approved">
          <h2>Success! 🎉</h2>
          <p>Your application was approved. Welcome aboard.</p>
        </div>
      );
    }

    // Manual Review outcome
    if (outcome === 'Manual Review') {
      return (
        <div className="outcome review">
          <h2>Thanks — we'll be in touch</h2>
          <p>Your application requires a manual review. Our compliance team will reach out soon.</p>
        </div>
      );
    }

    // Deny/Denied outcome
    if (outcome === 'Deny' || outcome === 'Denied') {
      return (
        <div className="outcome denied">
          <h2>We're sorry</h2>
          <p>Unfortunately we couldn't approve your application at this time.</p>
        </div>
      );
    }

    // fallback for unexpected responses: show raw result for debugging
    return (
      <div className="outcome unknown">
        <h2>Result</h2>
        <pre style={{ maxHeight: 300, overflow: 'auto' }}>{JSON.stringify(result, null, 2)}</pre>
      </div>
    );
  }

  // the main rendered UI: form + result area + validation messages
  return (
    <div className="container">
      <h1>Example Bank — New Account Application</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label>First name</label>
          <input value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
        </div>

        <div>
          <label>Last name</label>
          <input value={lastName} onChange={(e) => setLastName(e.target.value)} required />
        </div>

        <div>
          <label>Address line 1</label>
          <input value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} required />
        </div>

        <div>
          <label>Address line 2</label>
          <input value={addressLine2} onChange={(e) => setAddressLine2(e.target.value)} />
        </div>

        <div>
          <label>City</label>
          <input value={city} onChange={(e) => setCity(e.target.value)} required />
        </div>

        <div>
          <label>State (2-letter)</label>
          <input value={stateCode} onChange={(e) => setStateCode(e.target.value)} maxLength={2} required />
        </div>

        <div>
          <label>Postal code (ZIP)</label>
          <input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} required />
        </div>

        <div>
          <label>Country</label>
          <input value={country} onChange={(e) => setCountry(e.target.value)} required />
        </div>

        <div>
          <label>SSN (9 digits, no dashes)</label>
          <input value={ssn} onChange={(e) => setSsn(e.target.value)} required />
        </div>

        <div>
          <label>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>

        <div>
          <label>Date of birth (YYYY-MM-DD)</label>
          <input value={dob} onChange={(e) => setDob(e.target.value)} placeholder="YYYY-MM-DD" required />
        </div>

        <div>
          <button type="submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Application'}
          </button>
        </div>
      </form>

      {/* show client-side validation error */}
      {error && <div className="error">Error: {error}</div>}

      {/* render Alloy outcome screens */}
      {renderOutcome()}
    </div>
  );
}

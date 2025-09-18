// frontend/src/App.js
import React, { useState } from 'react';

function App() {
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [status, setStatus] = useState(null);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');

    try {
      const res = await fetch('http://localhost:5000/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setStatus(`Error: ${data.error || 'unknown'}`);
        return;
      }

      setStatus('Submitted! Thank you.');
      setForm({ name: '', phone: '', email: '' });
    } catch (err) {
      console.error(err);
      setStatus('Network error');
    }
  };

  return (
    <div style={{ textAlign: 'center', marginTop: 60 }}>
      <h1>🌞 Good Morning!</h1>
      <form onSubmit={handleSubmit} style={{ display: 'inline-block', textAlign: 'left' }}>
        <label>Name</label><br />
        <input name="name" value={form.name} onChange={handleChange} required /><br /><br />

        <label>Phone</label><br />
        <input name="phone" value={form.phone} onChange={handleChange} required /><br /><br />

        <label>Email</label><br />
        <input type="email" name="email" value={form.email} onChange={handleChange} required /><br /><br />

        <button type="submit">Submit</button>
      </form>

      <div style={{ marginTop: 20 }}>{status}</div>
    </div>
  );
}

export default App;

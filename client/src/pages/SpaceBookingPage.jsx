import { useState } from 'react';

const SPACES = [
  { id: 'study-1', name: 'Study Room 1 (4 seats)' },
  { id: 'study-2', name: 'Study Room 2 (6 seats)' },
  { id: 'computer-lab', name: 'Computer Lab' },
  { id: 'meeting', name: 'Meeting Room' },
];

const today = new Date().toISOString().split('T')[0];

export default function SpaceBookingPage() {
  const [form, setForm] = useState({
    space: SPACES[0].id, date: '', startTime: '', endTime: '',
  });
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(null);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitted(null);

    // "HH:MM" strings compare correctly as text
    if (form.endTime <= form.startTime) {
      setError('End time must be after start time.');
      return;
    }

    // TODO: when the backend has a bookings endpoint:
    //   fetch(`${API}/bookings`, { method: 'POST',
    //     headers: { 'Content-Type': 'application/json',
    //                Authorization: `Bearer ${token}` },
    //     body: JSON.stringify(form) })
    setSubmitted({ ...form });
  }

  return (
    <main className="container narrow">
      <h1>Book a space</h1>
      <form onSubmit={handleSubmit} className="form">
        <label>
          Space
          <select name="space" value={form.space} onChange={handleChange}>
            {SPACES.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input type="date" name="date" min={today} value={form.date}
                 onChange={handleChange} required />
        </label>
        <label>
          Start time
          <input type="time" name="startTime" value={form.startTime}
                 onChange={handleChange} required />
        </label>
        <label>
          End time
          <input type="time" name="endTime" value={form.endTime}
                 onChange={handleChange} required />
        </label>
        {error && <p className="state error">{error}</p>}
        <button type="submit">Request booking</button>
      </form>

      {submitted && (
        <p className="state">
          Request ready: {SPACES.find((s) => s.id === submitted.space).name} on{' '}
          {submitted.date}, {submitted.startTime}–{submitted.endTime}.
          <br />(Not saved yet: the API has no bookings endpoint.)
        </p>
      )}
    </main>
  );
}
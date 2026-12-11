import { useEffect, useRef, useState } from 'react';
import { STATUSES, capitalise } from '../format.js';

const FIELDS = { company: '', role: '', status: 'saved', stipend: '', deadline: '', link: '', notes: '' };

export default function ApplicationForm({ application, onSave, onClose }) {
  const dialog = useRef(null);
  const [values, setValues] = useState(() =>
    Object.fromEntries(Object.entries(FIELDS).map(([key, empty]) => [key, application[key] ?? empty]))
  );
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  // The browser's own <dialog> keeps keyboard focus inside and closes on Escape.
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage('');
    try {
      await onSave({ ...values, stipend: values.stipend === '' ? null : Number(values.stipend) });
    } catch (err) {
      // The server checks every field, so its messages are shown next to each one.
      setErrors(err.fields || {});
      setMessage(err.message);
      setSaving(false);
    }
  }

  // Connects a field to its value and its error message.
  const bind = (name) => ({
    id: name,
    value: values[name],
    onChange: (event) => setValues({ ...values, [name]: event.target.value }),
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });
  const error = (name) => errors[name] && <small id={`${name}-error`}>{errors[name]}</small>;

  return (
    <dialog ref={dialog} aria-labelledby="form-heading" onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <form onSubmit={submit} noValidate>
        <h2 id="form-heading">{application._id ? 'Edit application' : 'Add application'}</h2>
        {message && <p className="error" role="alert">{message}</p>}

        <div className="field"><label htmlFor="company">Company</label><input {...bind('company')} autoFocus />{error('company')}</div>
        <div className="field"><label htmlFor="role">Role</label><input {...bind('role')} />{error('role')}</div>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select {...bind('status')}>
            {STATUSES.map((value) => <option key={value} value={value}>{capitalise(value)}</option>)}
          </select>
          {error('status')}
        </div>
        <div className="field"><label htmlFor="stipend">Monthly pay (₹)</label><input {...bind('stipend')} type="number" min="0" inputMode="numeric" />{error('stipend')}</div>
        <div className="field"><label htmlFor="deadline">Next deadline</label><input {...bind('deadline')} type="date" />{error('deadline')}</div>
        <div className="field"><label htmlFor="link">Link to the listing</label><input {...bind('link')} type="url" placeholder="https://" />{error('link')}</div>
        <div className="field wide"><label htmlFor="notes">Notes</label><textarea {...bind('notes')} rows="3" />{error('notes')}</div>

        <div className="buttons wide">
          <button type="button" onClick={onClose}>Cancel</button>
          <button className="primary" disabled={saving}>{saving ? 'Saving…' : 'Save application'}</button>
        </div>
      </form>
    </dialog>
  );
}

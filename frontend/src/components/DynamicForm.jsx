import toast from 'react-hot-toast';

const norm = (o) => (typeof o === 'object' ? o : { value: o, label: String(o) });

export const validateFields = (fields, values) => {
  const errors = {};
  fields.forEach((f) => {
    const v = values[f.name];
    const empty = v === undefined || v === null || String(v).trim() === '';
    if (f.required && empty) {
      errors[f.name] = `${f.label} is required`;
      return;
    }
    if (empty) return;
    if (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) errors[f.name] = 'Enter a valid email address';
    if (f.type === 'tel' && !/^[0-9]{10}$/.test(v)) errors[f.name] = 'Mobile number must be 10 digits';
    if (f.type === 'number') {
      const n = Number(v);
      if (Number.isNaN(n)) errors[f.name] = `${f.label} must be a number`;
      else if (f.min !== undefined && n < f.min) errors[f.name] = `${f.label} must be at least ${f.min}`;
      else if (f.max !== undefined && n > f.max) errors[f.name] = `${f.label} must be at most ${f.max}`;
    }
  });
  return errors;
};

export default function DynamicForm({ fields, values, errors = {}, onChange, lookups = {} }) {
  const handleFile = (f, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file');
      e.target.value = '';
      return;
    }
    if (file.size > 1024 * 1024) {
      toast.error('Image must be smaller than 1 MB');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange(f.name, reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="row g-3">
      {fields.map((f) => {
        const id = `f-${f.name}`;
        const err = errors[f.name];
        const options = (typeof f.options === 'string' ? lookups[f.options] || [] : f.options || []).map(norm);
        const common = { id, name: f.name, className: `form-control ${err ? 'is-invalid' : ''}` };
        let input;

        if (f.type === 'textarea') {
          input = <textarea {...common} rows={f.rows || 3} placeholder={f.placeholder} value={values[f.name] ?? ''} onChange={(e) => onChange(f.name, e.target.value)} />;
        } else if (f.type === 'select') {
          input = (
            <select {...common} className={`form-select ${err ? 'is-invalid' : ''}`} value={values[f.name] ?? ''} onChange={(e) => onChange(f.name, e.target.value)}>
              <option value="">Select {f.label}</option>
              {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          );
        } else if (f.type === 'checkbox') {
          input = (
            <div className="form-check form-switch">
              <input id={id} type="checkbox" className="form-check-input" checked={!!values[f.name]} onChange={(e) => onChange(f.name, e.target.checked)} />
              <label className="form-check-label" htmlFor={id}>{f.help || 'Enabled'}</label>
            </div>
          );
        } else if (f.type === 'image') {
          input = (
            <div className="d-flex align-items-center gap-3">
              {values[f.name] && <img src={values[f.name]} alt="preview" className="avatar lg" style={{ width: 70, height: 70 }} />}
              <div className="flex-grow-1">
                <input id={id} type="file" accept="image/*" className="form-control" onChange={(e) => handleFile(f, e)} />
                {values[f.name] && <button type="button" className="btn btn-link btn-sm p-0 mt-1 text-danger" onClick={() => onChange(f.name, '')}>Remove photo</button>}
              </div>
            </div>
          );
        } else {
          input = <input {...common} type={f.type || 'text'} min={f.min} max={f.max} placeholder={f.placeholder} value={values[f.name] ?? ''} onChange={(e) => onChange(f.name, e.target.value)} />;
        }

        return (
          <div key={f.name} className={`col-12 col-md-${f.col || 6}`}>
            {f.type !== 'checkbox' && <label htmlFor={id} className="form-label">{f.label}{f.required && <span className="text-danger"> *</span>}</label>}
            {f.type === 'checkbox' && <label className="form-label d-block">{f.label}</label>}
            {input}
            {err && <div className="invalid-feedback d-block">{err}</div>}
          </div>
        );
      })}
    </div>
  );
}

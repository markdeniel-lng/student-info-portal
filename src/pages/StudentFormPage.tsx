import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button';
import FormField from '../components/FormField';
import PageHeader from '../components/PageHeader';
import { Alert, Loader } from '../components/StatusViews';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { createStudent, getStudent, updateStudent } from '../services/studentService';
import { PROGRAMS, PROGRAM_NAMES, STATUSES, YEAR_LEVELS, type FormErrors, type StudentInput } from '../types';
import { yearLabel } from '../utils/format';
import { hasErrors, validateStudent } from '../utils/validators';

const EMPTY: StudentInput = {
  studentNo: '',
  firstName: '',
  middleName: '',
  lastName: '',
  email: '',
  phone: '',
  sex: 'Female',
  birthdate: '',
  address: '',
  program: 'BSIT',
  yearLevel: 1,
  section: '',
  status: 'Active',
};

/** Used for both "Add student" (/students/new) and "Edit student" (/students/:id/edit). */
export default function StudentFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  useDocumentTitle(isEdit ? 'Edit student' : 'Add student');
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [values, setValues] = useState<StudentInput>(EMPTY);
  const [errors, setErrors] = useState<FormErrors<StudentInput>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof StudentInput, boolean>>>({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // In edit mode, load the existing record into the form
  useEffect(() => {
    if (!id) return;
    getStudent(id)
      .then((s) => {
        if (!s) {
          setFormError('This student record no longer exists.');
          return;
        }
        const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = s;
        setValues(rest);
      })
      .catch(() => setFormError('Could not load the student record.'))
      .finally(() => setLoading(false));
  }, [id]);

  const set = <K extends keyof StudentInput>(key: K, v: StudentInput[K]) => {
    const next = { ...values, [key]: v };
    setValues(next);
    // Live validation for fields the user has already left once
    if (touched[key]) setErrors(validateStudent(next));
  };
  const blur = (key: keyof StudentInput) => () => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors(validateStudent(values));
  };
  const err = (key: keyof StudentInput) => (touched[key] ? errors[key] : undefined);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validateStudent(values);
    setErrors(found);
    setTouched(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, true])));
    setFormError('');
    if (hasErrors(found)) {
      setFormError('Please fix the highlighted fields.');
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }
    setSaving(true);
    const clean: StudentInput = {
      ...values,
      studentNo: values.studentNo.trim(),
      firstName: values.firstName.trim(),
      middleName: values.middleName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      address: values.address.trim(),
      section: values.section.trim().toUpperCase(),
    };
    try {
      if (id) {
        await updateStudent(id, clean);
        showToast('Student record updated.');
        navigate(`/students/${id}`);
      } else {
        const newId = await createStudent(clean);
        showToast('Student record created.');
        navigate(`/students/${newId}`);
      }
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Could not save the record.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading record…" />;

  return (
    <>
      <PageHeader
        title={isEdit ? 'Edit student' : 'Add student'}
        subtitle={isEdit ? `Updating record ${values.studentNo}` : 'Fields marked * are required.'}
        actions={<Link to={isEdit ? `/students/${id}` : '/students'} className="btn btn--ghost btn--md">← Back</Link>}
      />
      {formError && <Alert>{formError}</Alert>}

      <form onSubmit={handleSubmit} noValidate className="panel form-panel">
        <fieldset>
          <legend>Personal information</legend>
          <div className="form-grid">
            <FormField id="lastName" label="Last name" required value={values.lastName} onChange={(v) => set('lastName', v)} onBlur={blur('lastName')} error={err('lastName')} />
            <FormField id="firstName" label="First name" required value={values.firstName} onChange={(v) => set('firstName', v)} onBlur={blur('firstName')} error={err('firstName')} />
            <FormField id="middleName" label="Middle name" value={values.middleName} onChange={(v) => set('middleName', v)} onBlur={blur('middleName')} error={err('middleName')} />
            <FormField id="sex" as="select" label="Sex" value={values.sex} onChange={(v) => set('sex', v as StudentInput['sex'])} options={[{ value: 'Female', label: 'Female' }, { value: 'Male', label: 'Male' }]} />
            <FormField id="birthdate" type="date" label="Birthdate" required value={values.birthdate} onChange={(v) => set('birthdate', v)} onBlur={blur('birthdate')} error={err('birthdate')} />
            <FormField id="phone" type="tel" label="Mobile number" required placeholder="09XXXXXXXXX" maxLength={11} value={values.phone} onChange={(v) => set('phone', v.replace(/\D/g, ''))} onBlur={blur('phone')} error={err('phone')} />
            <FormField id="email" type="email" label="Email" required hint="The student signs in with this email to see the record." value={values.email} onChange={(v) => set('email', v)} onBlur={blur('email')} error={err('email')} />
            <FormField id="address" label="Home address" required placeholder="Barangay, Municipality, Province" value={values.address} onChange={(v) => set('address', v)} onBlur={blur('address')} error={err('address')} />
          </div>
        </fieldset>

        <fieldset>
          <legend>Academic information</legend>
          <div className="form-grid">
            <FormField id="studentNo" label="Student number" required placeholder="2024-00123" maxLength={10} value={values.studentNo} onChange={(v) => set('studentNo', v)} onBlur={blur('studentNo')} error={err('studentNo')} />
            <FormField id="program" as="select" label="Program" value={values.program} onChange={(v) => set('program', v as StudentInput['program'])} options={PROGRAMS.map((p) => ({ value: p, label: `${p} – ${PROGRAM_NAMES[p]}` }))} />
            <FormField id="yearLevel" as="select" label="Year level" value={String(values.yearLevel)} onChange={(v) => set('yearLevel', Number(v) as StudentInput['yearLevel'])} options={YEAR_LEVELS.map((y) => ({ value: String(y), label: yearLabel(y) }))} />
            <FormField id="section" label="Section" required placeholder="A" maxLength={5} value={values.section} onChange={(v) => set('section', v)} onBlur={blur('section')} error={err('section')} />
            <FormField id="status" as="select" label="Status" value={values.status} onChange={(v) => set('status', v as StudentInput['status'])} options={STATUSES.map((s) => ({ value: s, label: s }))} />
          </div>
        </fieldset>

        <div className="form-actions">
          <Button variant="secondary" onClick={() => navigate(-1)} disabled={saving}>Cancel</Button>
          <Button type="submit" loading={saving}>{isEdit ? 'Save changes' : 'Create record'}</Button>
        </div>
      </form>
    </>
  );
}

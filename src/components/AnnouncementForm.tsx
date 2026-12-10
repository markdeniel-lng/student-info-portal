import { useEffect, useState, type FormEvent } from 'react';
import { CATEGORIES, type Announcement, type AnnouncementInput, type FormErrors } from '../types';
import { hasErrors, validateAnnouncement } from '../utils/validators';
import Button from './Button';
import FormField from './FormField';

interface AnnouncementFormProps {
  initial?: Announcement | null;
  authorName: string;
  onSubmit: (input: AnnouncementInput) => Promise<void>;
  onCancel: () => void;
}

const EMPTY = { title: '', body: '', category: 'General' as const, pinned: false };

/** Controlled form for creating or editing an announcement. */
export default function AnnouncementForm({ initial, authorName, onSubmit, onCancel }: AnnouncementFormProps) {
  const [values, setValues] = useState<AnnouncementInput>({ ...EMPTY, authorName });
  const [errors, setErrors] = useState<FormErrors<AnnouncementInput>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setValues(
      initial
        ? { title: initial.title, body: initial.body, category: initial.category, pinned: initial.pinned, authorName: initial.authorName }
        : { ...EMPTY, authorName },
    );
    setErrors({});
  }, [initial, authorName]);

  const set = <K extends keyof AnnouncementInput>(key: K, v: AnnouncementInput[K]) =>
    setValues((prev) => ({ ...prev, [key]: v }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validateAnnouncement(values);
    setErrors(found);
    if (hasErrors(found)) return;
    setSaving(true);
    try {
      await onSubmit({ ...values, title: values.title.trim(), body: values.body.trim() });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="form-stack">
      <FormField
        id="ann-title"
        label="Title"
        required
        maxLength={100}
        value={values.title}
        onChange={(v) => set('title', v)}
        error={errors.title}
        hint={`${values.title.length}/100 characters`}
      />
      <FormField
        id="ann-category"
        as="select"
        label="Category"
        value={values.category}
        onChange={(v) => set('category', v as AnnouncementInput['category'])}
        options={CATEGORIES.map((c) => ({ value: c, label: c }))}
      />
      <FormField
        id="ann-body"
        as="textarea"
        label="Message"
        required
        rows={6}
        maxLength={2000}
        value={values.body}
        onChange={(v) => set('body', v)}
        error={errors.body}
      />
      <label className="checkbox">
        <input type="checkbox" checked={values.pinned} onChange={(e) => set('pinned', e.target.checked)} />
        Pin this announcement to the top
      </label>
      <div className="form-actions">
        <Button variant="secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          {initial ? 'Save changes' : 'Post announcement'}
        </Button>
      </div>
    </form>
  );
}

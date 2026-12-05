import React, { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { useForm } from '@/hooks/useForm';
import { Field, FormPanel, SubmitButton, TextArea } from './fields';

// Testimonio anónimo: solo el texto, como en el formulario anterior.
const FormTestimonio = ({ onSubmit, onDone, onBack }) => {
  const [formData, handleInputChange, reset] = useForm({ testimonio: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    try {
      const ok = await onSubmit({ ...formData, registroId: null });
      if (ok) {
        reset();
        onDone();
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <FormPanel
      icon={MessageSquare}
      title="Compártenos tu testimonio"
      subtitle="Cuéntanos brevemente lo que viviste esta noche en FERVOR"
      onBack={onBack}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field id="testimonioTexto" label="Tu testimonio" required>
          <TextArea
            id="testimonioTexto"
            name="testimonio"
            value={formData.testimonio}
            onChange={handleInputChange}
            placeholder="Esta noche Dios…"
            required
          />
        </Field>
        <SubmitButton sending={sending}>Compartir testimonio</SubmitButton>
      </form>
    </FormPanel>
  );
};

export default FormTestimonio;

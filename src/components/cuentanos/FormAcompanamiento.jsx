import React from 'react';
import { Users } from 'lucide-react';
import {
  Field,
  FormPanel,
  PersonaFields,
  Select,
  SubmitButton,
  TextArea,
} from './fields';
import { usePersonaForm } from './usePersonaForm';

const TIPOS = [
  'Deseo ser bautizado',
  'Deseo volver a los caminos del Señor',
  'Deseo saber donde congregarme en mi barrio o ciudad',
];

const FormAcompanamiento = ({ onSubmit, onDone, onBack }) => {
  const { formData, handleInputChange, sending, submit } = usePersonaForm({
    tipoAcompanamiento: '',
    mensaje: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await submit(onSubmit, formData);
    if (ok) onDone();
  };

  return (
    <FormPanel
      icon={Users}
      title="Deseo acompañamiento"
      subtitle="No tienes que caminar solo. Te vamos a contactar."
      onBack={onBack}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <PersonaFields
          prefix="acompanamiento"
          formData={formData}
          onChange={handleInputChange}
        />
        <Field
          id="tipoAcompanamiento"
          label="¿Qué tipo de acompañamiento deseas?"
          required
        >
          <Select
            id="tipoAcompanamiento"
            name="tipoAcompanamiento"
            value={formData.tipoAcompanamiento}
            onChange={handleInputChange}
            required
          >
            <option value="">Selecciona una opción</option>
            {TIPOS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="acompanamientoMensaje" label="Mensaje (opcional)">
          <TextArea
            id="acompanamientoMensaje"
            name="mensaje"
            value={formData.mensaje}
            onChange={handleInputChange}
            placeholder="Cuéntanos un poco más si quieres"
          />
        </Field>
        <SubmitButton sending={sending}>Solicitar acompañamiento</SubmitButton>
      </form>
    </FormPanel>
  );
};

export default FormAcompanamiento;

import React from 'react';
import { Flame } from 'lucide-react';
import { FormPanel, PersonaFields, SubmitButton } from './fields';
import { usePersonaForm } from './usePersonaForm';

const FormEspiritu = ({ onSubmit, onDone, onBack }) => {
  const { formData, handleInputChange, sending, submit } = usePersonaForm({
    recibielespiritusanto: false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await submit(onSubmit, formData);
    if (ok) onDone();
  };

  return (
    <FormPanel
      icon={Flame}
      title="Fui lleno con el Espíritu Santo"
      subtitle="Nos alegra saber lo que Dios hizo en ti esta noche"
      onBack={onBack}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <PersonaFields
          prefix="espiritu"
          formData={formData}
          onChange={handleInputChange}
        />
        <label
          htmlFor="recibielespiritusanto"
          className={`flex cursor-pointer items-center gap-4 rounded-2xl border px-4 py-4 transition ${
            formData.recibielespiritusanto
              ? 'border-terceary bg-terceary/[0.08]'
              : 'border-primary/10 bg-primary/[0.03]'
          }`}
        >
          <input
            id="recibielespiritusanto"
            name="recibielespiritusanto"
            type="checkbox"
            checked={formData.recibielespiritusanto}
            onChange={handleInputChange}
            className="h-6 w-6 shrink-0 accent-secondary"
            required
          />
          <span className="font-montserratBold text-[15px] text-primary">
            Sí, recibí el Espíritu Santo
            <span className="text-secondary"> *</span>
          </span>
        </label>
        <SubmitButton sending={sending}>Enviar</SubmitButton>
      </form>
    </FormPanel>
  );
};

export default FormEspiritu;

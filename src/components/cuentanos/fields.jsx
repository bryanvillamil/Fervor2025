import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ChevronDown, Loader2 } from 'lucide-react';

const control =
  'w-full rounded-xl border border-primary/10 bg-primary/[0.03] px-4 font-montserratMedium text-[15px] text-primary placeholder:text-primary/35 transition focus:border-terceary focus:bg-white focus:outline-none focus:ring-2 focus:ring-terceary/30';

export const Field = ({ id, label, required, hint, children }) => (
  <div className="space-y-2">
    <label
      htmlFor={id}
      className="block text-sm font-montserratBold text-primary/75"
    >
      {label}
      {required && <span className="text-secondary"> *</span>}
    </label>
    {children}
    {hint && <p className="text-xs text-primary/45">{hint}</p>}
  </div>
);

export const TextInput = (props) => (
  <input className={`${control} h-12`} {...props} />
);

export const Select = ({ children, ...props }) => (
  <div className="relative">
    <select className={`${control} h-12 appearance-none pr-11`} {...props}>
      {children}
    </select>
    <ChevronDown
      className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/50"
      aria-hidden="true"
    />
  </div>
);

export const TextArea = (props) => (
  <textarea className={`${control} min-h-[140px] resize-y py-3`} {...props} />
);

export const SubmitButton = ({ sending, children }) => (
  <button
    type="submit"
    disabled={sending}
    className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary font-montserratBold text-sm uppercase tracking-[0.2em] text-white shadow-[0_12px_30px_rgba(0,22,42,0.25)] transition hover:bg-celestial disabled:cursor-wait disabled:opacity-70"
  >
    {sending ? (
      <>
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Enviando…
      </>
    ) : (
      children
    )}
  </button>
);

// Nombre, celular, distrito y congregación (mismos campos que los formularios anteriores).
export const PersonaFields = ({ prefix, formData, onChange }) => (
  <>
    <Field id={`${prefix}Nombre`} label="Nombre completo" required>
      <TextInput
        id={`${prefix}Nombre`}
        name="nombre"
        autoComplete="name"
        value={formData.nombre}
        onChange={onChange}
        placeholder="Tu nombre"
        required
      />
    </Field>
    <Field id={`${prefix}Telefono`} label="Celular" required>
      <TextInput
        id={`${prefix}Telefono`}
        name="telefono"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        value={formData.telefono}
        onChange={onChange}
        placeholder="300 000 0000"
        required
      />
    </Field>
    <div className="grid gap-5 sm:grid-cols-2">
      <Field id={`${prefix}Distrito`} label="Distrito">
        <TextInput
          id={`${prefix}Distrito`}
          name="distrito"
          value={formData.distrito}
          onChange={onChange}
          placeholder="Ej: 9"
        />
      </Field>
      <Field id={`${prefix}Congregacion`} label="Congregación">
        <TextInput
          id={`${prefix}Congregacion`}
          name="congregacion"
          value={formData.congregacion}
          onChange={onChange}
          placeholder="Tu congregación"
        />
      </Field>
    </div>
  </>
);

// Panel blanco con cabecera nocturna, compartido por los 3 formularios.
export const FormPanel = ({ icon: Icon, title, subtitle, onBack, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -16 }}
    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    className="mx-auto w-full max-w-xl"
  >
    <button
      type="button"
      onClick={onBack}
      className="mb-4 inline-flex items-center gap-2 rounded-full px-3 py-2 font-montserratBold text-xs uppercase tracking-[0.2em] text-white/70 transition hover:bg-white/5 hover:text-white"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Volver
    </button>
    <div className="overflow-hidden rounded-3xl bg-white shadow-[0_30px_80px_rgba(0,0,0,0.35)]">
      <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-celestial px-6 py-8 text-center sm:px-10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_120%,rgba(5,219,242,0.18),transparent)]" />
        <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-terceary/15 ring-1 ring-terceary/25">
          <Icon className="h-6 w-6 text-terceary" aria-hidden="true" />
        </div>
        <h2 className="relative font-bebasNeue text-3xl tracking-wide text-white sm:text-4xl">
          {title}
        </h2>
        {subtitle && (
          <p className="relative mt-2 font-montserratMedium text-sm text-white/65">
            {subtitle}
          </p>
        )}
      </div>
      <div className="p-6 sm:p-10">{children}</div>
    </div>
  </motion.div>
);

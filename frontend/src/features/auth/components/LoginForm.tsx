import { useState } from 'react';

import type { FormEvent } from 'react';

import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';

import { ApiError } from '../../../lib/api';

import { useAuth } from '../hooks/useAuth';

import type {
  LoginFormErrors,
  LoginFormValues,
} from '../types';

const initialValues: LoginFormValues = {
  email: '',
  password: '',
};

function validate(
  values: LoginFormValues,
): LoginFormErrors {
  const errors: LoginFormErrors = {};

  const email = values.email.trim();

  if (!email) {
    errors.email = 'El correo es obligatorio.';
  } else if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    errors.email = 'Ingresa un correo válido.';
  }

  if (!values.password) {
    errors.password =
      'La contraseña es obligatoria.';
  } else if (
    new TextEncoder().encode(values.password).length > 72
  ) {
    errors.password =
      'La contraseña no puede superar los 72 bytes.';
  }

  return errors;
}

export function LoginForm() {
  const { login } = useAuth();

  const [values, setValues] =
    useState<LoginFormValues>(initialValues);

  const [errors, setErrors] =
    useState<LoginFormErrors>({});

  const [formError, setFormError] =
    useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  function updateField(
    field: keyof LoginFormValues,
    value: string,
  ): void {
    setValues((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setFormError(null);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const validationErrors = validate(values);

    setErrors(validationErrors);
    setFormError(null);

    if (
      Object.keys(validationErrors).length > 0
    ) {
      return;
    }

    setIsSubmitting(true);

    try {
      await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      setValues(initialValues);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.statusCode === 401) {
          setFormError(
            'Correo o contraseña incorrectos.',
          );
        } else if (error.statusCode === 429) {
          setFormError(
            'Demasiados intentos. Intenta nuevamente en un minuto.',
          );
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError(
          'Ocurrió un error inesperado.',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5"
      noValidate
    >
      {formError && (
        <div
          role="alert"
          className="
            rounded-lg border border-red-200
            bg-red-50 p-3 text-sm text-red-700
          "
        >
          {formError}
        </div>
      )}

      <Input
        id="login-email"
        name="email"
        label="Correo electrónico"
        type="email"
        autoComplete="username"
        placeholder="usuario@example.com"
        value={values.email}
        error={errors.email}
        maxLength={254}
        disabled={isSubmitting}
        required
        onChange={(event) =>
          updateField(
            'email',
            event.target.value,
          )
        }
      />

      <Input
        id="login-password"
        name="password"
        label="Contraseña"
        type="password"
        autoComplete="current-password"
        placeholder="Ingresa tu contraseña"
        value={values.password}
        error={errors.password}
        maxLength={72}
        disabled={isSubmitting}
        required
        onChange={(event) =>
          updateField(
            'password',
            event.target.value,
          )
        }
      />

      <Button
        type="submit"
        loading={isSubmitting}
        loadingText="Iniciando sesión..."
      >
        Iniciar sesión
      </Button>
    </form>
  );
}
import { useState } from 'react';

import type { FormEvent } from 'react';

import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { ApiError } from '../../../lib/api';

import { registerUser } from '../api';

import type {
  RegisterFormValues,
  RegisterFormErrors,
  RegisterResponse,
} from '../types';

const initialValues: RegisterFormValues = {
  email: '',
  password: '',
  confirmPassword: '',
};

function validateForm(
  values: RegisterFormValues,
): RegisterFormErrors {
  const errors: RegisterFormErrors = {};

  const email = values.email.trim();

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email) {
    errors.email = 'El correo es obligatorio.';
  } else if (
    !emailPattern.test(email) ||
    email.length > 254
  ) {
    errors.email = 'Ingresa un correo válido.';
  }

  if (!values.password) {
    errors.password = 'La contraseña es obligatoria.';
  } else if (values.password.length < 12) {
    errors.password =
      'La contraseña debe tener al menos 12 caracteres.';
  } else if (
    new TextEncoder().encode(values.password).length > 72
  ) {
    errors.password =
      'La contraseña no puede superar los 72 bytes.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword =
      'Debes confirmar tu contraseña.';
  } else if (
    values.password !== values.confirmPassword
  ) {
    errors.confirmPassword =
      'Las contraseñas no coinciden.';
  }

  return errors;
}

export function RegisterForm() {
  const [values, setValues] =
    useState<RegisterFormValues>(initialValues);

  const [errors, setErrors] =
    useState<RegisterFormErrors>({});

  const [loading, setLoading] = useState(false);

  const [serverError, setServerError] =
    useState<string | null>(null);

  const [registeredUser, setRegisteredUser] =
    useState<RegisterResponse | null>(null);

  function handleChange(
    field: keyof RegisterFormValues,
    value: string,
  ) {
    setValues((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setServerError(null);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (loading) {
      return;
    }

    setServerError(null);

    const validationErrors = validateForm(values);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      const user = await registerUser({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      setRegisteredUser(user);
      setValues(initialValues);
      setErrors({});
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        if (error.statusCode === 409) {
          setErrors({
            email:
              'Este correo electrónico ya está registrado.',
          });
        } else {
          setServerError(error.message);
        }
      } else {
        setServerError(
          'Ocurrió un error inesperado.',
        );
      }
    } finally {
      setLoading(false);
    }
  }

  if (registeredUser) {
    return (
      <div
        className="space-y-5 text-center"
        role="status"
      >
        <div
          className="
            mx-auto flex h-16 w-16 items-center
            justify-center rounded-full
            bg-green-100 text-3xl text-green-600
          "
        >
          ✓
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-900">
            Registro exitoso
          </h2>

          <p className="text-sm text-slate-600">
            Tu cuenta ha sido creada correctamente.
          </p>

          <p className="break-all font-medium text-slate-800">
            {registeredUser.email}
          </p>
        </div>

        <Button
          onClick={() => setRegisteredUser(null)}
        >
          Volver al registro
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5"
    >
      {serverError && (
        <div
          role="alert"
          className="
            rounded-lg border border-red-200
            bg-red-50 p-3 text-sm text-red-700
          "
        >
          {serverError}
        </div>
      )}

      <Input
        id="email"
        name="email"
        label="Correo electrónico"
        type="email"
        placeholder="correo@ejemplo.com"
        autoComplete="email"
        value={values.email}
        error={errors.email}
        disabled={loading}
        required
        maxLength={254}
        onChange={(event) =>
          handleChange('email', event.target.value)
        }
      />

      <Input
        id="password"
        name="password"
        label="Contraseña"
        type="password"
        placeholder="Ingresa tu contraseña"
        autoComplete="new-password"
        value={values.password}
        error={errors.password}
        disabled={loading}
        required
        minLength={12}
        onChange={(event) =>
          handleChange('password', event.target.value)
        }
      />

      <Input
        id="confirmPassword"
        name="confirmPassword"
        label="Confirmar contraseña"
        type="password"
        placeholder="Repite tu contraseña"
        autoComplete="new-password"
        value={values.confirmPassword}
        error={errors.confirmPassword}
        disabled={loading}
        required
        onChange={(event) =>
          handleChange(
            'confirmPassword',
            event.target.value,
          )
        }
      />

      <p className="text-xs leading-relaxed text-slate-500">
        Utiliza una contraseña de al menos 12
        caracteres y no más de 72 bytes.
      </p>

      <Button
        type="submit"
        loading={loading}
        loadingText="Creando cuenta..."
      >
        Crear cuenta
      </Button>
    </form>
  );
}
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import { Button } from '../components/Button.jsx';
import { Field } from '../components/Field.jsx';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { api, errorMessage } from '../services/api.js';

const schema = yup.object({
  name: yup.string().trim().required('O nome é obrigatório'),
  email: yup
    .string()
    .trim()
    .email('Digite um e-mail válido')
    .required('O e-mail é obrigatório'),
  password: yup
    .string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres')
    .required('A senha é obrigatória'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'As senhas devem ser iguais')
    .required('Confirme sua senha'),
});

export function Register() {
  const navigate = useNavigate();
  const state = useLocation().state;
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  async function onSubmit({ name, email, password }) {
    try {
      await api.post('/users', { name, email, password });
      toast.success('Conta criada! Agora é só entrar.');
      navigate('/login', { state });
    } catch (error) {
      if (error.response?.status === 409)
        setError('email', { message: errorMessage(error) });
      toast.error(errorMessage(error));
    }
  }

  return (
    <AuthLayout>
      <h1>
        <span>Criar conta</span>
      </h1>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field
          label="Nome"
          placeholder="Digite seu nome completo"
          autoComplete="name"
          error={errors.name}
          {...register('name')}
        />
        <Field
          label="E-mail"
          placeholder="Digite seu e-mail"
          type="email"
          autoComplete="email"
          error={errors.email}
          {...register('email')}
        />
        <Field
          label="Senha"
          placeholder="Crie sua senha"
          type="password"
          autoComplete="new-password"
          error={errors.password}
          {...register('password')}
        />
        <Field
          label="Confirmar senha"
          placeholder="Confirme sua senha"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword}
          {...register('confirmPassword')}
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Criando...' : 'Criar conta'}
        </Button>
      </form>
      <p>
        Já possui conta?{' '}
        <Link to="/login" state={state}>
          Clique aqui.
        </Link>
      </p>
    </AuthLayout>
  );
}

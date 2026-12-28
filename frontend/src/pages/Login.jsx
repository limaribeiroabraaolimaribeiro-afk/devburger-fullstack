import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import { Button } from '../components/Button.jsx';
import { Field } from '../components/Field.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { errorMessage } from '../services/api.js';

const schema = yup.object({
  email: yup
    .string()
    .trim()
    .email('Digite um e-mail válido')
    .required('O e-mail é obrigatório'),
  password: yup.string().required('A senha é obrigatória'),
});

const homeOf = (user) => (user.admin ? '/admin/pedidos' : '/');

export function Login() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(credentials) {
    try {
      const logged = await signIn(credentials);
      toast.success(`Seja bem-vindo(a), ${logged.name}!`);
      navigate(from ?? homeOf(logged), { replace: true, state: from?.state });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  if (user && !isSubmitting)
    return <Navigate to={from ?? homeOf(user)} state={from?.state} replace />;

  return (
    <AuthLayout>
      <h1>
        Olá, seja bem-vindo ao <span>DevBurger!</span>
        <br />
        Acesse com seu <span>login e senha.</span>
      </h1>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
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
          placeholder="Digite sua senha"
          type="password"
          autoComplete="current-password"
          error={errors.password}
          {...register('password')}
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </Button>
      </form>
      <p>
        Não possui conta?{' '}
        <Link to="/cadastro" state={{ from }}>
          Clique aqui.
        </Link>
      </p>
    </AuthLayout>
  );
}

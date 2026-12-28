import { Link } from 'react-router-dom';
import { Button } from '../components/Button.jsx';
import { Empty } from '../components/Feedback.jsx';

export const NotFound = () => (
  <Empty>
    <h1>Página não encontrada</h1>
    <Button as={Link} to="/">
      Voltar para a loja
    </Button>
  </Empty>
);

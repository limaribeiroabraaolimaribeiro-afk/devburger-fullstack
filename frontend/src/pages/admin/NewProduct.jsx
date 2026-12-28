import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AdminTitle } from '../../components/AdminTitle.jsx';
import { Fetched } from '../../components/Feedback.jsx';
import { ProductForm } from '../../components/ProductForm.jsx';
import { api, errorMessage } from '../../services/api.js';
import { useFetch } from '../../services/useFetch.js';

export function NewProduct() {
  const categories = useFetch('/categories');
  const navigate = useNavigate();

  async function create(data) {
    try {
      await api.post('/products', data);
      toast.success('Produto criado com sucesso!');
      navigate('/admin/produtos');
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <>
      <AdminTitle>Adicionar produto</AdminTitle>
      <Fetched request={categories}>
        {(items) => (
          <ProductForm
            categories={items}
            submitLabel="Adicionar produto"
            onSubmit={create}
          />
        )}
      </Fetched>
    </>
  );
}

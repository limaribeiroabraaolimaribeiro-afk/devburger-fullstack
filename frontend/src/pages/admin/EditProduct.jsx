import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AdminTitle } from '../../components/AdminTitle.jsx';
import { Fetched } from '../../components/Feedback.jsx';
import { ProductForm } from '../../components/ProductForm.jsx';
import { api, errorMessage } from '../../services/api.js';
import { useFetch } from '../../services/useFetch.js';

export function EditProduct() {
  const { id } = useParams();
  // Busca na API em vez de receber pela navegação: funciona ao recarregar.
  const product = useFetch(`/products/${id}`);
  const categories = useFetch('/categories');
  const navigate = useNavigate();

  async function update(data) {
    try {
      await api.put(`/products/${id}`, data);
      toast.success('Produto atualizado com sucesso!');
      navigate('/admin/produtos');
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <>
      <AdminTitle>Editar produto</AdminTitle>
      <Fetched request={product}>
        {(item) => (
          <Fetched request={categories}>
            {(list) => (
              <ProductForm
                key={item.id}
                product={item}
                categories={list}
                submitLabel="Salvar alterações"
                onSubmit={update}
              />
            )}
          </Fetched>
        )}
      </Fetched>
    </>
  );
}
